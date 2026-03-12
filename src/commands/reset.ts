import { ChatInputCommandInteraction, ApplicationCommandOptionType, PermissionFlagsBits } from 'discord.js';
import { createEmbed } from '../utils/embed';
import { RustScBot } from '../structures/RustScBot';

export default {
    name: 'reset',
    description: 'Reset bot Discord channels',
    options: [
        {
            name: 'target',
            description: 'What to reset',
            type: ApplicationCommandOptionType.String,
            required: true,
            choices: [
                { name: 'All Channels', value: 'all' },
                { name: 'Information', value: 'information' },
                { name: 'Events', value: 'events' },
                { name: 'Switches', value: 'switches' },
                { name: 'Alarms', value: 'alarms' },
                { name: 'Storage Monitors', value: 'storageMonitors' },
                { name: 'Activity', value: 'activity' },
                { name: 'Trackers', value: 'trackers' },
            ],
        },
    ],
    async execute(interaction: ChatInputCommandInteraction, bot: RustScBot): Promise<void> {
        if (!interaction.memberPermissions?.has(PermissionFlagsBits.Administrator)) {
            await interaction.reply({ content: 'You need Administrator permissions to use this command.', ephemeral: true });
            return;
        }

        const target = interaction.options.getString('target', true);
        const activeServer = bot.getActiveServer();

        if (!activeServer) {
            await interaction.reply({ content: 'Not connected to any server.', ephemeral: true });
            return;
        }

        await interaction.deferReply();

        const guild = interaction.guild;
        if (!guild) {
            await interaction.editReply('Could not find guild.');
            return;
        }

        if (target === 'all') {
            const channelKeys = Object.keys(activeServer.channels) as Array<keyof typeof activeServer.channels>;
            for (const key of channelKeys) {
                const channelId = activeServer.channels[key];
                if (channelId) {
                    await bot.channels.resetChannel(guild, channelId);
                }
            }
            await interaction.editReply('All channels have been reset.');
        } else {
            const channelId = (activeServer.channels as any)[target];
            if (channelId) {
                await bot.channels.resetChannel(guild, channelId);
                await interaction.editReply(`Channel "${target}" has been reset.`);
            } else {
                await interaction.editReply(`Channel "${target}" not found.`);
            }
        }
    },
};
