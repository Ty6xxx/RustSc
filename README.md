# RustSC Bot

A Discord bot for the Rust+ Companion App. Monitor your Rust servers, control smart devices, track events, and communicate with your team — all from Discord.

## Features

- **Server Monitoring** — Real-time server info, player count, in-game time, wipe tracking
- **Smart Devices** — Control Smart Switches, Alarms, and Storage Monitors from Discord
- **Event Notifications** — Cargo Ship, Patrol Helicopter, Chinook 47, Oil Rig alerts
- **Team Management** — Online/offline status, player tracking, connection/death logs
- **Map** — View the server map with markers and monuments
- **In-Game Commands** — 30+ commands usable from Rust team chat
- **Vending Machine Search** — Find items in player shops across the map
- **Player Tracking** — Battlemetrics integration for tracking players
- **CCTV Codes** — Quick lookup for monument camera codes
- **Item Database** — Crafting costs, decay times, research costs, recycler output
- **Discord-Game Bridge** — Two-way chat between Discord and in-game team chat
- **Docker Support** — Easy deployment with Docker

## Quick Start

### Prerequisites
- Node.js 18+
- A Discord Bot (create one at [Discord Developer Portal](https://discord.com/developers/applications))
- Rust+ Companion App credentials

### Installation

```bash
# Clone the repository
git clone https://github.com/Ty6xxx/RustSc.git
cd RustSc

# Install dependencies
npm install

# Configure environment
cp .env.example .env
# Edit .env with your credentials

# Build and start
npm run build
npm start
```

### Docker

```bash
cp .env.example .env
# Edit .env with your credentials
docker-compose up -d
```

## Configuration

Create a `.env` file with:

```env
DISCORD_TOKEN=your_discord_bot_token
DISCORD_CLIENT_ID=your_discord_client_id
DISCORD_GUILD_ID=your_guild_id
BATTLEMETRICS_API_KEY=optional_battlemetrics_key
```

## Discord Slash Commands

| Command | Description |
|---------|-------------|
| `/help` | Show all available commands |
| `/server connect` | Connect to a Rust server |
| `/server info` | Show server information |
| `/switch` | Manage Smart Switches (add/remove/toggle/on/off) |
| `/alarm` | Manage Smart Alarms (add/remove/list) |
| `/storagemonitor` | Manage Storage Monitors |
| `/map` | View the server map |
| `/craft <item>` | Show crafting costs |
| `/decay <item>` | Show decay timers |
| `/research <item>` | Show research costs |
| `/recycle <item>` | Show recycler output |
| `/item <name>` | Look up item details |
| `/cctv <monument>` | Get CCTV camera codes |
| `/market search` | Search vending machines |
| `/players` | Player tracking (Battlemetrics) |
| `/leader <name>` | Transfer team leadership |
| `/upkeep` | Show TC upkeep status |
| `/uptime` | Show bot/server uptime |
| `/role` | Set bot access role |
| `/reset` | Reset Discord channels |

## In-Game Commands

Use these in Rust team chat (prefix: `!`):

| Command | Description |
|---------|-------------|
| `!help` | List all commands |
| `!pop` | Server population |
| `!time` | In-game time |
| `!wipe` | Time since wipe |
| `!team` | List team members |
| `!online` / `!offline` | Online/offline players |
| `!afk` | AFK players |
| `!alive [name]` | Longest alive player |
| `!prox [name]` | Closest teammates |
| `!connections` | Recent connections |
| `!deaths` | Recent deaths |
| `!events` | Recent game events |
| `!cargo` / `!heli` / `!chinook` | Event info |
| `!small` / `!large` | Oil Rig info |
| `!craft <item> [qty]` | Crafting costs |
| `!decay <item> [hp]` | Decay times |
| `!recycle <item> [qty]` | Recycler output |
| `!research <item>` | Research costs |
| `!leader <name>` | Transfer leadership |
| `!upkeep` | TC upkeep info |
| `!steamid <name>` | Get Steam ID |
| `!mute` / `!unmute` | Mute/unmute bot |

## Project Structure

```
src/
├── index.ts                 # Entry point
├── types/                   # TypeScript type definitions
├── structures/              # Core bot class
├── managers/                # Feature managers
│   ├── RustPlusManager.ts   # Rust+ connection handling
│   ├── DeviceManager.ts     # Smart device control
│   ├── EventTracker.ts      # Game event tracking
│   ├── TeamManager.ts       # Team/player management
│   └── ChannelManager.ts    # Discord channel setup
├── commands/                # Discord slash commands
├── handlers/                # In-game command handler
├── events/                  # Discord event listeners
├── services/                # External API services
├── data/                    # Static game data
└── utils/                   # Utility functions
```

## License

MIT
