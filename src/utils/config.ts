import dotenv from 'dotenv';
import path from 'path';
import fs from 'fs';
import { BotConfig } from '../types';
import logger from './logger';

dotenv.config();

const INSTANCES_PATH = path.join(process.cwd(), 'instances');

export function loadConfig(): BotConfig {
    const token = process.env.DISCORD_TOKEN;
    const clientId = process.env.DISCORD_CLIENT_ID;
    const guildId = process.env.DISCORD_GUILD_ID;

    if (!token || !clientId || !guildId) {
        logger.error('Missing required environment variables: DISCORD_TOKEN, DISCORD_CLIENT_ID, DISCORD_GUILD_ID');
        process.exit(1);
    }

    return {
        discordToken: token,
        clientId,
        guildId,
        battlemetricsApiKey: process.env.BATTLEMETRICS_API_KEY,
    };
}

export function ensureDirectories(): void {
    if (!fs.existsSync(INSTANCES_PATH)) {
        fs.mkdirSync(INSTANCES_PATH, { recursive: true });
    }
}

export function getInstancesPath(): string {
    return INSTANCES_PATH;
}

export function loadInstanceFile(serverId: string): Record<string, unknown> | null {
    const filePath = path.join(INSTANCES_PATH, `${serverId}.json`);
    if (!fs.existsSync(filePath)) return null;
    try {
        return JSON.parse(fs.readFileSync(filePath, 'utf-8'));
    } catch {
        logger.error(`Failed to load instance file: ${filePath}`);
        return null;
    }
}

export function saveInstanceFile(serverId: string, data: Record<string, unknown>): void {
    const filePath = path.join(INSTANCES_PATH, `${serverId}.json`);
    fs.writeFileSync(filePath, JSON.stringify(data, null, 2), 'utf-8');
}
