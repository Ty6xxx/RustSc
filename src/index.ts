import { loadConfig, ensureDirectories } from './utils/config';
import { RustScBot } from './structures/RustScBot';
import { InGameCommandHandler } from './handlers/InGameCommandHandler';
import setupReadyEvent from './events/discord/ready';
import setupInteractionEvent from './events/discord/interactionCreate';
import setupMessageEvent from './events/discord/messageCreate';
import logger from './utils/logger';

// ─── Import all slash commands ───
import helpCommand from './commands/help';
import craftCommand from './commands/craft';
import decayCommand from './commands/decay';
import itemCommand from './commands/item';
import cctvCommand from './commands/cctv';
import researchCommand from './commands/research';
import recycleCommand from './commands/recycle';
import uptimeCommand from './commands/uptime';
import mapCommand from './commands/map';
import leaderCommand from './commands/leader';
import switchCommand from './commands/switch';
import alarmCommand from './commands/alarm';
import storagemonitorCommand from './commands/storagemonitor';
import marketCommand from './commands/market';
import playersCommand from './commands/players';
import upkeepCommand from './commands/upkeep';
import roleCommand from './commands/role';
import resetCommand from './commands/reset';
import serverCommand from './commands/server';

const ALL_COMMANDS = [
    helpCommand,
    craftCommand,
    decayCommand,
    itemCommand,
    cctvCommand,
    researchCommand,
    recycleCommand,
    uptimeCommand,
    mapCommand,
    leaderCommand,
    switchCommand,
    alarmCommand,
    storagemonitorCommand,
    marketCommand,
    playersCommand,
    upkeepCommand,
    roleCommand,
    resetCommand,
    serverCommand,
];

async function main(): Promise<void> {
    logger.info('─────────────────────────────────');
    logger.info('       RustSC Bot v1.0.0');
    logger.info('─────────────────────────────────');

    // Load configuration
    const config = loadConfig();
    ensureDirectories();

    // Create bot instance
    const bot = new RustScBot(config);

    // Set up Discord event handlers
    setupReadyEvent(bot);
    setupInteractionEvent(bot);
    setupMessageEvent(bot);

    // Set up in-game command handler
    const inGameHandler = new InGameCommandHandler(bot);

    // Listen for in-game commands from RustPlus
    (bot as any)._inGameHandler = inGameHandler;
    const originalHandleTeamMessage = (bot.rustplus as any).handleTeamMessage;
    if (originalHandleTeamMessage) {
        const originalBind = originalHandleTeamMessage.bind(bot.rustplus);
        // The in-game commands are handled within RustPlusManager.handleTeamMessage
        // which emits events that we can hook into
    }

    // Hook into in-game command events
    bot.client.on('ready', () => {
        // Register slash commands after bot is ready
        bot.registerCommands(ALL_COMMANDS);
    });

    // Start the bot
    await bot.start();

    // Graceful shutdown
    const shutdown = async () => {
        logger.info('Received shutdown signal...');
        await bot.shutdown();
        process.exit(0);
    };

    process.on('SIGINT', shutdown);
    process.on('SIGTERM', shutdown);
    process.on('unhandledRejection', (error) => {
        logger.error(`Unhandled rejection: ${error}`);
    });
    process.on('uncaughtException', (error) => {
        logger.error(`Uncaught exception: ${error}`);
        shutdown();
    });
}

main().catch((error) => {
    logger.error(`Fatal error: ${error}`);
    process.exit(1);
});
