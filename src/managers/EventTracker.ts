import { GameEvent, GameEventType, EventNotificationSettings } from '../types';
import { createEventEmbed } from '../utils/embed';
import { formatTimestamp, timeSince } from '../utils/time';
import logger from '../utils/logger';

const EVENT_DISPLAY_NAMES: Record<GameEventType, string> = {
    cargoShip: 'Cargo Ship',
    patrolHelicopter: 'Patrol Helicopter',
    chinook47: 'Chinook 47',
    oilRigSmall: 'Small Oil Rig',
    oilRigLarge: 'Large Oil Rig',
    crateDropped: 'Locked Crate',
    explosionMarker: 'Explosion',
};

export class EventTracker {
    private bot: any;
    private events: Map<string, GameEvent[]>; // serverId -> events

    constructor(bot: any) {
        this.bot = bot;
        this.events = new Map();
    }

    trackEvent(serverId: string, event: GameEvent): void {
        if (!this.events.has(serverId)) {
            this.events.set(serverId, []);
        }

        const serverEvents = this.events.get(serverId)!;
        serverEvents.push(event);

        // Keep only last 100 events per server
        if (serverEvents.length > 100) {
            serverEvents.splice(0, serverEvents.length - 100);
        }

        this.notifyEvent(serverId, event);
        logger.info(`Event tracked: ${event.type} on server ${serverId}`);
    }

    private notifyEvent(serverId: string, event: GameEvent): void {
        const settings = this.bot.settings.eventNotifications as EventNotificationSettings;
        const key = event.type as keyof EventNotificationSettings;

        if (settings[key] === false) return;

        const server = this.bot.getServer(serverId);
        if (!server?.channels?.events) return;

        const displayName = EVENT_DISPLAY_NAMES[event.type] || event.type;
        const data = event.data as { x?: number; y?: number };
        const location = data.x && data.y
            ? `Grid position: ${Math.floor(data.x)}, ${Math.floor(data.y)}`
            : undefined;

        const embed = createEventEmbed(
            displayName,
            `${displayName} has been detected!`,
            location
        );

        this.bot.sendToChannel(server.channels.events, { embeds: [embed] });
    }

    getRecentEvents(serverId: string, count: number = 10, type?: GameEventType): GameEvent[] {
        const serverEvents = this.events.get(serverId) || [];
        let filtered = type
            ? serverEvents.filter(e => e.type === type)
            : serverEvents;

        return filtered.slice(-count).reverse();
    }

    getEventSummary(serverId: string): string {
        const events = this.getRecentEvents(serverId, 20);
        if (events.length === 0) return 'No recent events.';

        return events.map(e => {
            const name = EVENT_DISPLAY_NAMES[e.type] || e.type;
            return `${name} - ${timeSince(e.timestamp)} ago`;
        }).join('\n');
    }

    getLastEventOfType(serverId: string, type: GameEventType): GameEvent | null {
        const serverEvents = this.events.get(serverId) || [];
        for (let i = serverEvents.length - 1; i >= 0; i--) {
            if (serverEvents[i].type === type) return serverEvents[i];
        }
        return null;
    }

    clearEvents(serverId: string): void {
        this.events.delete(serverId);
    }
}
