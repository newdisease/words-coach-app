import { useId, useState } from "react";
import { useAppActions } from "../../Context/AppContext";
import { useFormValidation } from "../../Hooks";
import { validateLogin } from "../../Utils/validators";
import GoogleAuth from "../Auth/GoogleAuth";
import { Button, Modal } from "../Common";
import { ValidationIcon } from "../Common/Icons";

const LoginModal = ({ show, onHide, onRegistrationClick }) => {
  const { login } = useAppActions();
  const [error, setError] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const { values, errors, handleChange, handleSubmit, reset } =
    useFormValidation({ email: "", password: "" }, validateLogin);

  const emailId = useId();
  const passwordId = useId();
  const errorId = useId();

  const firstValidationError = Object.values(errors)[0];
  const activeError = firstValidationError || error;

  const onSubmit = ({ email, password }) => {
    setError(null);
    setIsLoading(true);
    login(email, password)
      .then(() => {
        onHide();
        reset();
        setIsLoading(false);
      })
      .catch(() => {
        setError("Invalid email or password");
        setIsLoading(false);
      });
  };

  return (
    <Modal show={show} onHide={onHide} title="Log in">
      <div>
        <form
          onSubmit={handleSubmit(onSubmit)}
          id="login-form"
          aria-label="Log in"
          noValidate
        >
          <label htmlFor={emailId} className="visually-hidden">
            Email address
          </label>
          <input
            id={emailId}
            className={error || errors.email ? "error" : ""}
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
              setError(null);
              handleChange(e);
            }}
            aria-invalid={Boolean(error || errors.email)}
            aria-describedby={activeError ? errorId : undefined}
          />
          <label htmlFor={passwordId} className="visually-hidden">
            Password
          </label>
          <input
            id={passwordId}
            className={error || errors.password ? "error" : ""}
            type="password"
            name="password"
            autoComplete="current-password"
            enterKeyHint="done"
            placeholder="Password"
            required
            value={values.password}
            onChange={(e) => {
              setError(null);
              handleChange(e);
            }}
            aria-invalid={Boolean(error || errors.password)}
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
          form="login-form"
          type="submit"
          btnType="lg-modal"
          raised
          disabled={isLoading}
        >
          {isLoading ? "Logging in..." : "Log In"}
        </Button>
      </div>
      <p className="link-out tac">
        Do not have an account?{" "}
        <Button
          btnType="sm-modal"
          onClick={() => {
            onRegistrationClick();
            reset();
          }}
        >
          Sign up
        </Button>
      </p>
    </Modal>
  );
};

export default LoginModal;
