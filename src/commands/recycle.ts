import { ChatInputCommandInteraction, ApplicationCommandOptionType } from 'discord.js';
import { createEmbed } from '../utils/embed';
import { findItem } from '../data/items';
import { RustScBot } from '../structures/RustScBot';

export default {
    name: 'recycle',
    description: 'Display the output of recycling an item',
    options: [
        {
            name: 'name',
            description: 'Name of the item to recycle',
            type: ApplicationCommandOptionType.String,
            required: true,
        },
        {
            name: 'quantity',
            description: 'How many to recycle (default: 1)',
            type: ApplicationCommandOptionType.Integer,
            required: false,
            min_value: 1,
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

        if (!item.recycleOutput || item.recycleOutput.length === 0) {
            // Approximate from craft cost (50% return)
            if (item.craftCost && item.craftCost.length > 0) {
                const output = item.craftCost.map(c =>
                    `${c.name}: **${Math.floor(c.quantity * 0.5 * quantity)}**`
                ).join('\n');

                const embed = createEmbed(
                    `Recycle: ${item.name} x${quantity}`,
                    `**Estimated Output (50% craft cost):**\n${output}`,
                    'info'
                );
                await interaction.reply({ embeds: [embed] });
                return;
            }

            await interaction.reply({ content: `No recycling data for ${item.name}.`, ephemeral: true });
            return;
        }

        const output = item.recycleOutput.map(r => {
            const qty = Math.floor(r.quantity * quantity * r.probability);
            return `${r.name}: **${qty}** (${Math.floor(r.probability * 100)}%)`;
        }).join('\n');

        const embed = createEmbed(
            `Recycle: ${item.name} x${quantity}`,
            `**Output:**\n${output}`,
            'info'
        );

        await interaction.reply({ embeds: [embed] });
    },
};
