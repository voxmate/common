import { describe, expect, test } from "vitest";
import { isSecretTemplate, oauthRef, secret, secretRef } from "../voxmate";

describe("secret template helper", () => {
    test("parses inline {secret-name} placeholders and escaped braces", () => {
        const tpl = secret`Bearer {github-token} ({{literal}})`;
        expect(isSecretTemplate(tpl)).toBe(true);
        expect(tpl.parts).toEqual([
            { type: "literal", value: "Bearer " },
            { type: "secret", name: "github-token" },
            { type: "literal", value: " ({literal})" },
        ]);
    });

    test("supports explicit secretRef interpolations alongside plain values", () => {
        const prefix = "Token";
        const tpl = secret`${prefix} ${secretRef("api-key")}:${42}`;
        expect(tpl.parts).toEqual([
            { type: "literal", value: "Token " },
            { type: "secret", name: "api-key" },
            { type: "literal", value: ":42" },
        ]);
    });

    test("rejects empty secret names", () => {
        expect(() => secretRef("   ")).toThrow();
        expect(() => secret`Bearer {   }`).toThrow();
    });

    test("isSecretTemplate rejects plain strings and unbranded objects", () => {
        expect(isSecretTemplate("plain")).toBe(false);
        expect(isSecretTemplate({ parts: [] })).toBe(false);
        expect(isSecretTemplate(null)).toBe(false);
    });

    test("oauthRef builds normalized oauth:<provider> references and rejects invalid ids", () => {
        const tpl = secret`Bearer ${oauthRef("Spotify")}`;
        expect(tpl.parts).toEqual([
            { type: "literal", value: "Bearer " },
            { type: "secret", name: "oauth:spotify" },
        ]);
        expect(() => oauthRef("")).toThrow();
        expect(() => oauthRef("bad:provider")).toThrow();
        expect(() => oauthRef("../evil")).toThrow();
    });
});
