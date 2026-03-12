import { ChatInputCommandInteraction, ApplicationCommandOptionType } from 'discord.js';
import { createEmbed } from '../utils/embed';
import { RustScBot } from '../structures/RustScBot';
import axios from 'axios';

export default {
    name: 'players',
    description: 'Get player information from Battlemetrics',
    options: [
        {
            name: 'name',
            description: 'Player name to search',
            type: ApplicationCommandOptionType.String,
            required: false,
        },
        {
            name: 'status',
            description: 'Filter by status',
            type: ApplicationCommandOptionType.String,
            required: false,
            choices: [
                { name: 'Online', value: 'online' },
                { name: 'Offline', value: 'offline' },
            ],
        },
    ],
    async execute(interaction: ChatInputCommandInteraction, bot: RustScBot): Promise<void> {
        const playerName = interaction.options.getString('name');
        const status = interaction.options.getString('status');

        if (!bot.config.battlemetricsApiKey) {
            await interaction.reply({
                content: 'Battlemetrics API key is not configured. Set BATTLEMETRICS_API_KEY in your .env file.',
                ephemeral: true,
            });
            return;
        }

        await interaction.deferReply();

        try {
            const params: Record<string, string> = {};
            if (playerName) params['filter[search]'] = playerName;
            if (status) params['filter[online]'] = status === 'online' ? 'true' : 'false';

            const response = await axios.get('https://api.battlemetrics.com/players', {
                headers: { Authorization: `Bearer ${bot.config.battlemetricsApiKey}` },
                params,
            });

            const players = response.data?.data || [];
            if (players.length === 0) {
                await interaction.editReply('No players found matching your criteria.');
                return;
            }

            const list = players.slice(0, 15).map((p: any) =>
                `**${p.attributes.name}** - ID: ${p.id}`
            ).join('\n');

            const embed = createEmbed(
                'Player Search Results',
                `Found ${players.length} player(s):\n${list}`,
                'info'
            );
            await interaction.editReply({ embeds: [embed] });
        } catch (error) {
            await interaction.editReply('Failed to fetch player data from Battlemetrics.');
        }
    },
};
