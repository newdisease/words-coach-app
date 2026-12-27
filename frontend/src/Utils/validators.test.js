import {
  validateExpression,
  validateLogin,
  validateSignup,
} from "./validators";

describe("validateExpression", () => {
  it("accepts valid English, Ukrainian, and apostrophe expressions", () => {
    expect(validateExpression({ expression: "ab" })).toEqual({});
    expect(validateExpression({ expression: "hello world" })).toEqual({});
    expect(validateExpression({ expression: "one two three" })).toEqual({});
    expect(validateExpression({ expression: "привіт світ" })).toEqual({});
    expect(validateExpression({ expression: "м'яч" })).toEqual({});
  });

  it("rejects empty and single-character expressions", () => {
    expect(validateExpression({ expression: "" })).toEqual({
      expression: "must be at least 2 characters long",
    });
    expect(validateExpression({ expression: "a" })).toEqual({
      expression: "must be at least 2 characters long",
    });
  });

  it("rejects expressions longer than 15 characters", () => {
    expect(validateExpression({ expression: "abcdefghijklmnop" })).toEqual({
      expression: "an expression is too long",
    });
  });

  it("rejects expressions with more than 3 words", () => {
    expect(validateExpression({ expression: "a b c d" })).toEqual({
      expression: "too many words in the expression",
    });
  });

  it("rejects digits and disallowed symbols", () => {
    expect(validateExpression({ expression: "hello123" })).toEqual({
      expression: "only letters are allowed",
    });
    expect(validateExpression({ expression: "hello!" })).toEqual({
      expression: "only letters are allowed",
    });
  });
});

describe("validateLogin", () => {
  it("accepts valid email and password", () => {
    expect(
      validateLogin({ email: "user@example.com", password: "password1" })
    ).toEqual({});
  });

  it("returns required and min-length messages for empty input", () => {
    expect(validateLogin({ email: "", password: "" })).toEqual({
      email: "email is a required field",
      password: "the password is too short",
    });
  });

  it("validates email format and password bounds", () => {
    expect(validateLogin({ email: "bad", password: "123" })).toEqual({
      email: "email address must be valid",
      password: "the password is too short",
    });
    expect(
      validateLogin({ email: "a@b.co", password: "1234567890123456" })
    ).toEqual({
      password: "password must be at most 15 characters",
    });
  });
});

describe("validateSignup", () => {
  it("accepts valid registration values", () => {
    expect(
      validateSignup({
        email: "user@example.com",
        password1: "password1",
        password2: "password1",
      })
    ).toEqual({});
  });

  it("returns messages for empty input", () => {
    expect(validateSignup({ email: "", password1: "", password2: "" })).toEqual(
      {
        email: "email is a required field",
        password1: "the password is too short",
        password2: "password2 is a required field",
      }
    );
  });

  it("validates max password length and password confirmation", () => {
    expect(
      validateSignup({
        email: "a@b.co",
        password1: "1234567890123456",
        password2: "1234567890123456",
      })
    ).toEqual({
      password1: "the password is too long",
    });
    expect(
      validateSignup({
        email: "a@b.co",
        password1: "12345678",
        password2: "different",
      })
    ).toEqual({
      password2: "passwords must match",
    });
  });
});
