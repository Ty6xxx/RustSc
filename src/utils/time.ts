/**
 * Format seconds into a human-readable duration string.
 */
export function formatDuration(seconds: number): string {
    const days = Math.floor(seconds / 86400);
    const hours = Math.floor((seconds % 86400) / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = Math.floor(seconds % 60);

    const parts: string[] = [];
    if (days > 0) parts.push(`${days}d`);
    if (hours > 0) parts.push(`${hours}h`);
    if (minutes > 0) parts.push(`${minutes}m`);
    if (secs > 0 || parts.length === 0) parts.push(`${secs}s`);

    return parts.join(' ');
}

/**
 * Format a timestamp to a readable date/time string.
 */
export function formatTimestamp(timestamp: number): string {
    return new Date(timestamp).toLocaleString('en-US', {
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
    });
}

/**
 * Get time elapsed since a timestamp.
 */
export function timeSince(timestamp: number): string {
    const seconds = Math.floor((Date.now() - timestamp) / 1000);
    return formatDuration(seconds);
}

/**
 * Convert in-game Rust time (0-24) to a readable format.
 */
export function formatRustTime(gameTime: number): string {
    const hours = Math.floor(gameTime);
    const minutes = Math.floor((gameTime - hours) * 60);
    return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}`;
}

/**
 * Check if it's daytime in Rust (between 7:30 and 19:30).
 */
export function isRustDaytime(gameTime: number): boolean {
    return gameTime >= 7.5 && gameTime <= 19.5;
}

/**
 * Calculate Rust decay time for a building tier.
 */
export function calculateDecayTime(
    tier: 'twig' | 'wood' | 'stone' | 'metal' | 'armored',
    currentHp: number,
    maxHp: number
): number {
    const decayDurations: Record<string, number> = {
        twig: 3600,       // 1 hour
        wood: 10800,      // 3 hours
        stone: 18000,     // 5 hours
        metal: 28800,     // 8 hours
        armored: 43200,   // 12 hours
    };

    const totalDecay = decayDurations[tier] || 18000;
    return totalDecay * (currentHp / maxHp);
}
