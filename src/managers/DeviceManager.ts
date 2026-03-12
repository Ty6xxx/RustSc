import { SmartSwitch, SmartAlarm, StorageMonitor, StorageItem } from '../types';
import { createDeviceEmbed, createEmbed } from '../utils/embed';
import logger from '../utils/logger';

export class DeviceManager {
    private bot: any;

    constructor(bot: any) {
        this.bot = bot;
    }

    // ─── Smart Switches ───

    async addSwitch(serverId: string, entityId: string, name: string): Promise<SmartSwitch | null> {
        const server = this.bot.getServer(serverId);
        if (!server) return null;

        const info = await this.bot.rustplus.getEntityInfo(serverId, entityId);
        if (!info) {
            logger.error(`Failed to get entity info for switch ${entityId}`);
            return null;
        }

        const device: SmartSwitch = {
            entityId,
            name,
            active: info.payload?.value || false,
            server: serverId,
        };

        server.switches.set(entityId, device);
        logger.info(`Added switch: ${name} (${entityId}) on ${server.serverName}`);
        return device;
    }

    async removeSwitch(serverId: string, entityId: string): Promise<boolean> {
        const server = this.bot.getServer(serverId);
        if (!server) return false;
        return server.switches.delete(entityId);
    }

    async toggleSwitch(serverId: string, entityId: string): Promise<boolean> {
        const server = this.bot.getServer(serverId);
        if (!server) return false;

        const device = server.switches.get(entityId);
        if (!device) return false;

        const newValue = !device.active;
        const success = await this.bot.rustplus.setEntityValue(serverId, entityId, newValue);

        if (success) {
            device.active = newValue;
            this.notifySwitchChange(serverId, device);
        }

        return success;
    }

    async turnOnSwitch(serverId: string, entityId: string): Promise<boolean> {
        return this.setSwitchValue(serverId, entityId, true);
    }

    async turnOffSwitch(serverId: string, entityId: string): Promise<boolean> {
        return this.setSwitchValue(serverId, entityId, false);
    }

    private async setSwitchValue(serverId: string, entityId: string, value: boolean): Promise<boolean> {
        const server = this.bot.getServer(serverId);
        if (!server) return false;

        const device = server.switches.get(entityId);
        if (!device) return false;

        const success = await this.bot.rustplus.setEntityValue(serverId, entityId, value);
        if (success) {
            device.active = value;
            this.notifySwitchChange(serverId, device);
        }

        return success;
    }

    private notifySwitchChange(serverId: string, device: SmartSwitch): void {
        const server = this.bot.getServer(serverId);
        if (!server?.channels?.switches) return;

        const embed = createDeviceEmbed({
            name: device.name,
            entityId: device.entityId,
            type: 'switch',
            active: device.active,
            details: device.active ? 'Switch turned ON' : 'Switch turned OFF',
        });

        this.bot.sendToChannel(server.channels.switches, { embeds: [embed] });
    }

    getSwitches(serverId: string): SmartSwitch[] {
        const server = this.bot.getServer(serverId);
        if (!server) return [];
        return Array.from(server.switches.values());
    }

    // ─── Smart Alarms ───

    async addAlarm(serverId: string, entityId: string, name: string, message?: string): Promise<SmartAlarm | null> {
        const server = this.bot.getServer(serverId);
        if (!server) return null;

        const device: SmartAlarm = {
            entityId,
            name,
            active: false,
            server: serverId,
            message: message || `Alarm "${name}" triggered!`,
        };

        server.alarms.set(entityId, device);
        logger.info(`Added alarm: ${name} (${entityId}) on ${server.serverName}`);
        return device;
    }

    async removeAlarm(serverId: string, entityId: string): Promise<boolean> {
        const server = this.bot.getServer(serverId);
        if (!server) return false;
        return server.alarms.delete(entityId);
    }

    handleAlarmTriggered(serverId: string, entityId: string): void {
        const server = this.bot.getServer(serverId);
        if (!server) return;

        const alarm = server.alarms.get(entityId);
        if (!alarm) return;

        alarm.active = true;
        alarm.lastTriggered = Date.now();

        if (server.channels?.alarms) {
            const embed = createEmbed(
                `ALARM: ${alarm.name}`,
                alarm.message || 'An alarm has been triggered!',
                'error'
            );
            this.bot.sendToChannel(server.channels.alarms, { embeds: [embed] });
        }

        logger.info(`Alarm triggered: ${alarm.name} (${entityId})`);
    }

    getAlarms(serverId: string): SmartAlarm[] {
        const server = this.bot.getServer(serverId);
        if (!server) return [];
        return Array.from(server.alarms.values());
    }

    // ─── Storage Monitors ───

    async addStorageMonitor(
        serverId: string,
        entityId: string,
        name: string,
        type: 'toolCupboard' | 'container' = 'container'
    ): Promise<StorageMonitor | null> {
        const server = this.bot.getServer(serverId);
        if (!server) return null;

        const monitor: StorageMonitor = {
            entityId,
            name,
            server: serverId,
            type,
            items: [],
            capacity: 0,
        };

        server.storageMonitors.set(entityId, monitor);
        logger.info(`Added storage monitor: ${name} (${entityId}) on ${server.serverName}`);
        return monitor;
    }

    async removeStorageMonitor(serverId: string, entityId: string): Promise<boolean> {
        const server = this.bot.getServer(serverId);
        if (!server) return false;
        return server.storageMonitors.delete(entityId);
    }

    async refreshStorageMonitor(serverId: string, entityId: string): Promise<StorageMonitor | null> {
        const server = this.bot.getServer(serverId);
        if (!server) return null;

        const monitor = server.storageMonitors.get(entityId);
        if (!monitor) return null;

        const info = await this.bot.rustplus.getEntityInfo(serverId, entityId);
        if (!info) return null;

        const payload = info.payload;
        if (payload?.items) {
            monitor.items = payload.items.map((item: any) => ({
                itemId: item.itemId,
                name: item.itemName || `Item #${item.itemId}`,
                quantity: item.quantity,
                isBlueprint: item.isBlueprint || false,
            }));
        }

        if (payload?.capacity) {
            monitor.capacity = payload.capacity;
        }

        if (payload?.protectionExpiry && monitor.type === 'toolCupboard') {
            monitor.decayingAt = payload.protectionExpiry * 1000;
        }

        return monitor;
    }

    getStorageMonitors(serverId: string): StorageMonitor[] {
        const server = this.bot.getServer(serverId);
        if (!server) return [];
        return Array.from(server.storageMonitors.values());
    }

    // ─── Upkeep ───

    async getUpkeepInfo(serverId: string): Promise<string> {
        const monitors = this.getStorageMonitors(serverId).filter(m => m.type === 'toolCupboard');

        if (monitors.length === 0) {
            return 'No Tool Cupboard monitors found.';
        }

        const lines: string[] = [];
        for (const monitor of monitors) {
            const refreshed = await this.refreshStorageMonitor(serverId, monitor.entityId);
            if (!refreshed) continue;

            lines.push(`**${refreshed.name}**`);
            if (refreshed.decayingAt) {
                const timeLeft = refreshed.decayingAt - Date.now();
                if (timeLeft > 0) {
                    const hours = Math.floor(timeLeft / 3600000);
                    const minutes = Math.floor((timeLeft % 3600000) / 60000);
                    lines.push(`  Upkeep: ${hours}h ${minutes}m remaining`);
                } else {
                    lines.push('  Upkeep: **DECAYING**');
                }
            }
            for (const item of refreshed.items) {
                lines.push(`  ${item.name}: ${item.quantity}`);
            }
            lines.push('');
        }

        return lines.join('\n') || 'No upkeep data available.';
    }
}
