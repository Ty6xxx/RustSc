import { ChatInputCommandInteraction, ApplicationCommandOptionType } from 'discord.js';
import { createEmbed } from '../utils/embed';
import { RustScBot } from '../structures/RustScBot';

export default {
    name: 'market',
    description: 'Search vending machines on the server',
    options: [
        {
            name: 'action',
            description: 'Action to perform',
            type: ApplicationCommandOptionType.String,
            required: true,
            choices: [
                { name: 'Search', value: 'search' },
                { name: 'Subscribe', value: 'subscribe' },
                { name: 'Unsubscribe', value: 'unsubscribe' },
                { name: 'List Subscriptions', value: 'list' },
            ],
        },
        {
            name: 'item',
            description: 'Item name to search or subscribe to',
            type: ApplicationCommandOptionType.String,
            required: false,
        },
    ],
    async execute(interaction: ChatInputCommandInteraction, bot: RustScBot): Promise<void> {
        const action = interaction.options.getString('action', true);
        const itemQuery = interaction.options.getString('item');
        const activeServer = bot.getActiveServer();

        if (!activeServer) {
            await interaction.reply({ content: 'Not connected to any server.', ephemeral: true });
            return;
        }

        const serverId = activeServer.serverId;

        switch (action) {
            case 'search': {
                if (!itemQuery) {
                    await interaction.reply({ content: 'Please provide an item name to search.', ephemeral: true });
                    return;
                }
                await interaction.deferReply();

                const markers = await bot.rustplus.getMapMarkers(serverId);
                const shops = markers.filter((m: any) => m.type === 'shop');

                if (shops.length === 0) {
                    await interaction.editReply('No vending machines found on the map.');
                    return;
                }

                const lower = itemQuery.toLowerCase();
                const matchingShops = shops.filter((s: any) =>
                    s.name?.toLowerCase().includes(lower)
                );

                if (matchingShops.length === 0) {
                    await interaction.editReply(`No vending machines selling "${itemQuery}" found.`);
                    return;
                }

                const list = matchingShops.slice(0, 10).map((s: any) =>
                    `**${s.name || 'Unnamed Shop'}** at (${Math.floor(s.x)}, ${Math.floor(s.y)})`
                ).join('\n');

                const embed = createEmbed(
                    `Market Search: ${itemQuery}`,
                    `Found ${matchingShops.length} result(s):\n${list}`,
                    'info'
                );
                await interaction.editReply({ embeds: [embed] });
                break;
            }
            case 'subscribe':
            case 'unsubscribe':
            case 'list': {
                await interaction.reply({
                    content: 'Market subscriptions feature - track when specific items appear in vending machines.',
                    ephemeral: true,
                });
                break;
            }
        }
    },
};
