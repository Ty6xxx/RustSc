import { ChatInputCommandInteraction, ApplicationCommandOptionType } from 'discord.js';
import { createEmbed } from '../utils/embed';
import { findItem } from '../data/items';
import { RustScBot } from '../structures/RustScBot';

export default {
    name: 'item',
    description: 'Get details about a Rust item',
    options: [
        {
            name: 'name',
            description: 'Name or short name of the item',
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

        const fields: { name: string; value: string; inline: boolean }[] = [
            { name: 'ID', value: item.id.toString(), inline: true },
            { name: 'Short Name', value: item.shortName, inline: true },
            { name: 'Category', value: item.category, inline: true },
        ];

        if (item.maxStack) {
            fields.push({ name: 'Max Stack', value: item.maxStack.toString(), inline: true });
        }

        if (item.researchCost) {
            fields.push({ name: 'Research Cost', value: `${item.researchCost} scrap`, inline: true });
        }

        if (item.craftCost && item.craftCost.length > 0) {
            const costs = item.craftCost.map(c => `${c.name}: ${c.quantity}`).join('\n');
            fields.push({ name: 'Craft Cost', value: costs, inline: false });
        }

        const embed = createEmbed(item.name, item.description, 'info');
        embed.addFields(fields);

        await interaction.reply({ embeds: [embed] });
    },
};
