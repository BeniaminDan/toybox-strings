<div align="center">

<img src="public/favicon.svg" width="72" height="72" alt="">

# Strings

A harp you play just by moving across it.

[![Play it now](https://img.shields.io/badge/Play_it_now-strings.beniamindan.com-f3cf8a?style=for-the-badge&labelColor=2a1a10)](https://strings.beniamindan.com)
[![More toys](https://img.shields.io/badge/More_toys-Playground-f4efe6?style=for-the-badge&labelColor=2a1a10)](https://beniamindan.com/playground)

<a href="https://strings.beniamindan.com"><img src=".github/demo.webp" width="800" alt="A hand sweeping across glowing harp strings"></a>

</div>

## How to play

- **Move across the strings** with your mouse, or slide a finger, to play.
- **Tap a string** to pluck just that one.
- **Bright, Dreamy or Night** changes the notes and the colours.

On a keyboard: <kbd>A</kbd> to <kbd>L</kbd> play the strings from left to right, <kbd>1</kbd>–<kbd>3</kbd> pick a mood and <kbd>M</kbd> turns the sound on or off.

## How it works

Each string wobbles like a spring when you cross it, and the browser plays the note with Web Audio. The notes come from five-note scales, so any mix of strings sounds fine.

## Run it on your computer

You need [Node.js](https://nodejs.org). No build step. The only dependency is the shared toolbar, [toybox-kit](https://github.com/BeniaminDan/toybox-kit).

```sh
npm install # once, copies the toolbar into public/vendor/
npm start   # serves public/ at http://localhost:3000
npm test
```

## License

[MIT](LICENSE). Feel free to fork it.
