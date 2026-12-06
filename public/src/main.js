import { createToybar } from "../vendor/toybar/index.js";
import { draw, keepFreshRipples } from "./draw.js";
import { createStrings, crossed, pluck, settle, stringCount } from "./harp.js";
import { MOODS, notes } from "./moods.js";
import { createSound } from "./sound.js";

const KEYS = ["a", "s", "d", "f", "g", "h", "j", "k", "l", ";", "'"];
const TAP_DISTANCE = 14; // px
const DEMO_EVERY = 0.7;

const canvas = document.getElementById("harp");
const ctx = canvas.getContext("2d");
const welcome = document.getElementById("welcome");
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
const sound = createSound();

let width = 0;
let height = 0;
let strings = [];
let tones = [];
let mood = "bright";
let ripples = [];
let time = 0;
let nextDemo = 0;
const pointers = new Map();

function fit() {
    const scale = Math.min(devicePixelRatio || 1, 2);
    width = innerWidth;
    height = innerHeight;
    canvas.width = Math.round(width * scale);
    canvas.height = Math.round(height * scale);
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
    strings = createStrings(stringCount(width), width);
    tones = notes(mood, strings.length);
}

function play(string, strength, y) {
    if (!pluck(string, strength, time)) return;
    sound.play(tones[string.index], strength);
    ripples.push({ x: string.x, y, strength, born: time });
}

function point(event) {
    const box = canvas.getBoundingClientRect();
    return { x: event.clientX - box.left, y: event.clientY - box.top };
}

canvas.addEventListener("pointerdown", (event) => {
    const here = point(event);
    pointers.set(event.pointerId, here);
    const nearest = strings.reduce((a, b) => (Math.abs(b.x - here.x) < Math.abs(a.x - here.x) ? b : a));
    if (Math.abs(nearest.x - here.x) <= TAP_DISTANCE) play(nearest, 0.7, here.y);
});

canvas.addEventListener("pointermove", (event) => {
    const here = point(event);
    const last = pointers.get(event.pointerId);
    // A mouse plays just by moving over the strings; a finger plays while it touches.
    if (last && (event.pointerType === "mouse" || event.buttons)) {
        const strength = Math.min(1, 0.35 + Math.abs(here.x - last.x) / 80);
        for (const s of crossed(strings, last.x, here.x)) {
            const share = (s.x - last.x) / (here.x - last.x);
            play(s, strength, last.y + (here.y - last.y) * share);
        }
    }
    pointers.set(event.pointerId, here);
});

for (const type of ["pointerup", "pointercancel", "pointerleave"]) {
    canvas.addEventListener(type, (event) => {
        if (event.pointerType !== "mouse" || type === "pointerleave") pointers.delete(event.pointerId);
    });
}

addEventListener("keydown", (event) => {
    if (event.repeat || event.metaKey || event.ctrlKey || event.altKey) return;
    const index = KEYS.indexOf(event.key.toLowerCase());
    if (index >= 0 && strings[index]) {
        begin();
        play(strings[index], 0.8, height / 2);
    }
});

function begin() {
    if (!welcome.hidden) {
        welcome.hidden = true;
        sound.start().catch(() => {});
    }
}
welcome.addEventListener("click", begin);

// No full screen button: its F key would steal the F string.
const bar = createToybar(document.body, {
    name: "Strings",
    help: ["Move across the strings to play, or slide a finger.", "Tap a string to pluck just that one.", "A to L play the strings from left to right."],
    url: "https://strings.beniamindan.com/",
    backdrop: canvas,
    remember: true,
    readAddress: true,
    soundOn: true,
    system: ["home", "sound", "help", "share"],
    items: [
        {
            type: "choice",
            id: "mood",
            label: "Mood",
            value: "bright",
            options: Object.entries(MOODS).map(([value, m]) => ({ value, label: m.label })),
        },
    ],
});

function chooseMood(next) {
    mood = next;
    tones = notes(mood, strings.length);
}

bar.on("mood", chooseMood);
bar.on("sound", (on) => (sound.muted = !on));
sound.muted = !bar.get("sound");

let last = performance.now();
function frame(now) {
    const seconds = Math.min(0.05, (now - last) / 1000);
    last = now;
    time += seconds;

    // Behind the start screen the harp strums itself, silently.
    if (!welcome.hidden && !calm && time > nextDemo) {
        nextDemo = time + DEMO_EVERY;
        const s = strings[Math.floor(Math.random() * strings.length)];
        pluck(s, 0.6, time);
        ripples.push({ x: s.x, y: height * (0.3 + Math.random() * 0.4), strength: 0.6, born: time });
    }

    settle(strings, seconds);
    ripples = keepFreshRipples(ripples, time);
    draw(ctx, { width, height, strings, ripples, colours: MOODS[mood].colours, time, calm });
    requestAnimationFrame(frame);
}

addEventListener("resize", fit);
fit();
chooseMood(bar.get("mood"));
requestAnimationFrame(frame);
