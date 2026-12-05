const RING_SECONDS = 2.6;
const ROOM_SECONDS = 2.2;
const ROOM_LEVEL = 0.35;

// Browsers only allow audio after a tap or click, so call start() from one.
export function createSound() {
    let audio = null;
    let output = null;
    let muted = false;

    function start() {
        if (audio) return audio.resume();
        audio = new AudioContext();

        output = audio.createGain();
        const limiter = audio.createDynamicsCompressor();
        output.connect(limiter).connect(audio.destination);

        const room = audio.createConvolver();
        room.buffer = roomEcho(audio);
        const roomLevel = audio.createGain();
        roomLevel.gain.value = ROOM_LEVEL;
        output.connect(room).connect(roomLevel).connect(limiter);
        return audio.resume();
    }

    function play(frequency, strength = 1) {
        if (!audio || muted || audio.state !== "running") return;
        const now = audio.currentTime;

        const level = audio.createGain();
        level.gain.setValueAtTime(0, now);
        level.gain.linearRampToValueAtTime(0.18 * strength, now + 0.004);
        level.gain.exponentialRampToValueAtTime(0.0001, now + RING_SECONDS);

        // Bright at first, then mellow, like a real string.
        const tone = audio.createBiquadFilter();
        tone.type = "lowpass";
        tone.frequency.setValueAtTime(5000, now);
        tone.frequency.exponentialRampToValueAtTime(900, now + 0.6);
        tone.connect(level).connect(output);

        for (const [multiple, shape, volume] of [
            [1, "triangle", 1],
            [2, "sine", 0.3],
        ]) {
            const oscillator = audio.createOscillator();
            const gain = audio.createGain();
            oscillator.type = shape;
            oscillator.frequency.value = frequency * multiple;
            gain.gain.value = volume;
            oscillator.connect(gain).connect(tone);
            oscillator.start(now);
            oscillator.stop(now + RING_SECONDS);
        }
    }

    return {
        start,
        play,
        get started() {
            return audio !== null;
        },
        get muted() {
            return muted;
        },
        set muted(value) {
            muted = value;
        },
    };
}

// Fading noise as an impulse response: sounds like a small room.
function roomEcho(audio) {
    const length = Math.floor(audio.sampleRate * ROOM_SECONDS);
    const buffer = audio.createBuffer(2, length, audio.sampleRate);
    for (let channel = 0; channel < 2; channel++) {
        const data = buffer.getChannelData(channel);
        for (let i = 0; i < length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / length) ** 3;
    }
    return buffer;
}
