import { ChatInputCommandInteraction, ApplicationCommandOptionType } from 'discord.js';
import { createEmbed, createDeviceEmbed } from '../utils/embed';
import { RustScBot } from '../structures/RustScBot';

export default {
    name: 'switch',
    description: 'Manage Smart Switches',
    options: [
        {
            name: 'action',
            description: 'Action to perform',
            type: ApplicationCommandOptionType.String,
            required: true,
            choices: [
                { name: 'Add', value: 'add' },
                { name: 'Remove', value: 'remove' },
                { name: 'Toggle', value: 'toggle' },
                { name: 'Turn On', value: 'on' },
                { name: 'Turn Off', value: 'off' },
                { name: 'List', value: 'list' },
            ],
        },
        {
            name: 'id',
            description: 'Entity ID of the switch',
            type: ApplicationCommandOptionType.String,
            required: false,
        },
        {
            name: 'name',
            description: 'Name for the switch (used with add)',
            type: ApplicationCommandOptionType.String,
            required: false,
        },
    ],
    async execute(interaction: ChatInputCommandInteraction, bot: RustScBot): Promise<void> {
        const action = interaction.options.getString('action', true);
        const entityId = interaction.options.getString('id');
        const name = interaction.options.getString('name');
        const activeServer = bot.getActiveServer();

        if (!activeServer) {
            await interaction.reply({ content: 'Not connected to any server.', ephemeral: true });
            return;
        }

        const serverId = activeServer.serverId;

        switch (action) {
            case 'add': {
                if (!entityId || !name) {
                    await interaction.reply({ content: 'Both `id` and `name` are required to add a switch.', ephemeral: true });
                    return;
                }
                const device = await bot.devices.addSwitch(serverId, entityId, name);
                if (device) {
                    const embed = createDeviceEmbed({ name: device.name, entityId: device.entityId, type: 'switch', active: device.active });
                    await interaction.reply({ content: 'Switch added!', embeds: [embed] });
                } else {
                    await interaction.reply({ content: 'Failed to add switch. Check the entity ID.', ephemeral: true });
                }
                break;
            }
            case 'remove': {
                if (!entityId) {
                    await interaction.reply({ content: '`id` is required to remove a switch.', ephemeral: true });
                    return;
                }
                const removed = await bot.devices.removeSwitch(serverId, entityId);
                await interaction.reply({ content: removed ? 'Switch removed.' : 'Switch not found.' });
                break;
            }
            case 'toggle': {
                if (!entityId) {
                    await interaction.reply({ content: '`id` is required.', ephemeral: true });
                    return;
                }
                const toggled = await bot.devices.toggleSwitch(serverId, entityId);
                await interaction.reply({ content: toggled ? 'Switch toggled.' : 'Failed to toggle switch.' });
                break;
            }
            case 'on': {
                if (!entityId) {
                    await interaction.reply({ content: '`id` is required.', ephemeral: true });
                    return;
                }
                const on = await bot.devices.turnOnSwitch(serverId, entityId);
                await interaction.reply({ content: on ? 'Switch turned ON.' : 'Failed to turn on switch.' });
                break;
            }
            case 'off': {
                if (!entityId) {
                    await interaction.reply({ content: '`id` is required.', ephemeral: true });
                    return;
                }
                const off = await bot.devices.turnOffSwitch(serverId, entityId);
                await interaction.reply({ content: off ? 'Switch turned OFF.' : 'Failed to turn off switch.' });
                break;
            }
            case 'list': {
                const switches = bot.devices.getSwitches(serverId);
                if (switches.length === 0) {
                    await interaction.reply({ content: 'No switches configured.' });
                    return;
                }
                const list = switches.map(s =>
                    `${s.active ? '🟢' : '🔴'} **${s.name}** (ID: ${s.entityId})`
                ).join('\n');
                const embed = createEmbed('Smart Switches', list, 'device');
                await interaction.reply({ embeds: [embed] });
                break;
            }
        }
    },
};
