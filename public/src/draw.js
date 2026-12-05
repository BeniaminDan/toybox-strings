import { offset } from "./harp.js";

const FRAME = 14;
const SEGMENTS = 28;
const RIPPLE_SECONDS = 0.9;

export function draw(ctx, { width, height, strings, ripples, colours, time, calm }) {
    const sky = ctx.createLinearGradient(0, 0, 0, height);
    sky.addColorStop(0, colours.top);
    sky.addColorStop(1, colours.bottom);
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, width, height);

    const amplitude = Math.min(26, width / strings.length / 2.4) * (calm ? 0.4 : 1);
    const length = height - FRAME * 2;
    for (const s of strings) {
        ctx.globalAlpha = 0.5 + 0.5 * s.energy;
        ctx.strokeStyle = colours.string;
        ctx.lineWidth = 1.4 + s.energy * 1.6;
        ctx.shadowColor = colours.glow;
        ctx.shadowBlur = s.energy * 18;
        ctx.beginPath();
        for (let k = 0; k <= SEGMENTS; k++) {
            const along = k / SEGMENTS;
            const x = s.x + offset(s, along, time, amplitude);
            const y = FRAME + along * length;
            if (k === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
        }
        ctx.stroke();
    }
    ctx.globalAlpha = 1;
    ctx.shadowBlur = 0;

    if (!calm) drawRipples(ctx, ripples, colours.glow, time);

    ctx.fillStyle = colours.frame;
    ctx.fillRect(0, 0, width, FRAME);
    ctx.fillRect(0, height - FRAME, width, FRAME);
}

export function keepFreshRipples(ripples, time) {
    return ripples.filter((r) => time - r.born < RIPPLE_SECONDS);
}

function drawRipples(ctx, ripples, colour, time) {
    ctx.strokeStyle = colour;
    for (const r of ripples) {
        const age = (time - r.born) / RIPPLE_SECONDS;

        const radius = 70 * r.strength;
        const light = ctx.createRadialGradient(r.x, r.y, 0, r.x, r.y, radius);
        light.addColorStop(0, colour);
        light.addColorStop(1, "transparent");
        ctx.globalAlpha = (1 - age) ** 2 * 0.35 * r.strength;
        ctx.fillStyle = light;
        ctx.fillRect(r.x - radius, r.y - radius, radius * 2, radius * 2);

        ctx.globalAlpha = (1 - age) * 0.7 * r.strength;
        ctx.lineWidth = 2 * (1 - age) + 0.5;
        ctx.beginPath();
        ctx.arc(r.x, r.y, 6 + age * 60 * r.strength, 0, Math.PI * 2);
        ctx.stroke();
    }
    ctx.globalAlpha = 1;
}
