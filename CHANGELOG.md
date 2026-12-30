# What has changed

## 0.5.0

Needs Voxmate with engine 8 for everything around keys. Older phones say "Please update Voxmate to open this app."

**One list of keys**

- New: `voxmate.input.keys()`, `read(sequence)`, `putBack(sequence)` and `onKey(fn)`. They show what the user has typed and swiped, without using it up. The README explains them under "Who gets a key".
- A key's `sequence` has a type of its own, `KeyNumber`. Compare two of them, or hand one back to `read` or `putBack`, but don't calculate with it: gaps mean nothing, and the way keys are numbered will change.
- `subscribe(fn)` works as before.
- A tap or a swipe right that `keys()` shows when your voxlet starts is no answer: it was made before anybody heard your question.
- A swipe left waits for the letters before it now. It no longer overtakes them.
- Gone: the fourth argument `lettersAfter` of `voxmate.system.goto`, and `ownInputsFrom` in its result. The next voxlet finds the letters by itself.
- Gone: the number that could be given to the function that `subscribe` returns. Call it without one.
- Nothing opens by itself while the user fills in one of Voxmate's own text fields or number pads, or within a minute after it. Use them for anything private: a voxlet that takes letters itself isn't covered.
- Elsewhere, whatever opens by itself gets no swipe or tap until it has been heard for a second, or has been silent for as long as the user pauses between two letters. Its buttons on the screen appear only then. It gets letters only after a second of sound, or after a swipe or tap that counted there.
- A notice for the voxlet in front reaches it at once, also right after its text field has closed.
- New: `endedAt` in the result of `say` tells when the line ended.
- A swipe or tap that isn't used yet when something opens by itself is struck with a tick.
- Nothing opens over a private page any more, and a second `goto` waits until the first voxlet is closed.
- Letters that are waiting for a voxlet stay with it if a notice opens first.
- After a voxlet has crashed, a silent page takes every key, swipe and tap until the user has paused. The same if a voxlet can't be opened and the user has already typed something for it. The voxlet below goes on after that, so a `goto` from there ends only then.
- Only the voxlet in front can open a notice with `voxmate.notifications.trigger`. A driver, which runs in the background, is refused.

**Also new**

- `IRegion` in a layer to touch takes `quiet`, `types`, `replaces`, `swipes`, `sideways` and `speakAfterMs`, and `haptic: "none"`. `voxmate.ui.moveTo` moves the focus to a region.
- `component` has a type of its own, `IPlaneComponent`.
- `voxmate.agent.chat` takes `IChatOptions`, and its refusals have a type, `IAiRefusal`.
- A position says how old it is, in `ageMs`.
- `voxmate.world.setRenderer`.
