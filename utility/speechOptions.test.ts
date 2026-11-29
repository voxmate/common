import {describe, expect, expectTypeOf, it} from "vitest";
import type voxmate from "../voxmate";
import type {
    ExtractPlaceholders,
    IPrompt,
    ISpeechOptions,
    SpeechDataFor,
    SpeechOptionsFor,
} from "../voxmate";

describe("parameterized speech types", () => {
    it("extracts literal placeholder names while ignoring escaped braces", () => {
        expectTypeOf<ExtractPlaceholders<"Welcome back">>().toEqualTypeOf<never>();
        expectTypeOf<ExtractPlaceholders<"Use {{literal}} braces">>().toEqualTypeOf<never>();
        expectTypeOf<ExtractPlaceholders<"Temp is {temperature}">>().toEqualTypeOf<"temperature">();
        expectTypeOf<ExtractPlaceholders<"Temp is {temperature} in {city}">>().toEqualTypeOf<"temperature" | "city">();
        expectTypeOf<ExtractPlaceholders<"Escaped {{x}} and real {temp}">>().toEqualTypeOf<"temp">();
        expectTypeOf<ExtractPlaceholders<string>>().toEqualTypeOf<never>();
        expectTypeOf<ExtractPlaceholders<IPrompt>>().toEqualTypeOf<never>();
    });

    it("enforces matching data keys on literal templates and preserves optional usage", () => {
        type SayFn = typeof voxmate.audio.say;
        type PreloadFn = typeof voxmate.audio.preload;

        // Runtime-free type verification function.
        const checkTypes = (say: SayFn, preload: PreloadFn) => {
            // Plain strings without data/sayId continue to work.
            say("Welcome back");
            say("Welcome back", {sayId: "welcome"});
            preload("Welcome back", {sayId: "welcome"});

            // Valid literal template with all required data keys compiles cleanly.
            say("Temp is {temperature} in {city}", {
                data: {temperature: 18, city: "Berlin"},
                sayId: "temp",
            });
            preload("Temp is {temperature}", {
                data: {temperature: 18},
                sayId: "temp",
            });

            // Localized IPrompt accepts optional data + sayId.
            const prompt: IPrompt = {en: "It is {temp} degrees", de: "Es sind {temp} Grad"} as IPrompt;
            say(prompt, {data: {temp: 21}, sayId: "temp"});

            // Dynamic non-literal string accepts optional data + sayId.
            const dynamicText: string = "Dynamic {value}";
            say(dynamicText, {data: {value: 42}, sayId: "dyn"});

            // Mismatched placeholder key fails type-checking.
            say("Temp is {temperature}", {
                // @ts-expect-error missing required 'temperature' key
                data: {temp: 18},
                sayId: "temp",
            });
            preload("Temp is {temperature} in {city}", {
                // @ts-expect-error missing required 'city' key
                data: {temperature: 18},
            });
        };

        // Ensure helper types are structurally usable at runtime too.
        const opts: SpeechOptionsFor<"Hello {name}"> = {
            data: {name: "Gleb"},
            sayId: "greeting",
        };
        const baseOpts: ISpeechOptions = opts;
        const dataShape: SpeechDataFor<"Hello {name}"> = {name: "Gleb"};
        expect(typeof checkTypes).toBe("function");
        expect(baseOpts.sayId).toBe("greeting");
        expect(dataShape.name).toBe("Gleb");
    });
});
