import { validateLogin, validateSignup } from "./accountRules";

const valid = { name: "Asha Rao", email: "asha@example.com", password: "correct horse" };

describe("validateSignup", () => {
  it("accepts a complete form", () => {
    expect(validateSignup(valid)).toEqual({});
  });

  it.each([
    ["a blank name", { name: "   " }, { name: "Enter your name." }],
    ["an 81-character name", { name: "a".repeat(81) }, { name: "Keep your name under 81 characters." }],
    ["a blank email", { email: "" }, { email: "Enter your email address." }],
    ["an email without a local part", { email: "@example.com" }, { email: "Enter an email address like name@example.com." }],
    ["an email ending in @", { email: "asha@" }, { email: "Enter an email address like name@example.com." }],
    ["a 7-character password", { password: "1234567" }, { password: "Use at least 8 characters." }],
    ["a 129-character password", { password: "p".repeat(129) }, { password: "Use at most 128 characters." }],
  ])("rejects %s", (_case, change, errors) => {
    expect(validateSignup({ ...valid, ...change })).toEqual(errors);
  });

  it("counts characters, not UTF-16 units, so an 80-emoji name fits", () => {
    expect(validateSignup({ ...valid, name: "🍕".repeat(80) })).toEqual({});
  });
});

describe("validateLogin", () => {
  it("asks for both fields when empty", () => {
    expect(validateLogin({ email: "", password: "" })).toEqual({
      email: "Enter your email address.",
      password: "Enter your password.",
    });
  });

  it("does not check password length on sign-in", () => {
    expect(validateLogin({ email: "asha@example.com", password: "x" })).toEqual({});
  });
});
