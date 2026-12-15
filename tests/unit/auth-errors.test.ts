import { describe, expect, it } from "vitest";
import { mapAuthError } from "@/lib/auth-errors";

const MESSAGES = {
  form_code_incorrect: "Wrong code",
  form_password_incorrect: "Wrong password",
  default: "Fallback",
};

describe("mapAuthError", () => {
  it("maps a code from the first error entry", () => {
    expect(mapAuthError(MESSAGES, { errors: [{ code: "form_code_incorrect" }] })).toBe("Wrong code");
  });

  it("maps a top-level code", () => {
    expect(mapAuthError(MESSAGES, { code: "form_password_incorrect" })).toBe("Wrong password");
  });

  it("falls back to matching a message fragment", () => {
    expect(mapAuthError(MESSAGES, new Error("Clerk: form_code_incorrect happened"))).toBe("Wrong code");
  });

  it("uses the default message for unknown or non-object errors", () => {
    expect(mapAuthError(MESSAGES, new Error("unexpected"))).toBe("Fallback");
    expect(mapAuthError(MESSAGES, null)).toBe("Fallback");
    expect(mapAuthError(MESSAGES, { errors: [null, { code: 42 }] })).toBe("Fallback");
  });
});
