import { CCTVCode } from '../types';

export const CCTV_CODES: CCTVCode[] = [
    {
        monument: 'Launch Site',
        codes: ['OILRIG1L1', 'OILRIG1L2', 'OILRIG1L3', 'OILRIG1L4', 'OILRIG1DOCK', 'OILRIG1HELI'],
    },
    {
        monument: 'Large Oil Rig',
        codes: ['OILRIG2L1', 'OILRIG2L2', 'OILRIG2L3', 'OILRIG2L4', 'OILRIG2L5', 'OILRIG2L6', 'OILRIG2DOCK', 'OILRIG2HELI'],
    },
    {
        monument: 'Small Oil Rig',
        codes: ['OILRIG1L1', 'OILRIG1L2', 'OILRIG1L3', 'OILRIG1L4', 'OILRIG1DOCK', 'OILRIG1HELI'],
    },
    {
        monument: 'Dome',
        codes: ['DOME1', 'DOMETOP'],
    },
    {
        monument: 'Airfield',
        codes: ['AIRFIELDHELIPAD'],
    },
    {
        monument: 'Outpost',
        codes: ['COMPOUND1', 'COMPOUND2', 'COMPOUND3'],
    },
    {
        monument: 'Bandit Camp',
        codes: ['BANDIT1', 'BANDIT2'],
    },
];

export function findCCTVCodes(monumentQuery: string): CCTVCode | undefined {
    const lower = monumentQuery.toLowerCase();
    return CCTV_CODES.find(c => c.monument.toLowerCase().includes(lower));
}
