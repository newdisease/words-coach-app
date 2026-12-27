import { GoogleOAuthProvider, useGoogleLogin } from "@react-oauth/google";
import { useAppActions } from "../../Context/AppContext";
import { Button } from "../Common";
import { GoogleIcon } from "../Common/Icons";

function GoogleAuthButton({ onHide, setError }) {
  const { loginWithGoogle } = useAppActions();

  const login = useGoogleLogin({
    onSuccess: (tokenResponse) =>
      loginWithGoogle(tokenResponse.access_token)
        .then(() => {
          onHide();
        })
        .catch(() => {
          setError("This email is already in use");
        }),
  });

  return (
    <Button
      btnType="circle"
      onClick={() => login()}
      aria-label="Continue with Google"
    >
      <GoogleIcon />
    </Button>
  );
}

export default function GoogleAuth(props) {
  const clientId = process.env.REACT_APP_GOOGLE_CLIENT_ID;
  if (!clientId) return null;
  return (
    <GoogleOAuthProvider clientId={clientId}>
      <GoogleAuthButton {...props} />
    </GoogleOAuthProvider>
  );
}
