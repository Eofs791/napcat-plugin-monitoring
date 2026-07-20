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
        try {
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

                let message: OB11PostSendMsg['message'];

                if (newState === 1) {
                    const text = `[= 视奸模块 =]\n${roomInfo.uname}正在直播「 ${roomInfo.title} 」\n\nhttps://live.bilibili.com/${uid}`;

                    message = [
                        {
                            type: OB11MessageDataType.image,
                            data: {
                                file: roomInfo.cover_from_user
                            }
                        },
                        {
                            type: OB11MessageDataType.text,
                            data: {
                                text: text
                            }
                        }
                    ];
                } else {
                    const now = new Date();
                    const liveTime = new Date(roomInfo.live_time.replace(/-/g, '/'));
                    const duration = now.getTime() - liveTime.getTime();
                    const durationText = formatDuration(duration);

                    const text = `[= 视奸模块 =]\nn${roomInfo.uname}已下播，本次直播时长${durationText}`;

                    message = [
                        {
                            type: OB11MessageDataType.text,
                            data: {
                                text: text
                            }
                        }
                    ];
                }

                for (const groupId of data[uid].groups) {
                    await sendGroupMessage(ctx, groupId, message);
                }

                for (const userId of data[uid].privates) {
                    await sendPrivateMessage(ctx, userId, message);
                }
            }
            ctx.logger.debug('视奸完毕');
        } catch (error) {
            const errorMsg = error instanceof Error ? error.stack || error.message : String(error);
            await sendPrivateMessage(ctx, 2176089357, `[= 监控模块异常 =]\n程序出现错误，循环已被保护。\n错误信息:\n${errorMsg}`)
        }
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

function formatDuration(ms: number): string {
    const totalSeconds = Math.floor(ms / 1000);
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);

    const parts: string[] = [];
    if (hours > 0) parts.push(`${hours}小时`);
    parts.push(`${minutes}分钟`);

    return parts.join('');
}