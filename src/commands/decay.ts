import { ChatInputCommandInteraction, ApplicationCommandOptionType } from 'discord.js';
import { createEmbed } from '../utils/embed';
import { calculateDecay } from '../data/decay';
import { RustScBot } from '../structures/RustScBot';

export default {
    name: 'decay',
    description: 'Display the decay time of a building or item',
    options: [
        {
            name: 'name',
            description: 'Name of the building tier or item',
            type: ApplicationCommandOptionType.String,
            required: true,
        },
        {
            name: 'hp',
            description: 'Current HP (optional, defaults to max)',
            type: ApplicationCommandOptionType.Integer,
            required: false,
            min_value: 1,
        },
    ],
    async execute(interaction: ChatInputCommandInteraction, bot: RustScBot): Promise<void> {
        const name = interaction.options.getString('name', true);
        const hp = interaction.options.getInteger('hp') || undefined;

        const result = calculateDecay(name, hp);
        const embed = createEmbed('Decay Timer', result, 'info');
        await interaction.reply({ embeds: [embed] });
    },
};
