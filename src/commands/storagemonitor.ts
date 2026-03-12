import { ChatInputCommandInteraction, ApplicationCommandOptionType } from 'discord.js';
import { createEmbed, createDeviceEmbed } from '../utils/embed';
import { RustScBot } from '../structures/RustScBot';

export default {
    name: 'storagemonitor',
    description: 'Manage Storage Monitors',
    options: [
        {
            name: 'action',
            description: 'Action to perform',
            type: ApplicationCommandOptionType.String,
            required: true,
            choices: [
                { name: 'Add', value: 'add' },
                { name: 'Remove', value: 'remove' },
                { name: 'Check', value: 'check' },
                { name: 'List', value: 'list' },
            ],
        },
        {
            name: 'id',
            description: 'Entity ID of the storage monitor',
            type: ApplicationCommandOptionType.String,
            required: false,
        },
        {
            name: 'name',
            description: 'Name for the storage monitor',
            type: ApplicationCommandOptionType.String,
            required: false,
        },
        {
            name: 'type',
            description: 'Type of storage (default: container)',
            type: ApplicationCommandOptionType.String,
            required: false,
            choices: [
                { name: 'Tool Cupboard', value: 'toolCupboard' },
                { name: 'Container', value: 'container' },
            ],
        },
    ],
    async execute(interaction: ChatInputCommandInteraction, bot: RustScBot): Promise<void> {
        const action = interaction.options.getString('action', true);
        const entityId = interaction.options.getString('id');
        const name = interaction.options.getString('name');
        const monitorType = (interaction.options.getString('type') as 'toolCupboard' | 'container') || 'container';
        const activeServer = bot.getActiveServer();

        if (!activeServer) {
            await interaction.reply({ content: 'Not connected to any server.', ephemeral: true });
            return;
        }

        const serverId = activeServer.serverId;

        switch (action) {
            case 'add': {
                if (!entityId || !name) {
                    await interaction.reply({ content: 'Both `id` and `name` are required.', ephemeral: true });
                    return;
                }
                const monitor = await bot.devices.addStorageMonitor(serverId, entityId, name, monitorType);
                if (monitor) {
                    const embed = createDeviceEmbed({ name: monitor.name, entityId: monitor.entityId, type: 'storageMonitor' });
                    await interaction.reply({ content: 'Storage Monitor added!', embeds: [embed] });
                } else {
                    await interaction.reply({ content: 'Failed to add storage monitor.', ephemeral: true });
                }
                break;
            }
            case 'remove': {
                if (!entityId) {
                    await interaction.reply({ content: '`id` is required.', ephemeral: true });
                    return;
                }
                const removed = await bot.devices.removeStorageMonitor(serverId, entityId);
                await interaction.reply({ content: removed ? 'Storage Monitor removed.' : 'Storage Monitor not found.' });
                break;
            }
            case 'check': {
                if (!entityId) {
                    await interaction.reply({ content: '`id` is required.', ephemeral: true });
                    return;
                }
                await interaction.deferReply();
                const monitor = await bot.devices.refreshStorageMonitor(serverId, entityId);
                if (!monitor) {
                    await interaction.editReply('Failed to retrieve storage monitor data.');
                    return;
                }
                const items = monitor.items.length > 0
                    ? monitor.items.map(i => `${i.name}: **${i.quantity}**`).join('\n')
                    : 'Empty';

                const embed = createEmbed(monitor.name, `**Contents:**\n${items}`, 'device');
                if (monitor.decayingAt) {
                    const timeLeft = monitor.decayingAt - Date.now();
                    if (timeLeft > 0) {
                        const hours = Math.floor(timeLeft / 3600000);
                        const mins = Math.floor((timeLeft % 3600000) / 60000);
                        embed.addFields({ name: 'Upkeep Remaining', value: `${hours}h ${mins}m` });
                    } else {
                        embed.addFields({ name: 'Upkeep', value: '**DECAYING!**' });
                    }
                }
                await interaction.editReply({ embeds: [embed] });
                break;
            }
            case 'list': {
                const monitors = bot.devices.getStorageMonitors(serverId);
                if (monitors.length === 0) {
                    await interaction.reply({ content: 'No storage monitors configured.' });
                    return;
                }
                const list = monitors.map(m =>
                    `**${m.name}** (ID: ${m.entityId}) - ${m.type === 'toolCupboard' ? 'Tool Cupboard' : 'Container'}`
                ).join('\n');
                const embed = createEmbed('Storage Monitors', list, 'device');
                await interaction.reply({ embeds: [embed] });
                break;
            }
        }
    },
};
