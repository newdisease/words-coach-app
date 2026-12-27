import { useId, useState } from "react";
import { useAppActions } from "../../Context/AppContext";
import { useFormValidation } from "../../Hooks";
import { api } from "../../Services/api";
import { validateSignup } from "../../Utils/validators";
import GoogleAuth from "../Auth/GoogleAuth";
import { Button, Modal } from "../Common";
import { ValidationIcon } from "../Common/Icons";

const SignupModal = ({ show, onHide, onLogin }) => {
  const { login } = useAppActions();
  const [isLoading, setIsLoading] = useState(false);
  const [signupError, setSignupError] = useState(null);
  const [error, setError] = useState(null);

  const emailId = useId();
  const password1Id = useId();
  const password2Id = useId();
  const errorId = useId();

  const { values, errors, handleChange, handleSubmit, reset } =
    useFormValidation(
      { email: "", password1: "", password2: "" },
      validateSignup
    );

  const firstValidationError = Object.values(errors)[0];
  const activeError = firstValidationError || signupError || error;

  const onSubmit = ({ email, password1, password2 }) => {
    setSignupError(null);
    setError(null);
    setIsLoading(true);
    api
      .post("accounts/registration/", { email, password1, password2 })
      .then(() =>
        login(email, password1).then(() => {
          onHide();
          reset();
          setIsLoading(false);
        })
      )
      .catch((err) => {
        const errorEmail = err.response?.data?.email;
        const errorPassword = err.response?.data?.password1;
        if (errorEmail) {
          setSignupError("Email already exists");
        } else if (errorPassword) {
          setSignupError("Password is too common");
        } else {
          setSignupError("Unable to create account. Please try again.");
        }
        setIsLoading(false);
      });
  };

  return (
    <Modal show={show} onHide={onHide} title="Sign up">
      <div>
        <form
          onSubmit={handleSubmit(onSubmit)}
          id="signup-form"
          aria-label="Sign up"
          noValidate
        >
          <label htmlFor={emailId} className="visually-hidden">
            Email address
          </label>
          <input
            id={emailId}
            className={signupError || errors.email ? "error" : ""}
            type="email"
            inputMode="email"
            name="email"
            autoComplete="username"
            autoCapitalize="none"
            spellCheck={false}
            enterKeyHint="next"
            placeholder="Email"
            required
            value={values.email}
            onChange={(e) => {
              setSignupError(null);
              setError(null);
              handleChange(e);
            }}
            aria-invalid={Boolean(signupError || errors.email)}
            aria-describedby={activeError ? errorId : undefined}
          />
          <label htmlFor={password1Id} className="visually-hidden">
            Password
          </label>
          <input
            id={password1Id}
            className={signupError || errors.password1 ? "error" : ""}
            type="password"
            name="password1"
            autoComplete="new-password"
            enterKeyHint="next"
            placeholder="Password"
            required
            value={values.password1}
            onChange={(e) => {
              setSignupError(null);
              handleChange(e);
            }}
            aria-invalid={Boolean(signupError || errors.password1)}
            aria-describedby={activeError ? errorId : undefined}
          />
          <label htmlFor={password2Id} className="visually-hidden">
            Repeat password
          </label>
          <input
            id={password2Id}
            className={signupError || errors.password2 ? "error" : ""}
            type="password"
            name="password2"
            autoComplete="new-password"
            enterKeyHint="done"
            placeholder="Repeat password"
            required
            value={values.password2}
            onChange={(e) => {
              setSignupError(null);
              handleChange(e);
            }}
            aria-invalid={Boolean(signupError || errors.password2)}
            aria-describedby={activeError ? errorId : undefined}
          />
        </form>
        <div
          id={errorId}
          className="modal--validation-wrapper"
          role="alert"
          aria-live="polite"
        >
          {activeError && (
            <div className="flex">
              <ValidationIcon /> {activeError}
            </div>
          )}
        </div>
      </div>
      <div className="modal--controls flex flex-j-b">
        <GoogleAuth onHide={onHide} setError={setError} />
        <Button
          form="signup-form"
          type="submit"
          btnType="lg-modal"
          raised
          disabled={isLoading}
        >
          {isLoading ? "Signing up..." : "Sign Up"}
        </Button>
      </div>
      <p className="link-out tac">
        Already have an account?{" "}
        <Button
          btnType="sm-modal"
          onClick={() => {
            onLogin();
            reset();
          }}
        >
          Log in
        </Button>
      </p>
    </Modal>
  );
};

export default SignupModal;
