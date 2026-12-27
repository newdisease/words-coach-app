import { useGoogleLogin } from "@react-oauth/google";
import { api, setAuthToken } from "../../Services/api";
import { store } from "../../Store";
import { Button } from "../Common";
import { GoogleIcon } from "../Common/Icons";
import {
  loginSetToken,
  loginSetUser,
  loginUnsetUser,
} from "../../Reducers/AuthSlice";

function GoogleAuthButton({ onHide, setError }) {
  const login = useGoogleLogin({
    onSuccess: (tokenResponse) =>
      api
        .post("accounts/google/", {
          access_token: tokenResponse["access_token"],
        })
        .then((data) => {
          const token = data.key;
          store.dispatch(loginSetToken(token));
          localStorage.setItem("authTokens", token);
          setAuthToken(token);
          api
            .get("accounts/user/")
            .then((userData) => {
              store.dispatch(loginSetUser(userData));
              onHide();
            })
            .catch((error) => {
              setAuthToken(null);
              store.dispatch(loginUnsetUser());
              localStorage.removeItem("authTokens");
            });
        })
        .catch((error) => {
          setError("This email is already in use");
        }),
  });

  return (
    <Button btnType="circle" onClick={() => login()}>
      <GoogleIcon />
    </Button>
  );
}

export default function GoogleAuth(props) {
  if (!process.env.REACT_APP_GOOGLE_CLIENT_ID) return null;
  return <GoogleAuthButton {...props} />;
}
