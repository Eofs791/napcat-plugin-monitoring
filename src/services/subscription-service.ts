import { pluginState } from '../core/state';

export function addGroupSubscription(uid: number, groupId: number): boolean {
    const sub = pluginState.monitorData[uid] ??= {
        groups: [],
        privates: []
    }

    if (sub.groups.includes(groupId)) {
        return false;
    }

    sub.groups.push(groupId);
    pluginState.needSave = true;
    pluginState.needRefresh = true;
    return true;
}

export function deleteGroupSubscription(uid: number, groupId: number): boolean {
    const sub = pluginState.monitorData[uid] ??= {
        groups: [],
        privates: []
    }

    const index = sub.groups.indexOf(groupId);
    if (index === -1) return false;

    sub.groups.splice(index, 1);
    pluginState.needSave = true;
    pluginState.needRefresh = true;
    return true;
}

export function addPrivateSubscription(uid: number, userId: number): boolean {
    const sub = pluginState.monitorData[uid] ??= {
        groups: [],
        privates: []
    }

    if (sub.privates.includes(userId)) {
        return false;
    }

    sub.privates.push(userId);
    pluginState.needRefresh = true;
    pluginState.needSave = true;
    return true;
}

export function deletePrivateSubscription(uid: number, userId: number): boolean {
    const sub = pluginState.monitorData[uid] ??= {
        groups: [],
        privates: []
    }

    const index = sub.privates.indexOf(userId);
    if (index === -1) return false;

    sub.privates.splice(index, 1);
    pluginState.needSave = true;
    pluginState.needRefresh = true;
    return true;
}