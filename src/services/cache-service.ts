import { pluginState } from "src/core/state";

export async function refreshCache() {
    const uids = Object.keys(pluginState.monitorData).map(Number);
    const cache = pluginState.liveCache;

    for (const uid of uids) {
        if (cache[uid]) continue;

        cache[uid] = {
            live_status: 0,
            live_time: '0'
        }
    }
}