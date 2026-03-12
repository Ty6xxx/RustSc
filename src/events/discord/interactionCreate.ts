import { Interaction } from 'discord.js';
import { RustScBot } from '../../structures/RustScBot';
import logger from '../../utils/logger';

export default function setupInteractionEvent(bot: RustScBot): void {
    bot.client.on('interactionCreate', async (interaction: Interaction) => {
        if (!interaction.isChatInputCommand()) return;

        const command = bot.commands.get(interaction.commandName);
        if (!command) {
            logger.warn(`Unknown command: ${interaction.commandName}`);
            return;
        }

        try {
            await command.execute(interaction, bot);
        } catch (error) {
            logger.error(`Command error (${interaction.commandName}): ${error}`);

            const reply = { content: 'An error occurred while executing this command.', ephemeral: true };
            if (interaction.replied || interaction.deferred) {
                await interaction.followUp(reply);
            } else {
                await interaction.reply(reply);
            }
        }
    });
}
