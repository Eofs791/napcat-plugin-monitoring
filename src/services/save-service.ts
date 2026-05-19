import { pluginState } from "src/core/state";
import { MonitorList } from "src/types";

const SAVE_JOB_ID = "save_job";

export function startSaveJob() {
    const existing = pluginState.timers.get(SAVE_JOB_ID);
    if (existing) {
        clearInterval(existing);
        pluginState.timers.delete(SAVE_JOB_ID);
    }

    const timer = setInterval(async () => {
        await saveIfNeeded();
    }, 180_000);

    pluginState.timers.set(SAVE_JOB_ID, timer);
}

async function saveIfNeeded() {
    if (!pluginState.needSave) return;

    const data = pluginState.monitorData;
    pluginState.saveDataFile<MonitorList>('monitor.json', pluginState.monitorData);
    pluginState.needSave = false;
}