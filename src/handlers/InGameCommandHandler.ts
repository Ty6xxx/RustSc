import { RustScBot } from '../structures/RustScBot';
import { ServerInstance } from '../types';
import { findItem } from '../data/items';
import { calculateDecay } from '../data/decay';
import { findCCTVCodes } from '../data/cctv';
import { formatRustTime, formatDuration, timeSince } from '../utils/time';
import logger from '../utils/logger';

type InGameCommandFn = (args: string[], serverId: string, bot: RustScBot) => Promise<string>;

const commands: Record<string, InGameCommandFn> = {
    async help(_args, _serverId, bot) {
        const prefix = bot.settings.prefix;
        return [
            'Commands:',
            `${prefix}afk - AFK players`,
            `${prefix}alive - Longest alive player`,
            `${prefix}cargo - Cargo Ship info`,
            `${prefix}chinook - Chinook 47 info`,
            `${prefix}connections - Recent connections`,
            `${prefix}craft <item> <qty> - Craft cost`,
            `${prefix}deaths - Recent deaths`,
            `${prefix}decay <item> - Decay time`,
            `${prefix}events - Recent events`,
            `${prefix}heli - Patrol Heli info`,
            `${prefix}large - Large Oil Rig info`,
            `${prefix}leader <name> - Transfer leader`,
            `${prefix}mute/unmute - Mute/unmute bot`,
            `${prefix}offline - Offline players`,
            `${prefix}online - Online players`,
            `${prefix}pop - Server population`,
            `${prefix}prox - Closest teammates`,
            `${prefix}recycle <item> - Recycle output`,
            `${prefix}research <item> - Research cost`,
            `${prefix}small - Small Oil Rig info`,
            `${prefix}team - Team members`,
            `${prefix}time - In-game time`,
            `${prefix}upkeep - TC upkeep`,
            `${prefix}uptime - Bot uptime`,
            `${prefix}wipe - Time since wipe`,
        ].join('\n');
    },

    async pop(_args, serverId, bot) {
        const info = await bot.rustplus.getServerInfo(serverId);
        if (!info) return 'Failed to get server info.';
        return `Players: ${info.players}/${info.maxPlayers} (${info.queuedPlayers || 0} queued)`;
    },

    async time(_args, serverId, bot) {
        const time = await bot.rustplus.getServerTime(serverId);
        if (!time) return 'Failed to get time.';
        return `In-game time: ${formatRustTime(time.time)}`;
    },

    async wipe(_args, serverId, bot) {
        const info = await bot.rustplus.getServerInfo(serverId);
        if (!info?.wipeTime) return 'Wipe time unknown.';
        return `Time since wipe: ${timeSince(info.wipeTime * 1000)}`;
    },

    async team(_args, serverId, bot) {
        const members = bot.teams.getTeam(serverId);
        if (members.length === 0) return 'No team members found.';
        return members.map(m =>
            `${m.isOnline ? '[ON]' : '[OFF]'} ${m.name}`
        ).join('\n');
    },

    async online(_args, serverId, bot) {
        const online = bot.teams.getOnlineMembers(serverId);
        if (online.length === 0) return 'No teammates online.';
        return `Online (${online.length}): ${online.map(m => m.name).join(', ')}`;
    },

    async offline(_args, serverId, bot) {
        const offline = bot.teams.getOfflineMembers(serverId);
        if (offline.length === 0) return 'All teammates are online!';
        return `Offline (${offline.length}): ${offline.map(m => m.name).join(', ')}`;
    },

    async afk(_args, serverId, bot) {
        const afk = bot.teams.getAfkMembers(serverId);
        if (afk.length === 0) return 'No AFK players detected.';
        return `Possibly AFK: ${afk.map(m => m.name).join(', ')}`;
    },

    async alive(args, serverId, bot) {
        if (args.length > 0) {
            const member = bot.teams.getMemberByName(serverId, args.join(' '));
            if (!member) return 'Player not found.';
            if (!member.isAlive) return `${member.name} is dead.`;
            return `${member.name} alive for: ${timeSince(member.spawnTime * 1000)}`;
        }
        const longest = bot.teams.getLongestAlive(serverId);
        if (!longest) return 'No alive teammates found.';
        return `${longest.name} has been alive the longest: ${timeSince(longest.spawnTime * 1000)}`;
    },

    async prox(args, serverId, bot) {
        // Get proximity of closest teammates
        const team = bot.teams.getOnlineMembers(serverId);
        if (team.length < 2) return 'Not enough online teammates for proximity check.';

        const targetName = args.length > 0 ? args.join(' ') : undefined;
        let targetMember = targetName
            ? bot.teams.getMemberByName(serverId, targetName)
            : team[0]; // Default to first online member

        if (!targetMember) return 'Player not found.';

        const closest = bot.teams.getClosestMembers(serverId, targetMember.steamId, 3);
        if (closest.length === 0) return 'No nearby teammates.';

        return closest.map(c =>
            `${c.member.name}: ${Math.floor(c.distance)}m`
        ).join('\n');
    },

    async connections(args, serverId, bot) {
        const name = args.length > 0 ? args.join(' ') : undefined;
        const recent = bot.teams.getRecentConnections(serverId, 10, name);
        if (recent.length === 0) return 'No recent connections.';
        return recent.map(c =>
            `${c.name} ${c.action} - ${timeSince(c.timestamp)} ago`
        ).join('\n');
    },

    async deaths(args, serverId, bot) {
        const name = args.length > 0 ? args.join(' ') : undefined;
        const recent = bot.teams.getRecentDeaths(serverId, 10, name);
        if (recent.length === 0) return 'No recent deaths.';
        return recent.map(d =>
            `${d.name} died - ${timeSince(d.timestamp)} ago`
        ).join('\n');
    },

    async events(args, serverId, bot) {
        const type = args[0] as any;
        const summary = bot.events.getEventSummary(serverId);
        return summary;
    },

    async cargo(_args, serverId, bot) {
        const last = bot.events.getLastEventOfType(serverId, 'cargoShip');
        if (!last) return 'No Cargo Ship detected recently.';
        return `Cargo Ship last seen: ${timeSince(last.timestamp)} ago`;
    },

    async heli(_args, serverId, bot) {
        const last = bot.events.getLastEventOfType(serverId, 'patrolHelicopter');
        if (!last) return 'No Patrol Helicopter detected recently.';
        return `Patrol Heli last seen: ${timeSince(last.timestamp)} ago`;
    },

    async chinook(_args, serverId, bot) {
        const last = bot.events.getLastEventOfType(serverId, 'chinook47');
        if (!last) return 'No Chinook 47 detected recently.';
        return `Chinook 47 last seen: ${timeSince(last.timestamp)} ago`;
    },

    async small(_args, serverId, bot) {
        const last = bot.events.getLastEventOfType(serverId, 'oilRigSmall');
        if (!last) return 'No Small Oil Rig activity detected recently.';
        return `Small Oil Rig triggered: ${timeSince(last.timestamp)} ago`;
    },

    async large(_args, serverId, bot) {
        const last = bot.events.getLastEventOfType(serverId, 'oilRigLarge');
        if (!last) return 'No Large Oil Rig activity detected recently.';
        return `Large Oil Rig triggered: ${timeSince(last.timestamp)} ago`;
    },

    async craft(args, serverId, bot) {
        if (args.length === 0) return 'Usage: !craft <item-name> [quantity]';
        const qtyArg = parseInt(args[args.length - 1]);
        const hasQty = !isNaN(qtyArg);
        const itemName = hasQty ? args.slice(0, -1).join(' ') : args.join(' ');
        const quantity = hasQty ? qtyArg : 1;

        const item = findItem(itemName);
        if (!item) return `Item "${itemName}" not found.`;
        if (!item.craftCost?.length) return `${item.name} has no crafting recipe.`;

        const costs = item.craftCost.map(c => `${c.name}: ${c.quantity * quantity}`).join(', ');
        return `Craft ${item.name} x${quantity}: ${costs}`;
    },

    async decay(args, _serverId, _bot) {
        if (args.length === 0) return 'Usage: !decay <item-name> [hp]';
        const hpArg = parseInt(args[args.length - 1]);
        const hasHp = !isNaN(hpArg) && args.length > 1;
        const itemName = hasHp ? args.slice(0, -1).join(' ') : args.join(' ');
        const hp = hasHp ? hpArg : undefined;

        return calculateDecay(itemName, hp).replace(/\*\*/g, '');
    },

    async recycle(args, _serverId, _bot) {
        if (args.length === 0) return 'Usage: !recycle <item-name> [quantity]';
        const qtyArg = parseInt(args[args.length - 1]);
        const hasQty = !isNaN(qtyArg);
        const itemName = hasQty ? args.slice(0, -1).join(' ') : args.join(' ');
        const quantity = hasQty ? qtyArg : 1;

        const item = findItem(itemName);
        if (!item) return `Item "${itemName}" not found.`;

        if (item.craftCost?.length) {
            const output = item.craftCost.map(c =>
                `${c.name}: ${Math.floor(c.quantity * 0.5 * quantity)}`
            ).join(', ');
            return `Recycle ${item.name} x${quantity}: ${output}`;
        }

        return `No recycling data for ${item.name}.`;
    },

    async research(args, _serverId, _bot) {
        if (args.length === 0) return 'Usage: !research <item-name>';
        const item = findItem(args.join(' '));
        if (!item) return `Item "${args.join(' ')}" not found.`;
        if (!item.researchCost) return `${item.name} has no research cost.`;
        return `Research ${item.name}: ${item.researchCost} scrap`;
    },

    async leader(args, serverId, bot) {
        if (args.length === 0) return 'Usage: !leader <teammate-name>';
        const member = bot.teams.getMemberByName(serverId, args.join(' '));
        if (!member) return 'Team member not found.';
        const success = await bot.rustplus.promoteToLeader(serverId, member.steamId);
        return success ? `${member.name} is now the team leader.` : 'Failed to transfer leadership.';
    },

    async upkeep(_args, serverId, bot) {
        const info = await bot.devices.getUpkeepInfo(serverId);
        return info.replace(/\*\*/g, '');
    },

    async uptime(_args, _serverId, bot) {
        const seconds = Math.floor((Date.now() - bot.startTime) / 1000);
        return `Bot uptime: ${formatDuration(seconds)}`;
    },

    async mute(_args, _serverId, bot) {
        bot.settings.muteInGameChat = true;
        return 'Bot muted in team chat.';
    },

    async unmute(_args, _serverId, bot) {
        bot.settings.muteInGameChat = false;
        return 'Bot unmuted in team chat.';
    },

    async steamid(args, serverId, bot) {
        if (args.length === 0) return 'Usage: !steamid <teammate-name>';
        const member = bot.teams.getMemberByName(serverId, args.join(' '));
        if (!member) return 'Team member not found.';
        return `${member.name}: ${member.steamId}`;
    },
};

// Aliases
commands.connection = commands.connections;
commands.death = commands.deaths;

export class InGameCommandHandler {
    private bot: RustScBot;

    constructor(bot: RustScBot) {
        this.bot = bot;
    }

    async handleCommand(serverId: string, commandName: string, args: string[]): Promise<void> {
        const handler = commands[commandName];
        if (!handler) return;

        try {
            const response = await handler(args, serverId, this.bot);
            if (response) {
                // Split long messages for Rust team chat (max ~128 chars per message)
                const lines = response.split('\n');
                for (const line of lines) {
                    if (line.trim()) {
                        await this.bot.rustplus.sendTeamMessage(serverId, line.substring(0, 128));
                    }
                }
            }
        } catch (error) {
            logger.error(`In-game command error (${commandName}): ${error}`);
        }
    }
}
