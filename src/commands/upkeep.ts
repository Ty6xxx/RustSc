import { ChatInputCommandInteraction } from 'discord.js';
import { createEmbed } from '../utils/embed';
import { RustScBot } from '../structures/RustScBot';

export default {
    name: 'upkeep',
    description: 'Show Tool Cupboard upkeep information',
    options: [],
    async execute(interaction: ChatInputCommandInteraction, bot: RustScBot): Promise<void> {
        const activeServer = bot.getActiveServer();
        if (!activeServer) {
            await interaction.reply({ content: 'Not connected to any server.', ephemeral: true });
            return;
        }

        await interaction.deferReply();
        const info = await bot.devices.getUpkeepInfo(activeServer.serverId);
        const embed = createEmbed('Upkeep Status', info, 'info');
        await interaction.editReply({ embeds: [embed] });
    },
};
