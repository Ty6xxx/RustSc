import { ChatInputCommandInteraction, ApplicationCommandOptionType } from 'discord.js';
import { createEmbed } from '../utils/embed';
import { findCCTVCodes, CCTV_CODES } from '../data/cctv';
import { RustScBot } from '../structures/RustScBot';

export default {
    name: 'cctv',
    description: 'Get CCTV camera codes for a monument',
    options: [
        {
            name: 'monument',
            description: 'Name of the monument',
            type: ApplicationCommandOptionType.String,
            required: true,
        },
    ],
    async execute(interaction: ChatInputCommandInteraction, bot: RustScBot): Promise<void> {
        const query = interaction.options.getString('monument', true);
        const result = findCCTVCodes(query);

        if (!result) {
            const available = CCTV_CODES.map(c => c.monument).join(', ');
            await interaction.reply({
                content: `Monument "${query}" not found.\nAvailable: ${available}`,
                ephemeral: true,
            });
            return;
        }

        const codesText = result.codes.map(c => `\`${c}\``).join('\n');
        const embed = createEmbed(
            `CCTV Codes: ${result.monument}`,
            codesText,
            'info'
        );

        await interaction.reply({ embeds: [embed] });
    },
};
