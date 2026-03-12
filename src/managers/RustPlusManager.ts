import logger from '../utils/logger';
import { ServerInstance, TeamMember, MapMarker, VendingMachine, GameEvent, GameEventType } from '../types';

// RustPlus is loaded dynamically since it's a CommonJS module
let RustPlus: any;
try {
    RustPlus = require('@liamcottle/rustplus.js');
} catch {
    logger.warn('rustplus.js not installed. Rust+ features will be unavailable.');
}

interface RustPlusConnection {
    instance: any;
    server: ServerInstance;
    connected: boolean;
}

export class RustPlusManager {
    private bot: any;
    private connections: Map<string, RustPlusConnection>;
    private pollingIntervals: Map<string, NodeJS.Timeout>;

    constructor(bot: any) {
        this.bot = bot;
        this.connections = new Map();
        this.pollingIntervals = new Map();
    }

    async connect(server: ServerInstance): Promise<boolean> {
        if (!RustPlus) {
            logger.error('rustplus.js is not available');
            return false;
        }

        const existing = this.connections.get(server.serverId);
        if (existing?.connected) {
            logger.warn(`Already connected to server: ${server.serverName}`);
            return true;
        }

        try {
            const rustplus = new RustPlus(
                server.serverIp,
                server.appPort,
                server.steamId,
                server.playerToken
            );

            return new Promise((resolve) => {
                rustplus.on('connected', () => {
                    logger.info(`Connected to Rust+ server: ${server.serverName}`);
                    server.connected = true;
                    this.connections.set(server.serverId, {
                        instance: rustplus,
                        server,
                        connected: true,
                    });
                    this.startPolling(server.serverId);
                    this.setupEventListeners(server.serverId);
                    resolve(true);
                });

                rustplus.on('error', (err: Error) => {
                    logger.error(`Rust+ connection error for ${server.serverName}: ${err.message}`);
                    server.connected = false;
                    resolve(false);
                });

                rustplus.on('disconnected', () => {
                    logger.warn(`Disconnected from Rust+ server: ${server.serverName}`);
                    server.connected = false;
                    const conn = this.connections.get(server.serverId);
                    if (conn) conn.connected = false;
                    this.stopPolling(server.serverId);
                });

                rustplus.connect();
            });
        } catch (error) {
            logger.error(`Failed to connect to ${server.serverName}: ${error}`);
            return false;
        }
    }

    disconnect(serverId: string): void {
        const conn = this.connections.get(serverId);
        if (conn) {
            this.stopPolling(serverId);
            try {
                conn.instance.disconnect();
            } catch { /* ignore */ }
            conn.connected = false;
            conn.server.connected = false;
            this.connections.delete(serverId);
            logger.info(`Disconnected from server: ${conn.server.serverName}`);
        }
    }

    disconnectAll(): void {
        for (const serverId of this.connections.keys()) {
            this.disconnect(serverId);
        }
    }

    private setupEventListeners(serverId: string): void {
        const conn = this.connections.get(serverId);
        if (!conn) return;

        conn.instance.on('message', (message: any) => {
            if (message?.broadcast?.teamMessage) {
                const teamMsg = message.broadcast.teamMessage.message;
                this.handleTeamMessage(serverId, teamMsg);
            }
        });
    }

    private handleTeamMessage(serverId: string, message: any): void {
        if (!message?.message) return;

        const prefix = this.bot.settings.prefix;
        const text = message.message.trim();

        if (text.startsWith(prefix) && !this.bot.settings.muteInGameChat) {
            const args = text.slice(prefix.length).split(/\s+/);
            const commandName = args.shift()?.toLowerCase();
            if (commandName) {
                this.bot.events.emit('inGameCommand', {
                    serverId,
                    command: commandName,
                    args,
                    steamId: message.steamId?.toString(),
                    name: message.name,
                });
            }
        }

        // Forward to Discord team chat channel
        const server = this.bot.servers.get(serverId);
        if (server?.channels?.teamChat) {
            this.bot.sendToChannel(server.channels.teamChat,
                `**${message.name}**: ${message.message}`
            );
        }
    }

    private startPolling(serverId: string): void {
        const interval = setInterval(async () => {
            await this.pollServerData(serverId);
        }, 30000); // Poll every 30 seconds

        this.pollingIntervals.set(serverId, interval);
        this.pollServerData(serverId); // Immediate first poll
    }

    private stopPolling(serverId: string): void {
        const interval = this.pollingIntervals.get(serverId);
        if (interval) {
            clearInterval(interval);
            this.pollingIntervals.delete(serverId);
        }
    }

    private async pollServerData(serverId: string): Promise<void> {
        try {
            await this.pollMapMarkers(serverId);
            await this.pollTeamInfo(serverId);
        } catch (error) {
            logger.error(`Polling error for ${serverId}: ${error}`);
        }
    }

    // ─── Public API Methods ───

    async getServerInfo(serverId: string): Promise<any> {
        const conn = this.connections.get(serverId);
        if (!conn?.connected) return null;

        return new Promise((resolve) => {
            conn.instance.getInfo((info: any) => {
                resolve(info?.response?.info || null);
            });
        });
    }

    async getServerTime(serverId: string): Promise<any> {
        const conn = this.connections.get(serverId);
        if (!conn?.connected) return null;

        return new Promise((resolve) => {
            conn.instance.getTime((time: any) => {
                resolve(time?.response?.time || null);
            });
        });
    }

    async getTeamInfo(serverId: string): Promise<TeamMember[]> {
        const conn = this.connections.get(serverId);
        if (!conn?.connected) return [];

        return new Promise((resolve) => {
            conn.instance.getTeamInfo((info: any) => {
                const members = info?.response?.teamInfo?.members || [];
                resolve(members.map((m: any) => ({
                    steamId: m.steamId?.toString(),
                    name: m.name,
                    x: m.x,
                    y: m.y,
                    isOnline: m.isOnline,
                    spawnTime: m.spawnTime,
                    deathTime: m.deathTime,
                    isAlive: m.isAlive,
                })));
            });
        });
    }

    async getMapData(serverId: string): Promise<any> {
        const conn = this.connections.get(serverId);
        if (!conn?.connected) return null;

        return new Promise((resolve) => {
            conn.instance.getMap((map: any) => {
                resolve(map?.response?.map || null);
            });
        });
    }

    async getMapMarkers(serverId: string): Promise<MapMarker[]> {
        const conn = this.connections.get(serverId);
        if (!conn?.connected) return [];

        return new Promise((resolve) => {
            conn.instance.getMapMarkers((markers: any) => {
                const list = markers?.response?.mapMarkers?.markers || [];
                resolve(list.map((m: any) => ({
                    id: m.id?.toString(),
                    name: m.name || '',
                    x: m.x,
                    y: m.y,
                    type: this.mapMarkerType(m.type),
                    steamId: m.steamId?.toString(),
                })));
            });
        });
    }

    async getEntityInfo(serverId: string, entityId: string): Promise<any> {
        const conn = this.connections.get(serverId);
        if (!conn?.connected) return null;

        return new Promise((resolve) => {
            conn.instance.getEntityInfo(entityId, (entity: any) => {
                resolve(entity?.response?.entityInfo || null);
            });
        });
    }

    async setEntityValue(serverId: string, entityId: string, value: boolean): Promise<boolean> {
        const conn = this.connections.get(serverId);
        if (!conn?.connected) return false;

        return new Promise((resolve) => {
            conn.instance.setEntityValue(entityId, value, (response: any) => {
                resolve(!!response?.response);
            });
        });
    }

    async sendTeamMessage(serverId: string, message: string): Promise<boolean> {
        const conn = this.connections.get(serverId);
        if (!conn?.connected) return false;

        return new Promise((resolve) => {
            conn.instance.sendTeamMessage(message, (response: any) => {
                resolve(!!response);
            });
        });
    }

    async promoteToLeader(serverId: string, steamId: string): Promise<boolean> {
        const conn = this.connections.get(serverId);
        if (!conn?.connected) return false;

        return new Promise((resolve) => {
            conn.instance.promoteToLeader(steamId, (response: any) => {
                resolve(!!response?.response);
            });
        });
    }

    // ─── Private Helpers ───

    private async pollMapMarkers(serverId: string): Promise<void> {
        const markers = await this.getMapMarkers(serverId);
        const previousMarkers = (this as any)._lastMarkers?.get(serverId) || [];

        // Detect new events
        for (const marker of markers) {
            const wasPresent = previousMarkers.some(
                (m: MapMarker) => m.id === marker.id && m.type === marker.type
            );
            if (!wasPresent) {
                this.detectEvent(serverId, marker);
            }
        }

        if (!(this as any)._lastMarkers) (this as any)._lastMarkers = new Map();
        (this as any)._lastMarkers.set(serverId, markers);
    }

    private async pollTeamInfo(serverId: string): Promise<void> {
        const members = await this.getTeamInfo(serverId);
        this.bot.teams.updateTeam(serverId, members);
    }

    private detectEvent(serverId: string, marker: MapMarker): void {
        const eventMap: Record<string, GameEventType> = {
            cargo: 'cargoShip',
            patrolHelicopter: 'patrolHelicopter',
            chinook: 'chinook47',
            crate: 'crateDropped',
            explosion: 'explosionMarker',
        };

        const eventType = eventMap[marker.type];
        if (eventType) {
            const event: GameEvent = {
                type: eventType,
                timestamp: Date.now(),
                data: { x: marker.x, y: marker.y, name: marker.name },
            };
            this.bot.events.trackEvent(serverId, event);
        }
    }

    private mapMarkerType(type: number): string {
        const types: Record<number, string> = {
            1: 'player',
            2: 'explosion',
            3: 'shop',
            4: 'chinook',
            5: 'cargo',
            6: 'crate',
            8: 'patrolHelicopter',
        };
        return types[type] || 'custom';
    }
}
