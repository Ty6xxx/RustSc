import {
    Client,
    Collection,
    GatewayIntentBits,
    Partials,
    REST,
    Routes,
    TextChannel,
} from 'discord.js';
import { BotConfig, ServerInstance, BotSettings, SlashCommandData } from '../types';
import { RustPlusManager } from '../managers/RustPlusManager';
import { DeviceManager } from '../managers/DeviceManager';
import { EventTracker } from '../managers/EventTracker';
import { TeamManager } from '../managers/TeamManager';
import { ChannelManager as BotChannelManager } from '../managers/ChannelManager';
import logger from '../utils/logger';

export class RustScBot {
    public client: Client;
    public config: BotConfig;
    public commands: Collection<string, SlashCommandData>;
    public servers: Map<string, ServerInstance>;
    public rustplus: RustPlusManager;
    public devices: DeviceManager;
    public events: EventTracker;
    public teams: TeamManager;
    public channels: BotChannelManager;
    public settings: BotSettings;
    public startTime: number;

    constructor(config: BotConfig) {
        this.config = config;
        this.startTime = Date.now();

        this.client = new Client({
            intents: [
                GatewayIntentBits.Guilds,
                GatewayIntentBits.GuildMessages,
                GatewayIntentBits.GuildVoiceStates,
                GatewayIntentBits.MessageContent,
                GatewayIntentBits.GuildMembers,
            ],
            partials: [Partials.Channel, Partials.Message],
        });

        this.commands = new Collection();
        this.servers = new Map();

        this.rustplus = new RustPlusManager(this);
        this.devices = new DeviceManager(this);
        this.events = new EventTracker(this);
        this.teams = new TeamManager(this);
        this.channels = new BotChannelManager(this);

        this.settings = {
            language: 'en',
            prefix: '!',
            trademarkVisibility: true,
            muteInGameChat: false,
            commandDelay: 2,
            eventNotifications: {
                cargoShip: true,
                patrolHelicopter: true,
                chinook47: true,
                oilRigSmall: true,
                oilRigLarge: true,
                crateDropped: true,
            },
        };
    }

    async start(): Promise<void> {
        logger.info('Starting RustSC Bot...');

        this.client.on('error', (error) => {
            logger.error(`Discord client error: ${error.message}`);
        });

        this.client.on('warn', (warning) => {
            logger.warn(`Discord client warning: ${warning}`);
        });

        await this.client.login(this.config.discordToken);
        logger.info('Discord client logged in successfully');
    }

    async registerCommands(commands: SlashCommandData[]): Promise<void> {
        const rest = new REST({ version: '10' }).setToken(this.config.discordToken);

        const commandData = commands.map(cmd => ({
            name: cmd.name,
            description: cmd.description,
            options: cmd.options || [],
        }));

        try {
            logger.info(`Registering ${commandData.length} slash commands...`);
            await rest.put(
                Routes.applicationGuildCommands(this.config.clientId, this.config.guildId),
                { body: commandData },
            );
            logger.info('Slash commands registered successfully');
        } catch (error) {
            logger.error(`Failed to register slash commands: ${error}`);
        }

        for (const cmd of commands) {
            this.commands.set(cmd.name, cmd);
        }
    }

    getServer(serverId: string): ServerInstance | undefined {
        return this.servers.get(serverId);
    }

    getActiveServer(): ServerInstance | undefined {
        for (const server of this.servers.values()) {
            if (server.connected) return server;
        }
        return undefined;
    }

    async sendToChannel(channelId: string, content: string | { embeds: any[] }): Promise<void> {
        try {
            const channel = await this.client.channels.fetch(channelId);
            if (channel && channel instanceof TextChannel) {
                if (typeof content === 'string') {
                    await channel.send(content);
                } else {
                    await channel.send(content);
                }
            }
        } catch (error) {
            logger.error(`Failed to send message to channel ${channelId}: ${error}`);
        }
    }

    async shutdown(): Promise<void> {
        logger.info('Shutting down RustSC Bot...');
        this.rustplus.disconnectAll();
        this.client.destroy();
        logger.info('Bot shut down successfully');
    }
}
