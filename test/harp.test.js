import assert from "node:assert/strict";
import test from "node:test";
import { createStrings, crossed, offset, pluck, settle, stringCount } from "../public/src/harp.js";

test("string count follows the screen width, within limits", () => {
    assert.equal(stringCount(320), 8);
    assert.equal(stringCount(672), 12);
    assert.equal(stringCount(4000), 16);
});

test("strings are spread evenly with a half gap at each side", () => {
    const xs = createStrings(4, 400).map((s) => s.x);
    assert.deepEqual(xs, [50, 150, 250, 350]);
});

test("a movement plucks the strings it passes, in the order it meets them", () => {
    const strings = createStrings(4, 400);
    assert.deepEqual(crossed(strings, 0, 260).map((s) => s.index), [0, 1, 2]);
    assert.deepEqual(crossed(strings, 260, 0).map((s) => s.index), [2, 1, 0]);
    assert.deepEqual(crossed(strings, 60, 140), []);
});

test("landing exactly on a string plucks it once, not again when leaving", () => {
    const strings = createStrings(4, 400);
    assert.deepEqual(crossed(strings, 40, 50).map((s) => s.index), [0]);
    assert.deepEqual(crossed(strings, 50, 60), []);
});

test("a string can't be plucked twice in a moment, and its shake has a ceiling", () => {
    const [s] = createStrings(1, 100);
    assert.equal(pluck(s, 0.8, 1), true);
    assert.equal(pluck(s, 0.8, 1.01), false);
    assert.equal(pluck(s, 0.8, 1.2), true);
    assert.equal(s.energy, 1);
});

test("shaking fades over time and never moves the ends", () => {
    const strings = createStrings(1, 100);
    pluck(strings[0], 1, 0);
    settle(strings, 1);
    assert.ok(strings[0].energy < 0.1);
    assert.ok(Math.abs(offset(strings[0], 0, 0.3, 20)) < 1e-9);
    assert.ok(Math.abs(offset(strings[0], 1, 0.3, 20)) < 1e-9);
});
