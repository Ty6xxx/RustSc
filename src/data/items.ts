import { RustItem } from '../types';

/**
 * Partial item database for common Rust items.
 * In production, this would be loaded from an external data source.
 */
export const RUST_ITEMS: RustItem[] = [
    {
        id: -2069578888, shortName: 'wood', name: 'Wood', description: 'A pile of wood.',
        category: 'Resources', maxStack: 1000,
        recycleOutput: [],
    },
    {
        id: -151838493, shortName: 'stones', name: 'Stones', description: 'A pile of stones.',
        category: 'Resources', maxStack: 1000,
    },
    {
        id: 69511070, shortName: 'metal.fragments', name: 'Metal Fragments', description: 'Metal fragments.',
        category: 'Resources', maxStack: 1000,
    },
    {
        id: -932201673, shortName: 'metal.refined', name: 'High Quality Metal', description: 'High quality metal.',
        category: 'Resources', maxStack: 100,
    },
    {
        id: -1581843485, shortName: 'sulfur', name: 'Sulfur', description: 'Sulfur.',
        category: 'Resources', maxStack: 1000,
    },
    {
        id: 317398316, shortName: 'gunpowder', name: 'Gun Powder', description: 'A powdery substance.',
        category: 'Resources', maxStack: 1000,
        craftCost: [
            { itemId: -1581843485, name: 'Sulfur', quantity: 20 },
            { itemId: -1938052175, name: 'Charcoal', quantity: 30 },
        ],
        craftTime: 2,
    },
    {
        id: 1079279582, shortName: 'explosives', name: 'Explosives', description: 'A dangerous substance.',
        category: 'Resources', maxStack: 100,
        craftCost: [
            { itemId: 317398316, name: 'Gun Powder', quantity: 50 },
            { itemId: -1321651331, name: 'Low Grade Fuel', quantity: 3 },
            { itemId: 69511070, name: 'Metal Fragments', quantity: 10 },
            { itemId: -1581843485, name: 'Sulfur', quantity: 10 },
        ],
        craftTime: 5,
        researchCost: 500,
    },
    {
        id: 1248356124, shortName: 'rifle.ak', name: 'Assault Rifle', description: 'An automatic rifle.',
        category: 'Weapon', maxStack: 1,
        craftCost: [
            { itemId: -932201673, name: 'High Quality Metal', quantity: 50 },
            { itemId: -2069578888, name: 'Wood', quantity: 200 },
            { itemId: 1070894649, name: 'Metal Spring', quantity: 4 },
            { itemId: -1693832478, name: 'Semi Automatic Body', quantity: 1 },
        ],
        craftTime: 60, researchCost: 750,
    },
    {
        id: -904863145, shortName: 'rifle.bolt', name: 'Bolt Action Rifle', description: 'A bolt action rifle.',
        category: 'Weapon', maxStack: 1,
        craftCost: [
            { itemId: -932201673, name: 'High Quality Metal', quantity: 30 },
            { itemId: 69511070, name: 'Metal Fragments', quantity: 1000 },
            { itemId: -1693832478, name: 'Rifle Body', quantity: 1 },
            { itemId: 1070894649, name: 'Metal Spring', quantity: 2 },
            { itemId: -2022172587, name: 'Metal Pipe', quantity: 1 },
        ],
        craftTime: 60, researchCost: 750,
    },
    {
        id: -1812555177, shortName: 'rifle.lr300', name: 'LR-300 Assault Rifle', description: 'An LR-300.',
        category: 'Weapon', maxStack: 1, researchCost: 750,
    },
    {
        id: 1545779598, shortName: 'rifle.semiauto', name: 'Semi-Automatic Rifle', description: 'A semi-automatic rifle.',
        category: 'Weapon', maxStack: 1,
        craftCost: [
            { itemId: -932201673, name: 'High Quality Metal', quantity: 2 },
            { itemId: 69511070, name: 'Metal Fragments', quantity: 450 },
            { itemId: -1693832478, name: 'Semi Automatic Body', quantity: 1 },
            { itemId: 1070894649, name: 'Metal Spring', quantity: 1 },
        ],
        craftTime: 30, researchCost: 250,
    },
    {
        id: -778367295, shortName: 'smg.thompson', name: 'Thompson', description: 'A Thompson SMG.',
        category: 'Weapon', maxStack: 1,
        craftCost: [
            { itemId: -932201673, name: 'High Quality Metal', quantity: 5 },
            { itemId: 69511070, name: 'Metal Fragments', quantity: 325 },
            { itemId: -1693832478, name: 'SMG Body', quantity: 1 },
            { itemId: 1070894649, name: 'Metal Spring', quantity: 1 },
        ],
        craftTime: 30, researchCost: 250,
    },
    {
        id: -75944661, shortName: 'explosive.timed', name: 'Timed Explosive Charge', description: 'C4.',
        category: 'Weapon', maxStack: 10,
        craftCost: [
            { itemId: 1079279582, name: 'Explosives', quantity: 20 },
            { itemId: -1938052175, name: 'Cloth', quantity: 5 },
            { itemId: -44876289, name: 'Tech Trash', quantity: 2 },
        ],
        craftTime: 30, researchCost: 500,
    },
    {
        id: 1578894260, shortName: 'ammo.rocket.basic', name: 'Rocket', description: 'A rocket.',
        category: 'Ammo', maxStack: 3,
        craftCost: [
            { itemId: 1079279582, name: 'Explosives', quantity: 10 },
            { itemId: -2022172587, name: 'Metal Pipe', quantity: 2 },
            { itemId: 317398316, name: 'Gun Powder', quantity: 150 },
        ],
        craftTime: 10, researchCost: 500,
    },
    {
        id: -17123659, shortName: 'ammo.rifle', name: '5.56 Rifle Ammo', description: 'Rifle ammunition.',
        category: 'Ammo', maxStack: 128,
        craftCost: [
            { itemId: 69511070, name: 'Metal Fragments', quantity: 10 },
            { itemId: 317398316, name: 'Gun Powder', quantity: 5 },
        ],
        craftTime: 3, researchCost: 75,
    },
];

export function findItem(query: string): RustItem | undefined {
    const lower = query.toLowerCase();
    return RUST_ITEMS.find(
        i => i.name.toLowerCase() === lower
            || i.shortName.toLowerCase() === lower
            || i.id.toString() === query
    ) || RUST_ITEMS.find(
        i => i.name.toLowerCase().includes(lower)
            || i.shortName.toLowerCase().includes(lower)
    );
}

export function searchItems(query: string): RustItem[] {
    const lower = query.toLowerCase();
    return RUST_ITEMS.filter(
        i => i.name.toLowerCase().includes(lower)
            || i.shortName.toLowerCase().includes(lower)
    );
}
