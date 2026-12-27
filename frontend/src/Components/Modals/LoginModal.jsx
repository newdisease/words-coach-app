import { useState } from "react";
import { useFormValidation } from "../../Hooks";
import { validateLogin } from "../../Utils/validators";
import GoogleAuth from "../Auth/GoogleAuth";
import login from "../Auth/Login";
import { Button, Modal } from "../Common";
import { ValidationIcon } from "../Common/Icons";

const LoginModal = ({ show, onHide, onRegistrationClick }) => {
  const [error, setError] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const { values, errors, handleChange, handleSubmit, reset } =
    useFormValidation({ email: "", password: "" }, validateLogin);
  const firstValidationError = Object.values(errors)[0];

  const onSubmit = ({ email, password }) => {
    setError(null);
    setIsLoading(true);
    login(email, password)
      .then(() => {
        onHide();
        reset();
        setIsLoading(false);
      })
      .catch((error) => {
        setError("Invalid email or password");
        setIsLoading(false);
        throw error;
      });
  };

  return (
    <Modal show={show} onHide={onHide} title="Log in">
      <div>
        <form
          onSubmit={handleSubmit(onSubmit)}
          id="signup-form"
          disabled={isLoading}
          noValidate
        >
          <input
            className={error || errors.email ? "error" : ""}
            type="email"
            name="email"
            autoComplete="email"
            placeholder="Email"
            value={values.email}
            onChange={handleChange}
            onFocus={() => setError(null)}
            onBlur={() => setError(null)}
          />
          <input
            className={error || errors.password ? "error" : ""}
            type="password"
            name="password"
            autoComplete="current-password"
            placeholder="Password"
            value={values.password}
            onChange={handleChange}
            onFocus={() => setError(null)}
            onBlur={() => setError(null)}
          />
        </form>
        <div className="modal--validation-wrapper">
          {firstValidationError && (
            <div className="flex">
              <ValidationIcon /> {firstValidationError}
            </div>
          )}
          {error && (
            <div className="flex">
              <ValidationIcon /> {error}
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
          disabled={isLoading || Boolean(firstValidationError) || Boolean(error)}
        >
          Log In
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
