import { lazy, Suspense, useEffect } from "react";
import { Route, Routes, useLocation } from "react-router-dom";
import { AppProvider } from "../Context/AppContext";
import { Spinner } from "./Common";
import Header from "./Header/Header";
import InteractiveBackground from "./InteractiveBackground";
import MainPage from "./Pages/MainPage";

const DictionaryPage = lazy(() => import("./Pages/DictionaryPage"));
const QuizPage = lazy(() => import("./Pages/QuizPage"));
const ErrorPage = lazy(() => import("./Pages/ErrorPage"));

const ROUTE_TITLES = {
  "/": "Words Coach App — Learn English & Ukrainian Vocabulary",
  "/dictionary": "My Dictionary — Words Coach App",
  "/quiz": "Vocabulary Quiz — Words Coach App",
};

function RouteMetadata() {
  const { pathname } = useLocation();

  useEffect(() => {
    document.title =
      ROUTE_TITLES[pathname] || "Page Not Found — Words Coach App";
  }, [pathname]);

  return null;
}

function App() {
  return (
    <AppProvider>
      <RouteMetadata />
      <InteractiveBackground />
      <div className="app">
        <a href="#main-content" className="skip-link">
          Skip to main content
        </a>
        <Header />
        <main id="main-content" tabIndex={-1}>
          <Suspense
            fallback={
              <div className="route-loading">
                <Spinner spinnerSize="medium" label="Loading page" />
              </div>
            }
          >
            <Routes>
              <Route path="/" element={<MainPage />} />
              <Route path="/dictionary" element={<DictionaryPage />} />
              <Route path="/quiz" element={<QuizPage />} />
              <Route path="*" element={<ErrorPage />} />
            </Routes>
          </Suspense>
        </main>
      </div>
    </AppProvider>
  );
}

export default App;
