import axios from "axios";
import type { NapCatPluginContext } from 'napcat-types/napcat-onebot/network/plugin/types';
import type { RoomInfoList } from "src/types";
import { OB11MessageDataType } from "src/types";
import { sendGroupMessage, sendPrivateMessage } from "src/handlers/message-handler";
import type { OB11PostSendMsg } from "napcat-types";
import { pluginState } from "src/core/state";
import { refreshCache } from "./cache-service";

const sleep = (ms: number) =>
    new Promise(resolve => setTimeout(resolve, ms));

export async function monitor(ctx: NapCatPluginContext) {
    while (pluginState.running) {
        if (pluginState.needRefresh) {
            await refreshCache();
            pluginState.needRefresh = false;
            ctx.logger.info('已刷新缓存');
        }

        ctx.logger.debug('开始新一轮视奸');
        const data = pluginState.monitorData;
        const cache = pluginState.liveCache;

        const uids = Object.keys(data || {});
        const uidList: number[] = uids.map(Number);
        const roomInfoList = await getRoomInfo(uidList);

        ctx.logger.debug(roomInfoList);

        for (const uid of uids) {
            const roomInfo = roomInfoList[uid];

            const newState = roomInfo?.live_status ?? 0;
            const oldState = cache[uid].live_status ?? 0;

            cache[uid].live_status = newState;
            cache[uid].live_time = roomInfo.live_time;

            const isOldLive = oldState === 1;
            const isNewLive = newState === 1;

            if (isOldLive === isNewLive) continue;

            ctx.logger.info(`检测到B站用户${uid}的直播状态变动`);
            const text = `视奸小助手提醒您：${roomInfo.uname}${newState === 1 ? '开播' : '下播'}了`;
            const message: OB11PostSendMsg['message'] = [
                {
                    type: OB11MessageDataType.text,
                    data: {
                        text: text
                    }
                },
                {
                    type: OB11MessageDataType.image,
                    data: {
                        file: roomInfo.cover_from_user
                    }
                }
            ];

            for (const groupId of data[uid].groups) {
                await sendGroupMessage(ctx, groupId, message);
            }

            for (const userId of data[uid].privates) {
                await sendPrivateMessage(ctx, userId, message);
            }
        }
        ctx.logger.debug('视奸完毕');
        await sleep(60_000);

    }
}

export async function getRoomInfo(uids: number[]): Promise<RoomInfoList> {
    const res = await axios.post(
        "https://api.live.bilibili.com/room/v1/Room/get_status_info_by_uids",
        {
            uids
        },
        {
            headers: {
                "Content-Type": "application/json",
                "User-Agent":
                    "Mozilla/5.0"
            }
        }
    );

    return res.data.data;
}