import { api, setAuthToken } from "../../Services/api";
import { store } from "../../Store";
import {
  loginSetToken,
  loginSetUser,
  loginUnsetUser,
} from "../../Reducers/AuthSlice";

const login = (email, password) =>
  api
    .post("accounts/login/", { email, password })
    .then((data) => {
      const token = data.key;
      store.dispatch(loginSetToken(token));
      localStorage.setItem("authTokens", token);
      setAuthToken(token);
      api
        .get("accounts/user/")
        .then((userData) => {
          store.dispatch(loginSetUser(userData));
        })
        .catch((error) => {
          setAuthToken(null);
          store.dispatch(loginUnsetUser());
          localStorage.removeItem("authTokens");
          throw error;
        });
    })
    .catch((error) => {
      throw error;
    });

export default login;
