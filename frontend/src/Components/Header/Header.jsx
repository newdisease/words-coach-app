import { lazy, Suspense, useState } from "react";
import { Link, useMatch } from "react-router-dom";
import { useAppActions, useAppState } from "../../Context/AppContext";
import { Button } from "../Common";
import { DictionaryIcon, LogOutIcon, UserIcon } from "../Common/Icons";
import "./Header.scss";

const LazyLogin = lazy(() => import("../Modals/LoginModal"));
const LazySignup = lazy(() => import("../Modals/SignupModal"));

const Header = () => {
  const { user, isAuthenticated } = useAppState();
  const { logout } = useAppActions();
  const [modalAuthShow, setModalAuthShow] = useState(false);
  const [modalRegistrationShow, setModalRegistrationShow] = useState(false);
  const isMainPageRoute = useMatch("/");

  const wordsInProgress = user.words_in_progress;
  const dictionaryLabel = isAuthenticated
    ? typeof wordsInProgress === "number"
      ? `My dictionary (${wordsInProgress} words in progress)`
      : "My dictionary"
    : "My dictionary (log in required)";

  return (
    <header>
      <nav aria-label="Primary">
        <ul className="nav">
          <li>
            <Button
              linkTo="/dictionary"
              disabled={!isAuthenticated}
              btnType="bubble"
              bubbleCount={isAuthenticated ? wordsInProgress : undefined}
              aria-label={dictionaryLabel}
            >
              <DictionaryIcon />
            </Button>
          </li>
          <li>
            {isMainPageRoute ? (
              <span className="nav--logo" aria-label="Words Coach App">
                WCA
              </span>
            ) : (
              <Link
                className="nav--logo"
                to="/"
                aria-label="Words Coach App — Home"
              >
                WCA
              </Link>
            )}
          </li>
          <li>
            {!isAuthenticated ? (
              <Button
                btnType="icon"
                onClick={() => setModalAuthShow(true)}
                aria-label="Log in"
              >
                <UserIcon />
              </Button>
            ) : (
              <Button
                onClick={() => {
                  logout().catch(() => {});
                }}
                btnType="icon"
                aria-label="Log out"
              >
                <LogOutIcon />
              </Button>
            )}
          </li>
        </ul>
      </nav>

      <Suspense fallback={null}>
        {modalRegistrationShow && (
          <LazySignup
            show={modalRegistrationShow}
            onHide={() => setModalRegistrationShow(false)}
            onLogin={() => {
              setModalRegistrationShow(false);
              setModalAuthShow(true);
            }}
          />
        )}

        {modalAuthShow && (
          <LazyLogin
            show={modalAuthShow}
            onHide={() => setModalAuthShow(false)}
            onRegistrationClick={() => {
              setModalRegistrationShow(true);
              setModalAuthShow(false);
            }}
          />
        )}
      </Suspense>
    </header>
  );
};

export default Header;
