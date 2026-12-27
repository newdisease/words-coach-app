const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MAX_THREE_WORDS_REGEX = /^([^\s]*[\s]?[^\s]*){0,2}$/;
const ALLOWED_EXPRESSION_CHARS_REGEX = /^[а-яА-Яa-zA-Z\sіІїЇєЄ`']+$/;

export const validateExpression = ({ expression = "" }) => {
  if (expression.length < 2) {
    return { expression: "must be at least 2 characters long" };
  }
  if (expression.length > 15) {
    return { expression: "an expression is too long" };
  }
  if (!MAX_THREE_WORDS_REGEX.test(expression)) {
    return { expression: "too many words in the expression" };
  }
  if (!ALLOWED_EXPRESSION_CHARS_REGEX.test(expression)) {
    return { expression: "only letters are allowed" };
  }
  return {};
};

export const validateLogin = ({ email = "", password = "" }) => {
  const errors = {};

  if (!email) {
    errors.email = "email is a required field";
  } else if (!EMAIL_REGEX.test(email)) {
    errors.email = "email address must be valid";
  }

  if (password.length < 8) {
    errors.password = "the password is too short";
  } else if (password.length > 15) {
    errors.password = "password must be at most 15 characters";
  }

  return errors;
};

export const validateSignup = ({ email = "", password1 = "", password2 = "" }) => {
  const errors = {};

  if (!email) {
    errors.email = "email is a required field";
  } else if (!EMAIL_REGEX.test(email)) {
    errors.email = "email address must be valid";
  }

  if (password1.length < 8) {
    errors.password1 = "the password is too short";
  } else if (password1.length > 15) {
    errors.password1 = "the password is too long";
  }

  if (!password2) {
    errors.password2 = "password2 is a required field";
  } else if (password2 !== password1) {
    errors.password2 = "passwords must match";
  }

  return errors;
};
