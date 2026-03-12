import { Client } from 'discord.js';
import { RustScBot } from '../../structures/RustScBot';
import logger from '../../utils/logger';

export default function setupReadyEvent(bot: RustScBot): void {
    bot.client.once('ready', (client: Client<true>) => {
        logger.info(`Logged in as ${client.user.tag}`);
        logger.info(`Serving ${client.guilds.cache.size} guild(s)`);

        client.user.setPresence({
            activities: [{ name: 'Rust+ Companion', type: 3 }], // "Watching Rust+ Companion"
            status: 'online',
        });
    });
}
