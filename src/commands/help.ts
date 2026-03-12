import { ChatInputCommandInteraction, ApplicationCommandOptionType } from 'discord.js';
import { createEmbed } from '../utils/embed';
import { RustScBot } from '../structures/RustScBot';

export default {
    name: 'help',
    description: 'Display information about available commands',
    options: [],
    async execute(interaction: ChatInputCommandInteraction, bot: RustScBot): Promise<void> {
        const embed = createEmbed('RustSC Bot - Help', 'Available slash commands:', 'info');

        embed.addFields(
            { name: '/help', value: 'Show this help message', inline: true },
            { name: '/alarm', value: 'Manage Smart Alarms', inline: true },
            { name: '/cctv', value: 'Get CCTV codes for monuments', inline: true },
            { name: '/craft', value: 'Show crafting costs', inline: true },
            { name: '/decay', value: 'Show decay times', inline: true },
            { name: '/item', value: 'Look up item information', inline: true },
            { name: '/leader', value: 'Transfer team leadership', inline: true },
            { name: '/map', value: 'Get the server map', inline: true },
            { name: '/market', value: 'Search vending machines', inline: true },
            { name: '/players', value: 'Player tracking via Battlemetrics', inline: true },
            { name: '/recycle', value: 'Show recycler output', inline: true },
            { name: '/research', value: 'Show research costs', inline: true },
            { name: '/reset', value: 'Reset Discord channels', inline: true },
            { name: '/role', value: 'Set bot access role', inline: true },
            { name: '/server', value: 'Manage server connections', inline: true },
            { name: '/storagemonitor', value: 'Manage Storage Monitors', inline: true },
            { name: '/switch', value: 'Manage Smart Switches', inline: true },
            { name: '/upkeep', value: 'Show upkeep costs', inline: true },
            { name: '/uptime', value: 'Show bot and server uptime', inline: true },
        );

        embed.addFields({
            name: 'In-Game Commands',
            value: 'Use `!help` in team chat for a list of in-game commands.',
        });

        await interaction.reply({ embeds: [embed] });
    },
};
