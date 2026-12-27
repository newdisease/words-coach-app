import { useState } from "react";
import { useFormValidation } from "../../Hooks";
import { api } from "../../Services/api";
import { validateSignup } from "../../Utils/validators";
import GoogleAuth from "../Auth/GoogleAuth";
import login from "../Auth/Login";
import { Button, Modal } from "../Common";
import { ValidationIcon } from "../Common/Icons";

const SignupModal = ({ show, onHide, onLogin }) => {
  const [isLoading, setIsLoading] = useState(false);
  const [signupError, setSignupError] = useState(null);
  const [error, setError] = useState(null);

  const { values, errors, handleChange, handleSubmit, reset } =
    useFormValidation({ email: "", password1: "", password2: "" }, validateSignup);

  const firstValidationError = Object.values(errors)[0];

  const onSubmit = ({ email, password1, password2 }) => {
    setIsLoading(true);
    api
      .post("accounts/registration/", { email, password1, password2 })
      .then(() => {
        login(email, password1)
          .then(() => {
            onHide();
            reset();
            setIsLoading(false);
          })
          .catch((error) => {
            setIsLoading(false);
            throw error;
          });
      })
      .catch((error) => {
        const errorEmail = error.response?.data?.email;
        const errorPassword = error.response?.data?.password1;
        if (errorEmail) {
          setSignupError("email already exists");
        }
        if (errorPassword) {
          setSignupError("too common password");
        }
        setIsLoading(false);
        throw error;
      });
  };

  return (
    <Modal show={show} onHide={onHide} title="Sign up">
      <div>
        <form
          onSubmit={handleSubmit(onSubmit)}
          id="login-form"
          disabled={isLoading}
          noValidate
        >
          <input
            className={signupError || errors.email ? "error" : ""}
            type="email"
            name="email"
            autoComplete="email"
            placeholder="Email"
            value={values.email}
            onChange={handleChange}
            onFocus={() => {
              setSignupError(null);
              setError(null);
            }}
            onBlur={() => setSignupError(null)}
          />
          <input
            className={signupError || errors.password1 ? "error" : ""}
            type="password"
            name="password1"
            autoComplete="new-password"
            placeholder="Password"
            value={values.password1}
            onChange={handleChange}
            onFocus={() => {
              setSignupError(null);
            }}
            onBlur={() => setSignupError(null)}
          />
          <input
            className={signupError || errors.password2 ? "error" : ""}
            type="password"
            name="password2"
            autoComplete="new-password"
            placeholder="Repeat password"
            value={values.password2}
            onChange={handleChange}
            onFocus={() => {
              setSignupError(null);
            }}
            onBlur={() => setSignupError(null)}
          />
        </form>
        <div className="modal--validation-wrapper">
          {firstValidationError && (
            <div className="flex">
              <ValidationIcon /> {firstValidationError}
            </div>
          )}
          {signupError && (
            <div className="flex">
              <ValidationIcon /> {signupError}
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
          form="login-form"
          type="submit"
          btnType="lg-modal"
          raised
          disabled={
            isLoading || Boolean(firstValidationError) || Boolean(signupError)
          }
        >
          Sign Up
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
