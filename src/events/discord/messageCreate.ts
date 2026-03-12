import { Message } from 'discord.js';
import { RustScBot } from '../../structures/RustScBot';
import logger from '../../utils/logger';

export default function setupMessageEvent(bot: RustScBot): void {
    bot.client.on('messageCreate', async (message: Message) => {
        if (message.author.bot) return;

        // Forward Discord messages to in-game team chat
        for (const server of bot.servers.values()) {
            if (!server.connected) continue;
            if (server.channels.teamChat && message.channel.id === server.channels.teamChat) {
                const text = `${message.author.displayName}: ${message.content}`;
                await bot.rustplus.sendTeamMessage(server.serverId, text.substring(0, 128));
                break;
            }
        }
    });
}
