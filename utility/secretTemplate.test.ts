import { describe, expect, test } from "vitest";
import { isSecretTemplate, secret, secretRef } from "../voxmate";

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
});
