import { ChatInputCommandInteraction, ApplicationCommandOptionType } from 'discord.js';
import { createEmbed } from '../utils/embed';
import { RustScBot } from '../structures/RustScBot';

export default {
    name: 'leader',
    description: 'Transfer team leadership to a member',
    options: [
        {
            name: 'member',
            description: 'Name of the team member',
            type: ApplicationCommandOptionType.String,
            required: true,
        },
    ],
    async execute(interaction: ChatInputCommandInteraction, bot: RustScBot): Promise<void> {
        const memberName = interaction.options.getString('member', true);
        const activeServer = bot.getActiveServer();

        if (!activeServer) {
            await interaction.reply({ content: 'Not connected to any server.', ephemeral: true });
            return;
        }

        const member = bot.teams.getMemberByName(activeServer.serverId, memberName);
        if (!member) {
            await interaction.reply({ content: `Team member "${memberName}" not found.`, ephemeral: true });
            return;
        }

        const success = await bot.rustplus.promoteToLeader(activeServer.serverId, member.steamId);
        if (success) {
            const embed = createEmbed(
                'Leadership Transferred',
                `**${member.name}** is now the team leader.`,
                'success'
            );
            await interaction.reply({ embeds: [embed] });
        } else {
            await interaction.reply({ content: 'Failed to transfer leadership.', ephemeral: true });
        }
    },
};
