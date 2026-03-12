import { ChatInputCommandInteraction, ApplicationCommandOptionType } from 'discord.js';
import { createEmbed, createDeviceEmbed } from '../utils/embed';
import { RustScBot } from '../structures/RustScBot';

export default {
    name: 'alarm',
    description: 'Manage Smart Alarms',
    options: [
        {
            name: 'action',
            description: 'Action to perform',
            type: ApplicationCommandOptionType.String,
            required: true,
            choices: [
                { name: 'Add', value: 'add' },
                { name: 'Remove', value: 'remove' },
                { name: 'List', value: 'list' },
            ],
        },
        {
            name: 'id',
            description: 'Entity ID of the alarm',
            type: ApplicationCommandOptionType.String,
            required: false,
        },
        {
            name: 'name',
            description: 'Name for the alarm',
            type: ApplicationCommandOptionType.String,
            required: false,
        },
        {
            name: 'message',
            description: 'Custom message when alarm triggers',
            type: ApplicationCommandOptionType.String,
            required: false,
        },
    ],
    async execute(interaction: ChatInputCommandInteraction, bot: RustScBot): Promise<void> {
        const action = interaction.options.getString('action', true);
        const entityId = interaction.options.getString('id');
        const name = interaction.options.getString('name');
        const message = interaction.options.getString('message');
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
                const alarm = await bot.devices.addAlarm(serverId, entityId, name, message || undefined);
                if (alarm) {
                    const embed = createDeviceEmbed({ name: alarm.name, entityId: alarm.entityId, type: 'alarm' });
                    await interaction.reply({ content: 'Alarm added!', embeds: [embed] });
                } else {
                    await interaction.reply({ content: 'Failed to add alarm.', ephemeral: true });
                }
                break;
            }
            case 'remove': {
                if (!entityId) {
                    await interaction.reply({ content: '`id` is required.', ephemeral: true });
                    return;
                }
                const removed = await bot.devices.removeAlarm(serverId, entityId);
                await interaction.reply({ content: removed ? 'Alarm removed.' : 'Alarm not found.' });
                break;
            }
            case 'list': {
                const alarms = bot.devices.getAlarms(serverId);
                if (alarms.length === 0) {
                    await interaction.reply({ content: 'No alarms configured.' });
                    return;
                }
                const list = alarms.map(a =>
                    `**${a.name}** (ID: ${a.entityId}) - ${a.lastTriggered ? `Last triggered: <t:${Math.floor(a.lastTriggered / 1000)}:R>` : 'Never triggered'}`
                ).join('\n');
                const embed = createEmbed('Smart Alarms', list, 'device');
                await interaction.reply({ embeds: [embed] });
                break;
            }
        }
    },
};
