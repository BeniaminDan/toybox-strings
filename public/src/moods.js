// Five-note scales have no clashing notes, so any strings sound good together.
export const MOODS = {
    bright: {
        label: "Bright",
        root: 196.0, // G major pentatonic
        steps: [0, 2, 4, 7, 9],
        colours: { top: "#3a2414", bottom: "#120b07", frame: "#7a5230", string: "#f3cf8a", glow: "#ffc76b" },
    },
    dreamy: {
        label: "Dreamy",
        root: 220.0, // A hirajoshi
        steps: [0, 2, 3, 7, 8],
        colours: { top: "#24305a", bottom: "#0b1020", frame: "#46558a", string: "#f6c3d8", glow: "#ff9cc8" },
    },
    night: {
        label: "Night",
        root: 164.81, // E minor pentatonic
        steps: [0, 3, 5, 7, 10],
        colours: { top: "#10232b", bottom: "#04090b", frame: "#2f4650", string: "#c4e6f0", glow: "#7fd8ff" },
    },
};

export function frequency(root, semitones) {
    return root * 2 ** (semitones / 12);
}

export function notes(mood, count) {
    const { root, steps } = MOODS[mood];
    return Array.from({ length: count }, (_, i) => {
        const octave = Math.floor(i / steps.length);
        return frequency(root, octave * 12 + steps[i % steps.length]);
    });
}
