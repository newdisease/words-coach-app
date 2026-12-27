import { api, setAuthToken } from "../../Services/api";
import { loginUnsetUser } from "../../Reducers/AuthSlice";
import { dictResetWords } from "../../Reducers/DictSlice";
import { store } from "../../Store";

const logout = () => {
  localStorage.removeItem("authTokens");
  store.dispatch(loginUnsetUser());
  store.dispatch(dictResetWords());

  api
    .post("accounts/logout/")
    .then(() => {
      setAuthToken(null);
    })
    .catch((error) => {
      setAuthToken(null);
      throw error;
    });
};

export default logout;
