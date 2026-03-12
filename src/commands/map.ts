import { ChatInputCommandInteraction, ApplicationCommandOptionType, AttachmentBuilder } from 'discord.js';
import { createEmbed } from '../utils/embed';
import { RustScBot } from '../structures/RustScBot';

export default {
    name: 'map',
    description: 'Get the server map image',
    options: [
        {
            name: 'type',
            description: 'Type of map to display',
            type: ApplicationCommandOptionType.String,
            required: false,
            choices: [
                { name: 'Full Map', value: 'all' },
                { name: 'Clean (no markers)', value: 'clean' },
                { name: 'Monuments Only', value: 'monuments' },
                { name: 'Player Markers', value: 'markers' },
            ],
        },
    ],
    async execute(interaction: ChatInputCommandInteraction, bot: RustScBot): Promise<void> {
        const mapType = interaction.options.getString('type') || 'all';
        const activeServer = bot.getActiveServer();

        if (!activeServer) {
            await interaction.reply({ content: 'Not connected to any server.', ephemeral: true });
            return;
        }

        await interaction.deferReply();

        try {
            const mapData = await bot.rustplus.getMapData(activeServer.serverId);
            if (!mapData) {
                await interaction.editReply('Failed to retrieve map data.');
                return;
            }

            if (mapData.jpgImage) {
                const buffer = Buffer.from(mapData.jpgImage);
                const attachment = new AttachmentBuilder(buffer, { name: 'rust-map.jpg' });

                const embed = createEmbed(
                    `Map: ${activeServer.serverName}`,
                    `Map type: ${mapType}\nSize: ${mapData.width}x${mapData.height}`,
                    'default'
                );
                embed.setImage('attachment://rust-map.jpg');

                await interaction.editReply({ embeds: [embed], files: [attachment] });
            } else {
                await interaction.editReply('Map image not available.');
            }
        } catch (error) {
            await interaction.editReply('Failed to generate map image.');
        }
    },
};
