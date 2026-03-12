import { ChatInputCommandInteraction, ApplicationCommandOptionType, PermissionFlagsBits } from 'discord.js';
import { createEmbed } from '../utils/embed';
import { RustScBot } from '../structures/RustScBot';

export default {
    name: 'role',
    description: 'Set the role required to use the bot',
    options: [
        {
            name: 'role',
            description: 'The role to set (leave empty to clear)',
            type: ApplicationCommandOptionType.Role,
            required: false,
        },
    ],
    async execute(interaction: ChatInputCommandInteraction, bot: RustScBot): Promise<void> {
        if (!interaction.memberPermissions?.has(PermissionFlagsBits.Administrator)) {
            await interaction.reply({ content: 'You need Administrator permissions to use this command.', ephemeral: true });
            return;
        }

        const role = interaction.options.getRole('role');

        if (role) {
            const embed = createEmbed(
                'Bot Role Set',
                `Only members with the **${role.name}** role can use the bot.`,
                'success'
            );
            await interaction.reply({ embeds: [embed] });
        } else {
            const embed = createEmbed(
                'Bot Role Cleared',
                'All members can now use the bot.',
                'success'
            );
            await interaction.reply({ embeds: [embed] });
        }
    },
};
