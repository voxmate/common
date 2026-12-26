# @voxmate/voxmate

What every voxlet is built on. Voxlets are apps for [Voxmate](https://voxmate.com) that blind people use by ear: they speak, play sounds, and listen to gestures, keys and speech.

```
npm install @voxmate/voxmate
```

- `@voxmate/voxmate` is the engine's API: the `voxmate` object with its types, and enums such as `Gesture` and `Sound`.
- `@voxmate/voxmate/utility/*` holds small helpers for text, time, lists and random numbers.
- `@voxmate/voxmate/types` declares what is global in a voxlet, such as `localStorage` and `setTimeout`.

Menus, questions and forms are in [`@voxmate/orc`](https://www.npmjs.com/package/@voxmate/orc), which also shows how to set up a voxlet. Both packages contain TypeScript, which is compiled together with the voxlet.

## Private lines

`sensitive: true` makes a whole line private. Only a voice that works offline reads it, crash reports and logs leave it out, and the screen shows "Private".

```ts
await voxmate.audio.say(contact.name, {sensitive: true, showText: contact.name});

await voxmate.audio.say("Your code is");
await voxmate.audio.say(code, {sensitive: true, spell: true, publicText: "Your phone can't read the code out loud."});
```

**Nothing else protects a line.** Voxmate doesn't look for private words, and it doesn't remember what was typed into a password field.

- `showText` is what the screen shows instead of the spoken text. Give the text itself for people's own contents, such as contacts and notes, because people who see a little read along. Leave it out for passwords and codes.
- `spell` reads the text sign by sign. Every sign has a name, and capitals are announced.
- `publicText` is said instead if the phone has no offline voice. Any voice may say it. Without it, the phone says that it has no voice for private text.

The title and the regions of a `Plane`, a map to touch, take `sensitive` and `showText` too.

## Maps to touch

`voxmate.ui.showPlane` puts regions on the screen, in units of your own that are stretched to fill it. A finger that enters a region hears its `label`, and a double-tap activates it, or lifting the finger if its `activation` is `"lift"`. For rows of buttons and keys use the screens of `@voxmate/orc`, which need no coordinates.

- `component` says how a region looks: its `kind`, the `text` or `picture` in it, and whether it is `strong`, `chosen`, `disabled` or `shaded`. A picture is an asset such as `"~cat.png"` or the id of a stored resource. Colours and sizes are the phone's business, because the user chooses the contrast.
- `types` hands a character to the voxlet as a typed key instead of sending an `activate` event.
- `swipes: true` lets quick strokes of one finger through as gestures. Without it, one finger only explores.
- `sideways: true` is for a phone held on its side, with its top to the left.
- `replaces` names the layer to redraw, wherever it is in the stack.

`voxmate.ui.moveTo(layerId, regionId)` takes the user to a region and says its name. After that a double-tap anywhere activates it, until a finger explores again. With `null` the user is at a place of the voxlet's own, and a double-tap anywhere arrives as a gesture.

A counter-clockwise circle always leaves the voxlet. No map can take it.

## Voices

The user chooses the voices, and a line only says who speaks: `actor` is `Actor.Informational` for the voxlet's own words and `Actor.Content` for what it presents. In the settings these are `info` and `content`. `fallbackInfo` and `fallbackContent` work offline: they read private lines, and take over without a connection.

`voxmate.audio.getVoices(actor, language)` lists the voices, online ones first. Each has a `description` and says with `isDefault` whether it is the usual one, and online voices have a `sample` to read.

`voice: "cast:narrator"` and the other character voices need the permission `voice-actor`. They are online voices, so a private line never gets one.

## Opening another voxlet

When `voxmate.system.goto(ident, payload)` can't open a voxlet, it fails with a word that says why: `"NO_LONGER_SHARED"` if its maker has withdrawn it, `"INVALID_VERSION"` if it needs a newer Voxmate, `"NO_INTERNET"`, or `"CONSENT_DENIED"` if the user didn't allow what it needs.

## Which Voxmate a voxlet needs

`requiredEngineVersion` in `voxlet.json` names the oldest engine that can run the voxlet. The build refuses a voxlet that calls something newer:

| Call | Needs |
|---|---|
| `voxmate.system.prepare`, `voxmate.system.stayAwake` | 2 |
| `voxmate.audio.getVoices` | 3 |
| `voxmate.ui.moveTo`, and with it every screen of `@voxmate/orc` | 5 |
