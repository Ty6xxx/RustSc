import { ChatInputCommandInteraction } from 'discord.js';
import { createEmbed } from '../utils/embed';
import { formatDuration } from '../utils/time';
import { RustScBot } from '../structures/RustScBot';

export default {
    name: 'uptime',
    description: 'Display bot and server uptime',
    options: [],
    async execute(interaction: ChatInputCommandInteraction, bot: RustScBot): Promise<void> {
        const botUptime = Math.floor((Date.now() - bot.startTime) / 1000);

        let serverInfo = 'Not connected to any server.';
        const activeServer = bot.getActiveServer();
        if (activeServer) {
            const info = await bot.rustplus.getServerInfo(activeServer.serverId);
            if (info) {
                serverInfo = `**${activeServer.serverName}**\nPlayers: ${info.players}/${info.maxPlayers}`;
            } else {
                serverInfo = `**${activeServer.serverName}** (connected)`;
            }
        }

        const embed = createEmbed('Uptime', '', 'info');
        embed.addFields(
            { name: 'Bot Uptime', value: formatDuration(botUptime), inline: true },
            { name: 'Server', value: serverInfo, inline: true },
        );

        await interaction.reply({ embeds: [embed] });
    },
};
