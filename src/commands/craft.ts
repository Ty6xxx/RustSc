import { ChatInputCommandInteraction, ApplicationCommandOptionType } from 'discord.js';
import { createEmbed } from '../utils/embed';
import { findItem } from '../data/items';
import { RustScBot } from '../structures/RustScBot';

export default {
    name: 'craft',
    description: 'Display the cost to craft an item',
    options: [
        {
            name: 'name',
            description: 'The name of the item to look up',
            type: ApplicationCommandOptionType.String,
            required: true,
        },
        {
            name: 'quantity',
            description: 'How many to craft (default: 1)',
            type: ApplicationCommandOptionType.Integer,
            required: false,
            min_value: 1,
            max_value: 1000,
        },
    ],
    async execute(interaction: ChatInputCommandInteraction, bot: RustScBot): Promise<void> {
        const name = interaction.options.getString('name', true);
        const quantity = interaction.options.getInteger('quantity') || 1;

        const item = findItem(name);
        if (!item) {
            await interaction.reply({ content: `Item "${name}" not found.`, ephemeral: true });
            return;
        }

        if (!item.craftCost || item.craftCost.length === 0) {
            await interaction.reply({ content: `${item.name} has no crafting recipe.`, ephemeral: true });
            return;
        }

        const costs = item.craftCost.map(c =>
            `${c.name}: **${c.quantity * quantity}**`
        ).join('\n');

        const timeStr = item.craftTime
            ? `\nCraft Time: **${item.craftTime * quantity}s**`
            : '';

        const embed = createEmbed(
            `Craft: ${item.name} x${quantity}`,
            `**Materials Required:**\n${costs}${timeStr}`,
            'info'
        );

        await interaction.reply({ embeds: [embed] });
    },
};
