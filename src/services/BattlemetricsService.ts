import axios from 'axios';
import { TrackedPlayer } from '../types';
import logger from '../utils/logger';

const BASE_URL = 'https://api.battlemetrics.com';

export class BattlemetricsService {
    private apiKey?: string;

    constructor(apiKey?: string) {
        this.apiKey = apiKey;
    }

    private getHeaders(): Record<string, string> {
        const headers: Record<string, string> = { 'Content-Type': 'application/json' };
        if (this.apiKey) {
            headers['Authorization'] = `Bearer ${this.apiKey}`;
        }
        return headers;
    }

    async searchPlayers(query: string): Promise<any[]> {
        if (!this.apiKey) return [];
        try {
            const response = await axios.get(`${BASE_URL}/players`, {
                headers: this.getHeaders(),
                params: { 'filter[search]': query },
            });
            return response.data?.data || [];
        } catch (error) {
            logger.error(`Battlemetrics search error: ${error}`);
            return [];
        }
    }

    async getPlayer(playerId: string): Promise<any> {
        if (!this.apiKey) return null;
        try {
            const response = await axios.get(`${BASE_URL}/players/${playerId}`, {
                headers: this.getHeaders(),
            });
            return response.data?.data || null;
        } catch (error) {
            logger.error(`Battlemetrics player fetch error: ${error}`);
            return null;
        }
    }

    async getServerPlayers(serverId: string): Promise<any[]> {
        if (!this.apiKey) return [];
        try {
            const response = await axios.get(`${BASE_URL}/servers/${serverId}/relationships/players`, {
                headers: this.getHeaders(),
            });
            return response.data?.data || [];
        } catch (error) {
            logger.error(`Battlemetrics server players error: ${error}`);
            return [];
        }
    }

    async getPlayerServerHistory(playerId: string): Promise<any[]> {
        if (!this.apiKey) return [];
        try {
            const response = await axios.get(`${BASE_URL}/players/${playerId}/servers`, {
                headers: this.getHeaders(),
            });
            return response.data?.data || [];
        } catch (error) {
            logger.error(`Battlemetrics player history error: ${error}`);
            return [];
        }
    }
}
