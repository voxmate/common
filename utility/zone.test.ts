import {describe, expect, test} from "vitest";

import {global} from "../voxmate";
import {zoning} from "./zone";

describe("a promise in a zone", () => {

    test("runs finally in its own zone, and passes the result on", async () => {
        const zones = zoning<string>();
        const seen: (string | undefined)[] = [];
        zones.start();
        try {
            const settled = (outcome: () => unknown) => zones.wrap("mine", () =>
                new global.Promise((resolve: (value: unknown) => void) => resolve(null))
                    .then(outcome)
                    .finally(() => seen.push(zones.context)));
            expect(await settled(() => 7)).toBe(7);
            await expect(settled(() => { throw new Error("no"); })).rejects.toThrow("no");
        } finally {
            zones.stop();
        }
        expect(seen).toEqual(["mine", "mine"]);
    });
});
