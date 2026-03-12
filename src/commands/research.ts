import { ChatInputCommandInteraction, ApplicationCommandOptionType } from 'discord.js';
import { createEmbed } from '../utils/embed';
import { findItem } from '../data/items';
import { RustScBot } from '../structures/RustScBot';

export default {
    name: 'research',
    description: 'Display the research cost of an item',
    options: [
        {
            name: 'name',
            description: 'Name of the item to research',
            type: ApplicationCommandOptionType.String,
            required: true,
        },
    ],
    async execute(interaction: ChatInputCommandInteraction, bot: RustScBot): Promise<void> {
        const name = interaction.options.getString('name', true);
        const item = findItem(name);

        if (!item) {
            await interaction.reply({ content: `Item "${name}" not found.`, ephemeral: true });
            return;
        }

        if (!item.researchCost) {
            await interaction.reply({ content: `${item.name} does not have a research cost (default blueprint or uncraftable).`, ephemeral: true });
            return;
        }

        const embed = createEmbed(
            `Research: ${item.name}`,
            `Scrap Cost: **${item.researchCost}**`,
            'info'
        );

        await interaction.reply({ embeds: [embed] });
    },
};
