import { ChatInputCommandInteraction, ApplicationCommandOptionType } from 'discord.js';
import { createEmbed, createServerInfoEmbed } from '../utils/embed';
import { formatRustTime, formatDuration, timeSince } from '../utils/time';
import { ServerInstance } from '../types';
import { RustScBot } from '../structures/RustScBot';

export default {
    name: 'server',
    description: 'Manage Rust server connections',
    options: [
        {
            name: 'action',
            description: 'Action to perform',
            type: ApplicationCommandOptionType.String,
            required: true,
            choices: [
                { name: 'Connect', value: 'connect' },
                { name: 'Disconnect', value: 'disconnect' },
                { name: 'Info', value: 'info' },
                { name: 'List', value: 'list' },
            ],
        },
        {
            name: 'ip',
            description: 'Server IP address (for connect)',
            type: ApplicationCommandOptionType.String,
            required: false,
        },
        {
            name: 'port',
            description: 'Rust+ app port (for connect)',
            type: ApplicationCommandOptionType.String,
            required: false,
        },
        {
            name: 'steamid',
            description: 'Your Steam ID (for connect)',
            type: ApplicationCommandOptionType.String,
            required: false,
        },
        {
            name: 'token',
            description: 'Player token (for connect)',
            type: ApplicationCommandOptionType.String,
            required: false,
        },
    ],
    async execute(interaction: ChatInputCommandInteraction, bot: RustScBot): Promise<void> {
        const action = interaction.options.getString('action', true);

        switch (action) {
            case 'connect': {
                const ip = interaction.options.getString('ip');
                const port = interaction.options.getString('port');
                const steamId = interaction.options.getString('steamid');
                const token = interaction.options.getString('token');

                if (!ip || !port || !steamId || !token) {
                    await interaction.reply({
                        content: 'All fields required: `ip`, `port`, `steamid`, `token`',
                        ephemeral: true,
                    });
                    return;
                }

                await interaction.deferReply({ ephemeral: true });

                const serverId = `${ip}:${port}`;
                const server: ServerInstance = {
                    serverId,
                    serverName: serverId,
                    serverIp: ip,
                    serverPort: port,
                    appPort: port,
                    steamId,
                    playerToken: token,
                    connected: false,
                    channels: {},
                    switches: new Map(),
                    alarms: new Map(),
                    storageMonitors: new Map(),
                };

                bot.servers.set(serverId, server);
                const success = await bot.rustplus.connect(server);

                if (success) {
                    // Try to get server name
                    const info = await bot.rustplus.getServerInfo(serverId);
                    if (info?.name) {
                        server.serverName = info.name;
                    }

                    // Set up channels
                    if (interaction.guild) {
                        server.channels = await bot.channels.setupServerChannels(
                            interaction.guild, server.serverName
                        );
                    }

                    await interaction.editReply(`Connected to **${server.serverName}**!`);
                } else {
                    bot.servers.delete(serverId);
                    await interaction.editReply('Failed to connect. Check your credentials.');
                }
                break;
            }
            case 'disconnect': {
                const activeServer = bot.getActiveServer();
                if (!activeServer) {
                    await interaction.reply({ content: 'Not connected to any server.', ephemeral: true });
                    return;
                }
                bot.rustplus.disconnect(activeServer.serverId);
                await interaction.reply(`Disconnected from **${activeServer.serverName}**.`);
                break;
            }
            case 'info': {
                const activeServer = bot.getActiveServer();
                if (!activeServer) {
                    await interaction.reply({ content: 'Not connected to any server.', ephemeral: true });
                    return;
                }

                await interaction.deferReply();
                const info = await bot.rustplus.getServerInfo(activeServer.serverId);
                const time = await bot.rustplus.getServerTime(activeServer.serverId);

                if (!info) {
                    await interaction.editReply('Failed to get server info.');
                    return;
                }

                const embed = createServerInfoEmbed({
                    name: info.name || activeServer.serverName,
                    players: info.players || 0,
                    maxPlayers: info.maxPlayers || 0,
                    queuedPlayers: info.queuedPlayers || 0,
                    mapSize: info.mapSize || 0,
                    mapSeed: info.seed || 0,
                    wipeTime: info.wipeTime ? timeSince(info.wipeTime * 1000) + ' ago' : 'Unknown',
                    gameTime: time ? formatRustTime(time.time) : 'Unknown',
                });

                await interaction.editReply({ embeds: [embed] });
                break;
            }
            case 'list': {
                const servers = Array.from(bot.servers.values());
                if (servers.length === 0) {
                    await interaction.reply({ content: 'No servers configured.' });
                    return;
                }
                const list = servers.map(s =>
                    `${s.connected ? '🟢' : '🔴'} **${s.serverName}** (${s.serverId})`
                ).join('\n');
                const embed = createEmbed('Servers', list, 'info');
                await interaction.reply({ embeds: [embed] });
                break;
            }
        }
    },
};
