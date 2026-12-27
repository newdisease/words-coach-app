import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useReducer,
} from "react";
import { api, setAuthToken } from "../Services/api";

export const INC = "inc";
export const DEC = "dec";

const AUTH_STORAGE_KEY = "authTokens";

function getInitialAuthState() {
  const token = localStorage.getItem(AUTH_STORAGE_KEY);
  if (token) {
    setAuthToken(token);
    return {
      isAuthenticated: true,
      token,
      user: {},
    };
  }
  return {
    isAuthenticated: false,
    token: null,
    user: {},
  };
}

function appReducer(state, action) {
  switch (action.type) {
    case "LOGIN_SET_TOKEN":
      return {
        ...state,
        token: action.payload,
        isAuthenticated: true,
      };
    case "LOGIN_SET_USER":
      return {
        ...state,
        user: action.payload,
      };
    case "LOGIN_UNSET_USER":
      return {
        ...state,
        isAuthenticated: false,
        user: {},
        token: null,
      };
    case "CHANGE_WORDS_IN_PROGRESS": {
      const delta = action.payload === INC ? 1 : action.payload === DEC ? -1 : 0;
      return {
        ...state,
        user: {
          ...state.user,
          words_in_progress: (state.user.words_in_progress || 0) + delta,
        },
      };
    }
    case "CHANGE_WORDS_IN_DICTIONARY": {
      const delta = action.payload === INC ? 1 : action.payload === DEC ? -1 : 0;
      return {
        ...state,
        user: {
          ...state.user,
          words_in_dictionary: (state.user.words_in_dictionary || 0) + delta,
        },
      };
    }
    case "ADD_WORDS_FROM_COLLECTION":
      return {
        ...state,
        user: {
          ...state.user,
          words_in_dictionary:
            (state.user.words_in_dictionary || 0) + action.payload,
          words_in_progress:
            (state.user.words_in_progress || 0) + action.payload,
        },
      };
    case "REMOVE_WORDS_FROM_COLLECTION_DICT":
      return {
        ...state,
        user: {
          ...state.user,
          words_in_dictionary:
            (state.user.words_in_dictionary || 0) - action.payload,
        },
      };
    case "REMOVE_WORDS_FROM_COLLECTION_PROGRESS":
      return {
        ...state,
        user: {
          ...state.user,
          words_in_progress:
            (state.user.words_in_progress || 0) - action.payload,
        },
      };
    case "DICT_SET_WORD":
      return {
        ...state,
        addedWords: [...state.addedWords, action.payload],
      };
    case "DICT_UNSET_WORD":
      return {
        ...state,
        addedWords: state.addedWords.filter(
          (item) => item.id !== action.payload
        ),
      };
    case "DICT_RESET_WORDS":
      return {
        ...state,
        addedWords: [],
      };
    case "DICT_SET_WORDS_FROM_COLLECTION":
      return {
        ...state,
        wordsFromAddedCollections: [
          ...state.wordsFromAddedCollections,
          action.payload,
        ],
      };
    case "DICT_UNSET_WORD_FROM_COLLECTION":
      return {
        ...state,
        wordsFromAddedCollections: state.wordsFromAddedCollections.filter(
          (item) => item.set_of_words !== action.payload
        ),
      };
    default:
      return state;
  }
}

const AppStateContext = createContext(null);
const AppActionsContext = createContext(null);

export function AppProvider({ children }) {
  const [state, dispatch] = useReducer(appReducer, undefined, () => ({
    ...getInitialAuthState(),
    addedWords: [],
    wordsFromAddedCollections: [],
  }));

  useEffect(() => {
    const token = localStorage.getItem(AUTH_STORAGE_KEY);
    if (!token) return;

    setAuthToken(token);
    api
      .get("/accounts/user/")
      .then((userData) => {
        dispatch({ type: "LOGIN_SET_USER", payload: userData });
      })
      .catch(() => {
        setAuthToken(null);
        localStorage.removeItem(AUTH_STORAGE_KEY);
        dispatch({ type: "LOGIN_UNSET_USER" });
      });
  }, []);

  const authenticateWithToken = useCallback(async (token) => {
    dispatch({ type: "LOGIN_SET_TOKEN", payload: token });
    localStorage.setItem(AUTH_STORAGE_KEY, token);
    setAuthToken(token);
    try {
      const userData = await api.get("accounts/user/");
      dispatch({ type: "LOGIN_SET_USER", payload: userData });
      return userData;
    } catch (error) {
      setAuthToken(null);
      localStorage.removeItem(AUTH_STORAGE_KEY);
      dispatch({ type: "LOGIN_UNSET_USER" });
      throw error;
    }
  }, []);

  const login = useCallback(
    async (email, password) => {
      const data = await api.post("accounts/login/", { email, password });
      return authenticateWithToken(data.key);
    },
    [authenticateWithToken]
  );

  const loginWithGoogle = useCallback(
    async (accessToken) => {
      const data = await api.post("accounts/google/", {
        access_token: accessToken,
      });
      return authenticateWithToken(data.key);
    },
    [authenticateWithToken]
  );

  const logout = useCallback(() => {
    localStorage.removeItem(AUTH_STORAGE_KEY);
    dispatch({ type: "LOGIN_UNSET_USER" });
    dispatch({ type: "DICT_RESET_WORDS" });

    return api
      .post("accounts/logout/")
      .then(() => {
        setAuthToken(null);
      })
      .catch((error) => {
        setAuthToken(null);
        throw error;
      });
  }, []);

  const actions = useMemo(
    () => ({
      login,
      loginWithGoogle,
      logout,
      changeCountOfWordsInProgress: (dir) =>
        dispatch({ type: "CHANGE_WORDS_IN_PROGRESS", payload: dir }),
      changeCountOfWordsInDictionary: (dir) =>
        dispatch({ type: "CHANGE_WORDS_IN_DICTIONARY", payload: dir }),
      addWordsFromCollection: (count) =>
        dispatch({ type: "ADD_WORDS_FROM_COLLECTION", payload: count }),
      removeWordsFromCollectionInDict: (count) =>
        dispatch({ type: "REMOVE_WORDS_FROM_COLLECTION_DICT", payload: count }),
      removeWordsFromCollectionInProgress: (count) =>
        dispatch({
          type: "REMOVE_WORDS_FROM_COLLECTION_PROGRESS",
          payload: count,
        }),
      dictSetWord: (word) => dispatch({ type: "DICT_SET_WORD", payload: word }),
      dictUnsetWord: (id) => dispatch({ type: "DICT_UNSET_WORD", payload: id }),
      dictResetWords: () => dispatch({ type: "DICT_RESET_WORDS" }),
      dictSetWordsFromCollection: (payload) =>
        dispatch({ type: "DICT_SET_WORDS_FROM_COLLECTION", payload }),
      dictUnsetWordFromCollection: (setOfWords) =>
        dispatch({
          type: "DICT_UNSET_WORD_FROM_COLLECTION",
          payload: setOfWords,
        }),
    }),
    [login, loginWithGoogle, logout]
  );

  return (
    <AppStateContext.Provider value={state}>
      <AppActionsContext.Provider value={actions}>
        {children}
      </AppActionsContext.Provider>
    </AppStateContext.Provider>
  );
}

export function useAppState() {
  const ctx = useContext(AppStateContext);
  if (!ctx) {
    throw new Error("useAppState must be used within AppProvider");
  }
  return ctx;
}

export function useAppActions() {
  const ctx = useContext(AppActionsContext);
  if (!ctx) {
    throw new Error("useAppActions must be used within AppProvider");
  }
  return ctx;
}
