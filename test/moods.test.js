import assert from "node:assert/strict";
import test from "node:test";
import { MOODS, frequency, notes } from "../public/src/moods.js";

test("twelve semitones up doubles the frequency", () => {
    assert.equal(frequency(220, 12), 440);
    assert.equal(frequency(220, 0), 220);
});

test("every mood gives one rising note per string", () => {
    for (const mood of Object.keys(MOODS)) {
        const list = notes(mood, 16);
        assert.equal(list.length, 16);
        for (let i = 1; i < list.length; i++) assert.ok(list[i] > list[i - 1], `${mood} rises at string ${i}`);
    }
});

test("the scale repeats an octave higher after five strings", () => {
    const list = notes("bright", 10);
    assert.ok(Math.abs(list[5] - list[0] * 2) < 1e-9);
});

test("every mood has the colours the drawing needs", () => {
    for (const { colours } of Object.values(MOODS)) {
        for (const key of ["top", "bottom", "frame", "string", "glow"]) assert.match(colours[key], /^#[0-9a-f]{6}$/);
    }
});
