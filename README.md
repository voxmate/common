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
- `speakAfterMs` lets the finger rest that long in a region before its name is spoken. Without it, names are spoken at once. `haptic: "none"` on a region keeps the phone from vibrating, and `quiet: true` from saying its label.
- `sideways: true` is for a phone held on its side, with its top to the left.
- `replaces` names the layer to redraw, wherever it is in the stack.

`voxmate.ui.moveTo(layerId, regionId)` takes the user to a region and says its name. After that a double-tap anywhere activates it, until a finger explores again. With `null` the user is at a place of the voxlet's own, and a double-tap anywhere arrives as a gesture.

A counter-clockwise circle always leaves the voxlet. No map can take it.

## Voices

The user chooses the voices, and a line only says who speaks: `actor` is `Actor.Informational` for the voxlet's own words and `Actor.Content` for what it presents. In the settings these are `info` and `content`. `fallbackInfo` and `fallbackContent` work offline: they read private lines, and take over without a connection.

`voxmate.audio.getVoices(actor, language)` lists the voices, online ones first. Each has a `description` and says with `isDefault` whether it is the usual one, and online voices have a `sample` to read.

`voice: "cast:narrator"` and the other character voices need the permission `voice-actor`. They are online voices, so a private line never gets one.

## Asking an AI

`voxmate.agent.chat(messages, options)` sends a talk to an AI and gives back its answer as text, in one or more pieces. It needs the permission `ai`: the user hears "May it ask an AI, which uses your credits?", and what the voxlet asks is paid from their credits.

```ts
let answer = "";
try {
    const talk = [
        {role: "system", content: "You ask quiz questions. Answer in plain sentences, without Markdown."},
        {role: "user", content: "One question about birds."},
    ];
    for await (const piece of voxmate.agent.chat(talk, {mode: "fast", maxTokens: 200}))
        answer += piece;
} catch (e) {
    if (e.name !== "AiRefusedError")
        throw e;
    await voxmate.audio.say(e.message);
}
```

- `mode` is `"auto"`, `"fast"` or `"strong"`. Which model answers is Voxmate's choice.
- `maxTokens` is a rough end for the answer. The AI doesn't know it and stops there in the middle of a sentence, so say in the talk how long the answer should be.
- The AI thinks before it answers, most of all in `strong`. Thinking is paid like the answer, and gets room on top of `maxTokens`. Both together never have more than 4,096 tokens. If a question is so hard that thinking uses all of them, the answer is empty: say something then, because silence tells the user nothing.
- Only what the voxlet passes goes out. The AI knows nothing about the user, remembers nothing from one call to the next, and gets no saved secret. Don't pass anything private that the question doesn't need: it goes to the company that makes the AI.
- An answer usually takes 2 to 10 seconds and at most a minute, so tell the user that you are asking. Two questions of a voxlet run at once, and more wait for their turn.
- A question that has been sent is finished and paid even if the voxlet closes. A question that fails costs nothing.

A refused question throws an error with the name `AiRefusedError`. Its `message` is a whole sentence for the user, and its `code` is a word for the voxlet:

| `code` | Why |
|---|---|
| `credits` | The user has no credits left |
| `limit` | The voxlet has used its share of the month: a third of the user's credits, for AI and online voices together |
| `busy` | Three questions of this voxlet are running already, or five of this user. A question that was cancelled runs on until the AI has ended it |
| `offline` | There is no connection. If it broke while the AI was answering, that answer is lost |
| `signed-out` | The user has to sign in again |
| `too-long` | The talk is longer than about 40,000 letters, or 13,000 in a script such as Chinese |
| `unavailable` | The AI doesn't answer, or took too long |

`invalid` is a mistake of the voxlet, such as an unknown `mode`. It isn't an `AiRefusedError`, and its message is for you.

## Who gets a key

Voxmate keeps every key, swipe, tap and spoken command once, in the order in which they were made. A key belongs to nobody until somebody uses it. Only the voxlet in front reads, from one position on. Voxlets that open one another share a list, so whatever yours doesn't use is still there for the next one. A notice or a question that opens by itself has a list of its own.

**Two ways to read**

- `voxmate.input.subscribe(fn)` hands you one key after the other. A key is used by getting it.
- `keys()` shows what waits, without using it. `read(sequence)` uses the keys up to and including this one, and `putBack(sequence)` puts one back. `onKey(fn)` calls you when something new waits, and again after a `read` that leaves something. `@voxmate/orc` reads in this way.

Don't use both at once: what `subscribe` hands you is gone from `keys()`.

**A key's `sequence`** says which of two keys was made first, and names the key for `read` and `putBack`. That's all it is good for. A gap between two numbers means nothing, and no key has a number that you could work out: compare them and hand them back, but never calculate with them.

**What waits for you**

- If nobody in your voxlet listens, letters wait for 10 seconds, and everything else for 0.6 seconds. A swipe up or down waits as long as a letter that came after it, and so does every swipe or tap between two letters. The time starts anew whenever you take a key, and time in which another voxlet or a phone call covers yours doesn't count. With `onKey` everything waits until you use it, and a tap that came behind a letter before that is still there.
- What is made while your voxlet still opens waits for it, from the first letter on. Letters that are waiting for it stay with it if a notice opens first: your voxlet gets them when the notice has closed. Swipes and taps behind the letters come only with `keys()`: they were made before the user heard anything of your voxlet, and with `subscribe` you couldn't tell. So a tap or a swipe right that `keys()` shows when your voxlet starts is no answer to your first question. Ask first, and count only what is made afterwards. `confirm` in `@voxmate/orc` does that for you.
- A swipe left waits for the letters before it, like every other key. If somebody types a word and swipes left, you get the word first and then the swipe.
- Nothing opens over a private page, which is a page for a new secret or a text field that was opened with `sensitive`. A `goto`, a notice or a link that comes meanwhile waits until the page is closed, and comes then in its order. A voxlet can't open anything over the vault either.
- Your voxlet can open one other voxlet at a time. A second `goto` waits until the first one is closed.
- **While somebody is filling something in, nothing opens by itself.** That is as long as one of Voxmate's own text fields or number pads is open (`editor` and `dialpad`, which `@voxmate/orc` uses for its forms), and for a minute after one has closed, if the voxlet that asked for it is in front again. Notices, reminders and whatever else the phone opens on its own wait until then, or until the user leaves that voxlet. They come afterwards in their order. Phone calls, questions of the phone and whatever the user opens themselves come at once. So does a notice for your voxlet while it is in front, because nothing has to open for it. While its own text field is open, the field is in front, so the notice arrives when the field closes.
- **So use the text field, above all for anything private.** If your voxlet takes letters itself, this rule doesn't cover it: a notice can open in the middle of a word. Letters go on to your voxlet for 10 seconds after the last one. If a notice opens by itself and the user's last key was a letter, they also go on for 10 seconds after it has opened, however long ago that letter was. Swipes and taps never go on.
- Outside of forms, whatever opens by itself gets no swipe, tap or spoken command until it has been heard: after one second of sound in all, or after a silence as long as the user's own pause between two letters, which is 3 to 10 seconds. Silence alone never earns letters: they go on to the voxlet below until there was a second of sound and those 10 seconds are over, or until a swipe or tap has counted in the new one. A press on one of your own buttons doesn't count for that, and neither does anything else that a voxlet hands back with `rejectObject`. A line without a letter or a digit counts as silence, and a first line that is slow to load is waited for, up to 10 seconds. Every swipe, tap or spoken command that is made before that is struck with a tick, and so is one that your voxlet hasn't used yet when something opens over it. Buttons on the screen of what has opened appear only then.
- When one of Voxmate's own voxlets closes over yours, such as a text field, everything that the user typed and swiped after sending it comes to you, in the same order and after the answer of `goto`. Two exceptions are below.

**What goes to nobody**

- Letters that are typed for a voxlet that doesn't open, because it can't be loaded or the user refused what it needs. The user hears the sound for a mistake.
- Letters that are typed while the phone itself asks something, such as for a permission. One could be part of a password. If the question ends without an answer, the letters that follow go to nobody either, until the user pauses for 3 seconds, or up to 10 if they type slowly, or swipes.
- Swipes, taps and spoken answers that come before one of the phone's own questions was read to its end. The user feels and hears a tick, and the question goes on. Only a swipe left counts, as a no.
- Letters that are typed after picking "Enter a new one" go to the page for the new secret, or to nobody if that page can't open.
- Letters after a page for a new secret has closed, until the same pause, if the last key in it was a letter, a swipe up or down, or Escape. If it was any other swipe, a tap or Enter, letters count at once.
- Everything that is typed, swiped, tapped or said right after a voxlet has crashed. Voxmate lays a silent page over it, and the user feels a tick for each of these. If vibration is off, they hear a soft click instead, one for letters in a row. Only swipes, taps and spoken commands that come while the phone is saying why give no sign. The page closes when nothing has been made for as long as that pause. The first swipe or tap that comes so long after the last letter, or after the crash if there was none, closes it too: it ticks like the others and does nothing else, and letters right behind it go to nobody either. The page is never open for more than 10 seconds after the last letter, or after the crash. Calls, and the time in which the phone speaks, don't count.
- The same if a voxlet can't be opened and the user has already typed something for it, unless they refused or cancelled it themselves.

  In both cases the voxlet below goes on when the page has closed, so a `goto` from there ends only then. A notice that breaks before the user has heard it, or while they go on typing below it, gets no page.
- Taps and swipes right that are made while one of Voxmate's own voxlets closes. They would choose something that the user hasn't heard yet. If the user has typed something in between, they count, because they belong to what was typed. Of several swipes left, only the first one counts.
- Swipes and taps that are made while a voxlet opens, before any letter.
- What was typed ahead when a field closes by itself or because it is full, or when a number pad refuses what was sent. The pad makes the sound for a mistake and says why.
- Swipes and taps that are made during a phone call, or while the phone announces something.
- Whatever is made while any other voxlet closes.
- Keys pressed while the phone records, or while it shows a billboard.
- Whatever has waited longer than above.

**A key that cuts a line short** is named in `interruptionInput` of `say`, and still waits in the list. With `subscribe` it comes to your listener as well, with `isInterrupt: true`: handle it in one of the two places. If you use it without listening, `read` it, or whoever listens next gets it too. Keys that were made before it come first, so go by `sequence`.

**When a line ended** is in `endedAt` of the result of `say`, on the same clock as the `origin` of a key. A swipe with an older `origin` was made before the user had heard all of it, even if it is still waiting, so don't take it for a yes.

**In `@voxmate/orc`** the screen on top reads.

- Forms, text fields and menus that take letters (`takesText`) read strictly in order, and nothing in them gets lost.
- Every other screen takes what it asks for with `get()` or `tapInput()`, and skips what is in front of it. There, a key that nobody takes waits for 1.5 seconds.
- A tap or a swipe right that was made before a screen opened chooses nothing in it. If letters came before it and the screen takes none, letters and tap are struck together, and the user feels a tick.
- `rejectUI(key)` puts a key back.
- If you took a letter yourself with `get()` and then open a text field, pass it on with `editField(text, {typed: letter})`, or put it back first.

## Opening another voxlet

When `voxmate.system.goto(ident, payload)` can't open a voxlet, it fails with a word that says why: `"NO_LONGER_SHARED"` if its maker has withdrawn it, `"INVALID_VERSION"` if it needs a newer Voxmate, `"NO_INTERNET"`, or `"CONSENT_DENIED"` if the user didn't allow what it needs.

## Which Voxmate a voxlet needs

`requiredEngineVersion` in `voxlet.json` names the oldest engine that can run the voxlet. The build refuses a voxlet that calls something newer:

| Call | Needs |
|---|---|
| `voxmate.system.prepare`, `voxmate.system.stayAwake` | 2 |
| `voxmate.audio.getVoices` | 3 |
| `voxmate.agent.chat` | 4 |
| `ageMs` of a position from `voxmate.location` | 6 |
| `voxmate.ui.moveTo`, and with it every screen of `@voxmate/orc` | 7 |
| `voxmate.world.setRenderer` | 7 |
| `voxmate.input.keys`, `read`, `putBack` and `onKey`, and with them everything that uses `@voxmate/orc` | 8 |
