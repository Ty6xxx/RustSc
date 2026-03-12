interface DecayInfo {
    name: string;
    hp: number;
    decayTime: number; // seconds
}

export const DECAY_DATA: DecayInfo[] = [
    { name: 'Twig', hp: 10, decayTime: 3600 },
    { name: 'Wood', hp: 250, decayTime: 10800 },
    { name: 'Stone', hp: 500, decayTime: 18000 },
    { name: 'Sheet Metal', hp: 1000, decayTime: 28800 },
    { name: 'Armored', hp: 2000, decayTime: 43200 },
    { name: 'Wooden Door', hp: 200, decayTime: 10800 },
    { name: 'Sheet Metal Door', hp: 250, decayTime: 28800 },
    { name: 'Armored Door', hp: 800, decayTime: 43200 },
    { name: 'Garage Door', hp: 600, decayTime: 28800 },
    { name: 'High External Wood Wall', hp: 500, decayTime: 10800 },
    { name: 'High External Stone Wall', hp: 500, decayTime: 18000 },
    { name: 'Tool Cupboard', hp: 300, decayTime: 43200 },
    { name: 'Wood Storage Box', hp: 150, decayTime: 10800 },
    { name: 'Large Wood Box', hp: 200, decayTime: 10800 },
    { name: 'Furnace', hp: 500, decayTime: 28800 },
    { name: 'Large Furnace', hp: 600, decayTime: 28800 },
    { name: 'Sleeping Bag', hp: 200, decayTime: 28800 },
    { name: 'Workbench Level 1', hp: 500, decayTime: 28800 },
    { name: 'Workbench Level 2', hp: 750, decayTime: 28800 },
    { name: 'Workbench Level 3', hp: 1000, decayTime: 28800 },
    { name: 'Auto Turret', hp: 1000, decayTime: 28800 },
    { name: 'SAM Site', hp: 1000, decayTime: 28800 },
    { name: 'Shotgun Trap', hp: 300, decayTime: 28800 },
    { name: 'Flame Turret', hp: 300, decayTime: 28800 },
];

export function findDecayInfo(query: string): DecayInfo | undefined {
    const lower = query.toLowerCase();
    return DECAY_DATA.find(d => d.name.toLowerCase() === lower)
        || DECAY_DATA.find(d => d.name.toLowerCase().includes(lower));
}

export function calculateDecay(name: string, currentHp?: number): string {
    const info = findDecayInfo(name);
    if (!info) return `No decay information found for "${name}".`;

    const hp = currentHp ?? info.hp;
    const ratio = hp / info.hp;
    const timeLeft = info.decayTime * ratio;

    const hours = Math.floor(timeLeft / 3600);
    const minutes = Math.floor((timeLeft % 3600) / 60);

    return `**${info.name}**\nHP: ${hp}/${info.hp}\nDecay Time: ${hours}h ${minutes}m\nTotal Decay Time: ${Math.floor(info.decayTime / 3600)}h ${Math.floor((info.decayTime % 3600) / 60)}m`;
}
