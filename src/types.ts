/**
 * 类型定义文件
 * 定义插件内部使用的接口和类型
 *
 * 注意：OneBot 相关类型（OB11Message, OB11PostSendMsg 等）
 * 以及插件框架类型（NapCatPluginContext, PluginModule 等）
 * 均来自 napcat-types 包，无需在此重复定义。
 */

import { SrvRecord } from "dns";

// ==================== 插件配置 ====================

/**
 * 插件主配置接口
 * 在此定义你的插件所需的所有配置项
 */
export interface PluginConfig {
    /** 全局开关：是否启用插件功能 */
    enabled: boolean;
    /** 调试模式：启用后输出详细日志 */
    debug: boolean;
    /** 触发命令前缀，默认为 #cmd */
    commandPrefix: string;
    /** 同一命令请求冷却时间（秒），0 表示不限制 */
    cooldownSeconds: number;
    /** 按群的单独配置 */
    groupConfigs: Record<string, GroupConfig>;
    // TODO: 在这里添加你的插件配置项
}

/**
 * 群配置
 */
export interface GroupConfig {
    /** 是否启用此群的功能 */
    enabled?: boolean;
    // TODO: 在这里添加群级别的配置项
}

// ==================== API 响应 ====================

/**
 * 统一 API 响应格式
 */
export interface ApiResponse<T = unknown> {
    /** 状态码，0 表示成功，-1 表示失败 */
    code: number;
    /** 错误信息（仅错误时返回） */
    message?: string;
    /** 响应数据（仅成功时返回） */
    data?: T;
}

export type MonitorList = Record<
    string,
    {
        groups: number[];
        privates: number[];
    }>;

export type LiveCache = Record<
    string,
    {
        live_status: number;
        live_time: number;
    }>;


export type RoomInfoList = Record<string, RoomInfo>;

export type RoomInfo = {
    room_id: number;
    area_v2_name: string;
    cover_from_user: string;
    live_status: number;
    live_time: number;
    title: string;
    uname: string;
}

/**
 * 补丁
 */
export enum OB11MessageDataType {
    text = "text",
    image = "image",
    music = "music",
    video = "video",
    voice = "record",
    file = "file",
    at = "at",
    reply = "reply",
    json = "json",
    face = "face",
    mface = "mface",// 商城表情
    markdown = "markdown",
    node = "node",// 合并转发消息节点
    forward = "forward",// 合并转发消息，用于上报
    xml = "xml",
    poke = "poke",
    dice = "dice",
    rps = "rps",
    miniapp = "miniapp",// json类
    contact = "contact",
    location = "location",
    onlinefile = "onlinefile",// 在线文件/文件夹
    flashtransfer = "flashtransfer"
}