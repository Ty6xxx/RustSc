import { Client, Collection, TextChannel } from 'discord.js';

// ─── Bot Configuration ───
export interface BotConfig {
    discordToken: string;
    clientId: string;
    guildId: string;
    battlemetricsApiKey?: string;
}

// ─── Server Instance ───
export interface ServerInstance {
    serverId: string;
    serverName: string;
    serverIp: string;
    serverPort: string;
    appPort: string;
    steamId: string;
    playerToken: string;
    connected: boolean;
    channels: ServerChannels;
    switches: Map<string, SmartSwitch>;
    alarms: Map<string, SmartAlarm>;
    storageMonitors: Map<string, StorageMonitor>;
}

export interface ServerChannels {
    information?: string;
    events?: string;
    teamChat?: string;
    switches?: string;
    alarms?: string;
    storageMonitors?: string;
    activity?: string;
    trackers?: string;
    settings?: string;
}

// ─── Smart Devices ───
export interface SmartSwitch {
    entityId: string;
    name: string;
    active: boolean;
    server: string;
    image?: string;
    autoDayOff?: boolean;
    autoNightOff?: boolean;
}

export interface SmartAlarm {
    entityId: string;
    name: string;
    active: boolean;
    server: string;
    message?: string;
    image?: string;
    lastTriggered?: number;
}

export interface StorageMonitor {
    entityId: string;
    name: string;
    server: string;
    type: 'toolCupboard' | 'container';
    items: StorageItem[];
    capacity: number;
    image?: string;
    decayingAt?: number;
}

export interface StorageItem {
    itemId: number;
    name: string;
    quantity: number;
    isBlueprint: boolean;
}

// ─── Team & Players ───
export interface TeamMember {
    steamId: string;
    name: string;
    x: number;
    y: number;
    isOnline: boolean;
    spawnTime: number;
    deathTime: number;
    isAlive: boolean;
}

export interface TrackedPlayer {
    steamId: string;
    name: string;
    battlemetricsId?: string;
    serverId: string;
    status: 'online' | 'offline';
    lastSeen: number;
    playtime: number;
}

// ─── Events ───
export interface GameEvent {
    type: GameEventType;
    timestamp: number;
    data: Record<string, unknown>;
}

export type GameEventType =
    | 'cargoShip'
    | 'patrolHelicopter'
    | 'chinook47'
    | 'oilRigSmall'
    | 'oilRigLarge'
    | 'crateDropped'
    | 'explosionMarker';

// ─── Map ───
export interface MapMarker {
    id: string;
    name: string;
    x: number;
    y: number;
    type: MarkerType;
    steamId?: string;
}

export type MarkerType =
    | 'player'
    | 'explosion'
    | 'shop'
    | 'chinook'
    | 'cargo'
    | 'crate'
    | 'patrolHelicopter'
    | 'custom';

export interface Monument {
    token: string;
    name: string;
    x: number;
    y: number;
}

// ─── Crafting / Items ───
export interface RustItem {
    id: number;
    shortName: string;
    name: string;
    description: string;
    category: string;
    craftTime?: number;
    craftCost?: CraftCost[];
    researchCost?: number;
    recycleOutput?: RecycleOutput[];
    decayTime?: number;
    maxStack?: number;
    hp?: number;
}

export interface CraftCost {
    itemId: number;
    name: string;
    quantity: number;
}

export interface RecycleOutput {
    itemId: number;
    name: string;
    quantity: number;
    probability: number;
}

// ─── Vending Machines ───
export interface VendingMachine {
    shopId: string;
    name: string;
    x: number;
    y: number;
    orders: VendingOrder[];
}

export interface VendingOrder {
    itemId: number;
    itemName: string;
    quantity: number;
    costItemId: number;
    costItemName: string;
    costQuantity: number;
    amountInStock: number;
}

// ─── CCTV ───
export interface CCTVCode {
    monument: string;
    codes: string[];
}

// ─── Command Types ───
export interface SlashCommandData {
    name: string;
    description: string;
    options?: any[];
    execute: (interaction: any, bot: any) => Promise<void>;
}

export interface InGameCommand {
    name: string;
    aliases: string[];
    description: string;
    execute: (args: string[], server: ServerInstance, bot: any) => Promise<string>;
}

// ─── Settings ───
export interface BotSettings {
    language: string;
    prefix: string;
    trademarkVisibility: boolean;
    muteInGameChat: boolean;
    commandDelay: number;
    eventNotifications: EventNotificationSettings;
}

export interface EventNotificationSettings {
    cargoShip: boolean;
    patrolHelicopter: boolean;
    chinook47: boolean;
    oilRigSmall: boolean;
    oilRigLarge: boolean;
    crateDropped: boolean;
}
