import { EmbedBuilder, ColorResolvable } from 'discord.js';

const COLORS = {
    default: '#ce412b' as ColorResolvable,
    success: '#00ff00' as ColorResolvable,
    warning: '#ffff00' as ColorResolvable,
    error: '#ff0000' as ColorResolvable,
    info: '#0099ff' as ColorResolvable,
    event: '#ff8c00' as ColorResolvable,
    device: '#7289da' as ColorResolvable,
};

export function createEmbed(
    title: string,
    description: string,
    color: keyof typeof COLORS = 'default'
): EmbedBuilder {
    return new EmbedBuilder()
        .setTitle(title)
        .setDescription(description)
        .setColor(COLORS[color])
        .setTimestamp()
        .setFooter({ text: 'RustSC Bot' });
}

export function createServerInfoEmbed(data: {
    name: string;
    players: number;
    maxPlayers: number;
    queuedPlayers: number;
    mapSize: number;
    mapSeed: number;
    wipeTime: string;
    gameTime: string;
}): EmbedBuilder {
    return new EmbedBuilder()
        .setTitle(data.name)
        .setColor(COLORS.default)
        .addFields(
            { name: 'Players', value: `${data.players}/${data.maxPlayers} (${data.queuedPlayers} queued)`, inline: true },
            { name: 'Map', value: `Size: ${data.mapSize} | Seed: ${data.mapSeed}`, inline: true },
            { name: 'Wipe', value: data.wipeTime, inline: true },
            { name: 'In-Game Time', value: data.gameTime, inline: true },
        )
        .setTimestamp()
        .setFooter({ text: 'RustSC Bot' });
}

export function createEventEmbed(
    eventType: string,
    description: string,
    location?: string
): EmbedBuilder {
    const embed = new EmbedBuilder()
        .setTitle(`Event: ${eventType}`)
        .setDescription(description)
        .setColor(COLORS.event)
        .setTimestamp()
        .setFooter({ text: 'RustSC Bot' });

    if (location) {
        embed.addFields({ name: 'Location', value: location, inline: true });
    }

    return embed;
}

export function createDeviceEmbed(data: {
    name: string;
    entityId: string;
    type: 'switch' | 'alarm' | 'storageMonitor';
    active?: boolean;
    details?: string;
}): EmbedBuilder {
    const statusText = data.active !== undefined
        ? (data.active ? '🟢 Active' : '🔴 Inactive')
        : 'N/A';

    const embed = new EmbedBuilder()
        .setTitle(data.name)
        .setColor(COLORS.device)
        .addFields(
            { name: 'Entity ID', value: data.entityId, inline: true },
            { name: 'Type', value: data.type, inline: true },
            { name: 'Status', value: statusText, inline: true },
        )
        .setTimestamp()
        .setFooter({ text: 'RustSC Bot' });

    if (data.details) {
        embed.addFields({ name: 'Details', value: data.details });
    }

    return embed;
}

export function createTeamEmbed(members: Array<{
    name: string;
    isOnline: boolean;
    isAlive: boolean;
}>): EmbedBuilder {
    const online = members.filter(m => m.isOnline);
    const offline = members.filter(m => !m.isOnline);

    const onlineList = online.length > 0
        ? online.map(m => `${m.isAlive ? '🟢' : '💀'} ${m.name}`).join('\n')
        : 'None';

    const offlineList = offline.length > 0
        ? offline.map(m => `⚫ ${m.name}`).join('\n')
        : 'None';

    return new EmbedBuilder()
        .setTitle('Team Members')
        .setColor(COLORS.default)
        .addFields(
            { name: `Online (${online.length})`, value: onlineList, inline: true },
            { name: `Offline (${offline.length})`, value: offlineList, inline: true },
        )
        .setTimestamp()
        .setFooter({ text: 'RustSC Bot' });
}

export { COLORS };
