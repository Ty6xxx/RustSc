import { TeamMember, TrackedPlayer } from '../types';
import { createTeamEmbed, createEmbed } from '../utils/embed';
import { formatDuration, timeSince } from '../utils/time';
import logger from '../utils/logger';

export class TeamManager {
    private bot: any;
    private teams: Map<string, TeamMember[]>; // serverId -> members
    private trackedPlayers: Map<string, TrackedPlayer[]>; // serverId -> tracked players
    private connectionLog: Map<string, Array<{ name: string; action: string; timestamp: number }>>;
    private deathLog: Map<string, Array<{ name: string; timestamp: number }>>;

    constructor(bot: any) {
        this.bot = bot;
        this.teams = new Map();
        this.trackedPlayers = new Map();
        this.connectionLog = new Map();
        this.deathLog = new Map();
    }

    updateTeam(serverId: string, members: TeamMember[]): void {
        const previous = this.teams.get(serverId) || [];

        // Detect status changes
        for (const member of members) {
            const prev = previous.find(m => m.steamId === member.steamId);
            if (prev) {
                if (!prev.isOnline && member.isOnline) {
                    this.logConnection(serverId, member.name, 'connected');
                    this.notifyConnection(serverId, member.name, true);
                } else if (prev.isOnline && !member.isOnline) {
                    this.logConnection(serverId, member.name, 'disconnected');
                    this.notifyConnection(serverId, member.name, false);
                }

                if (prev.isAlive && !member.isAlive) {
                    this.logDeath(serverId, member.name);
                    this.notifyDeath(serverId, member.name);
                }
            }
        }

        this.teams.set(serverId, members);
    }

    getTeam(serverId: string): TeamMember[] {
        return this.teams.get(serverId) || [];
    }

    getOnlineMembers(serverId: string): TeamMember[] {
        return this.getTeam(serverId).filter(m => m.isOnline);
    }

    getOfflineMembers(serverId: string): TeamMember[] {
        return this.getTeam(serverId).filter(m => !m.isOnline);
    }

    getAfkMembers(serverId: string): TeamMember[] {
        // Consider AFK if online but hasn't moved (simplified: use spawn time heuristic)
        return this.getOnlineMembers(serverId).filter(m => {
            return m.isOnline && m.isAlive;
        });
    }

    getMemberByName(serverId: string, name: string): TeamMember | undefined {
        const lowerName = name.toLowerCase();
        return this.getTeam(serverId).find(
            m => m.name.toLowerCase().includes(lowerName)
        );
    }

    getLongestAlive(serverId: string): TeamMember | null {
        const alive = this.getTeam(serverId).filter(m => m.isAlive && m.isOnline);
        if (alive.length === 0) return null;
        return alive.reduce((longest, member) =>
            member.spawnTime < longest.spawnTime ? member : longest
        );
    }

    getDistance(member1: TeamMember, member2: TeamMember): number {
        const dx = member1.x - member2.x;
        const dy = member1.y - member2.y;
        return Math.sqrt(dx * dx + dy * dy);
    }

    getClosestMembers(serverId: string, steamId: string, count: number = 3): Array<{ member: TeamMember; distance: number }> {
        const team = this.getOnlineMembers(serverId);
        const target = team.find(m => m.steamId === steamId);
        if (!target) return [];

        return team
            .filter(m => m.steamId !== steamId)
            .map(m => ({ member: m, distance: this.getDistance(target, m) }))
            .sort((a, b) => a.distance - b.distance)
            .slice(0, count);
    }

    // ─── Logging ───

    private logConnection(serverId: string, name: string, action: string): void {
        if (!this.connectionLog.has(serverId)) {
            this.connectionLog.set(serverId, []);
        }
        const log = this.connectionLog.get(serverId)!;
        log.push({ name, action, timestamp: Date.now() });
        if (log.length > 200) log.splice(0, log.length - 200);
    }

    private logDeath(serverId: string, name: string): void {
        if (!this.deathLog.has(serverId)) {
            this.deathLog.set(serverId, []);
        }
        const log = this.deathLog.get(serverId)!;
        log.push({ name, timestamp: Date.now() });
        if (log.length > 200) log.splice(0, log.length - 200);
    }

    getRecentConnections(serverId: string, count: number = 10, name?: string): Array<{ name: string; action: string; timestamp: number }> {
        let log = this.connectionLog.get(serverId) || [];
        if (name) {
            const lower = name.toLowerCase();
            log = log.filter(e => e.name.toLowerCase().includes(lower));
        }
        return log.slice(-count).reverse();
    }

    getRecentDeaths(serverId: string, count: number = 10, name?: string): Array<{ name: string; timestamp: number }> {
        let log = this.deathLog.get(serverId) || [];
        if (name) {
            const lower = name.toLowerCase();
            log = log.filter(e => e.name.toLowerCase().includes(lower));
        }
        return log.slice(-count).reverse();
    }

    // ─── Notifications ───

    private notifyConnection(serverId: string, name: string, connected: boolean): void {
        const server = this.bot.getServer(serverId);
        if (!server?.channels?.activity) return;

        const embed = createEmbed(
            connected ? 'Player Connected' : 'Player Disconnected',
            `**${name}** has ${connected ? 'connected to' : 'disconnected from'} the server.`,
            connected ? 'success' : 'warning'
        );

        this.bot.sendToChannel(server.channels.activity, { embeds: [embed] });
    }

    private notifyDeath(serverId: string, name: string): void {
        const server = this.bot.getServer(serverId);
        if (!server?.channels?.activity) return;

        const embed = createEmbed(
            'Player Death',
            `**${name}** has died.`,
            'error'
        );

        this.bot.sendToChannel(server.channels.activity, { embeds: [embed] });
    }

    // ─── Player Tracking (Battlemetrics) ───

    addTrackedPlayer(serverId: string, player: TrackedPlayer): void {
        if (!this.trackedPlayers.has(serverId)) {
            this.trackedPlayers.set(serverId, []);
        }
        const list = this.trackedPlayers.get(serverId)!;
        const existing = list.findIndex(p => p.steamId === player.steamId);
        if (existing >= 0) {
            list[existing] = player;
        } else {
            list.push(player);
        }
    }

    removeTrackedPlayer(serverId: string, steamId: string): boolean {
        const list = this.trackedPlayers.get(serverId);
        if (!list) return false;
        const index = list.findIndex(p => p.steamId === steamId);
        if (index >= 0) {
            list.splice(index, 1);
            return true;
        }
        return false;
    }

    getTrackedPlayers(serverId: string): TrackedPlayer[] {
        return this.trackedPlayers.get(serverId) || [];
    }
}
