import {
    Guild,
    TextChannel,
    CategoryChannel,
    ChannelType,
    PermissionsBitField,
} from 'discord.js';
import { ServerChannels } from '../types';
import logger from '../utils/logger';

const CHANNEL_DEFINITIONS = [
    { key: 'information', name: 'information', topic: 'Server information and status' },
    { key: 'events', name: 'events', topic: 'In-game event notifications' },
    { key: 'teamChat', name: 'team-chat', topic: 'Bridge between Discord and in-game team chat' },
    { key: 'switches', name: 'switches', topic: 'Smart Switch controls' },
    { key: 'alarms', name: 'alarms', topic: 'Smart Alarm notifications' },
    { key: 'storageMonitors', name: 'storage-monitors', topic: 'Storage Monitor updates' },
    { key: 'activity', name: 'activity', topic: 'Player connection and activity logs' },
    { key: 'trackers', name: 'trackers', topic: 'Player tracking information' },
    { key: 'settings', name: 'settings', topic: 'Bot settings and configuration' },
] as const;

export class ChannelManager {
    private bot: any;

    constructor(bot: any) {
        this.bot = bot;
    }

    async setupServerChannels(guild: Guild, serverName: string): Promise<ServerChannels> {
        const categoryName = `RustSC - ${serverName}`;
        const channels: Partial<ServerChannels> = {};

        try {
            // Create or find category
            let category = guild.channels.cache.find(
                c => c.name === categoryName && c.type === ChannelType.GuildCategory
            ) as CategoryChannel | undefined;

            if (!category) {
                category = await guild.channels.create({
                    name: categoryName,
                    type: ChannelType.GuildCategory,
                });
                logger.info(`Created category: ${categoryName}`);
            }

            // Create channels under category
            for (const def of CHANNEL_DEFINITIONS) {
                const existingChannel = guild.channels.cache.find(
                    c => c.name === def.name && c.parentId === category!.id
                ) as TextChannel | undefined;

                if (existingChannel) {
                    (channels as any)[def.key] = existingChannel.id;
                } else {
                    const newChannel = await guild.channels.create({
                        name: def.name,
                        type: ChannelType.GuildText,
                        parent: category.id,
                        topic: def.topic,
                    });
                    (channels as any)[def.key] = newChannel.id;
                    logger.info(`Created channel: ${def.name}`);
                }
            }
        } catch (error) {
            logger.error(`Failed to set up channels for ${serverName}: ${error}`);
        }

        return channels as ServerChannels;
    }

    async resetChannel(guild: Guild, channelId: string): Promise<void> {
        try {
            const channel = guild.channels.cache.get(channelId) as TextChannel;
            if (!channel) return;

            // Clone and delete to clear all messages
            const newChannel = await channel.clone();
            await channel.delete();
            logger.info(`Reset channel: ${newChannel.name}`);
        } catch (error) {
            logger.error(`Failed to reset channel ${channelId}: ${error}`);
        }
    }

    async deleteServerChannels(guild: Guild, serverChannels: ServerChannels): Promise<void> {
        try {
            for (const channelId of Object.values(serverChannels)) {
                if (!channelId) continue;
                const channel = guild.channels.cache.get(channelId);
                if (channel) {
                    const parentId = (channel as TextChannel).parentId;
                    await channel.delete();

                    // Delete category if empty
                    if (parentId) {
                        const parent = guild.channels.cache.get(parentId);
                        if (parent && parent.type === ChannelType.GuildCategory) {
                            const children = guild.channels.cache.filter(c => (c as any).parentId === parentId);
                            if (children.size === 0) {
                                await parent.delete();
                            }
                        }
                    }
                }
            }
        } catch (error) {
            logger.error(`Failed to delete server channels: ${error}`);
        }
    }
}
