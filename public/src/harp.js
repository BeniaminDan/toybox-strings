const SPACING = 56; // px
const MIN_STRINGS = 8;
const MAX_STRINGS = 16;
const FADE = 2.4;

export function stringCount(width) {
    return Math.max(MIN_STRINGS, Math.min(MAX_STRINGS, Math.round(width / SPACING)));
}

export function createStrings(count, width) {
    return Array.from({ length: count }, (_, i) => ({ index: i, x: (width * (i + 0.5)) / count, energy: 0, lastPluck: -Infinity }));
}

export function crossed(strings, fromX, toX) {
    const hit = strings.filter((s) => (fromX - s.x) * (toX - s.x) < 0 || (toX === s.x && fromX !== s.x));
    return toX >= fromX ? hit : hit.reverse();
}

// Ignores a second pluck within 50ms, so a shaky finger doesn't stutter.
export function pluck(string, strength, now) {
    if (now - string.lastPluck < 0.05) return false;
    string.energy = Math.min(1, string.energy + strength);
    string.lastPluck = now;
    return true;
}

export function settle(strings, seconds) {
    const keep = Math.exp(-seconds * FADE);
    for (const s of strings) s.energy *= keep;
}

export function offset(string, along, time, amplitude) {
    return string.energy * amplitude * Math.sin(Math.PI * along) * Math.sin(time * 40 + string.index * 1.7);
}
