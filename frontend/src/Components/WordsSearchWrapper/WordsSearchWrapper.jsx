import { lazy, Suspense, useEffect, useId, useState } from "react";
import {
  INC,
  useAppActions,
  useAppState,
} from "../../Context/AppContext";
import { useApi, useFormValidation, useSpeechRecognition } from "../../Hooks";
import { textToSpeech } from "../../Services/TextToSpeech";
import { validateExpression } from "../../Utils/validators";
import { Alert, Button, Spinner, Title } from "../Common";
import {
  AddDictionaryIcon,
  CorrectIcon,
  MicIcon,
  TranslateIcon,
  VolumeUpIcon,
  WrongIcon,
} from "../Common/Icons";
import { capitalizeFirstLetter, joinClasses } from "../Common/utils";

import "./WordsSearchWrapper.scss";

const STATE_SUCCESS = "success";
const STATE_ERROR = "error";
const STATE_LOADING = "loading";
const STATE_VOICE = "voice";

const LazyEditTranslate = lazy(() => import("../Modals/EditTranslateModal"));
const LazyVoicePlug = lazy(() => import("./VoicePlug"));

const AddToDictionaryButton = ({
  buttonAddState,
  addWordToDB,
  errorMessage,
  isAuthenticated,
}) => {
  const hintId = useId();
  const icons = {
    [STATE_SUCCESS]: {
      renderClass: "success",
      renderIcon: <CorrectIcon />,
      label: "Word added to dictionary",
    },
    [STATE_ERROR]: {
      renderClass: "error",
      renderIcon: <WrongIcon />,
      label: "Could not add word to dictionary",
    },
  };
  const { renderClass, renderIcon, label } = icons[buttonAddState] || {
    label: "Add word to dictionary",
  };

  let buttonErrorMsg;
  if (!isAuthenticated) {
    buttonErrorMsg = "You must be logged in to add a word";
  } else if (buttonAddState) {
    buttonErrorMsg = "Please, add another word";
  }

  return (
    <>
      <div className="add-word-icon-wrap flex">
        <Button
          className={joinClasses("icon-dark-blue add-word-button", renderClass)}
          btnType="circle"
          disabled={!isAuthenticated || Boolean(buttonAddState)}
          onClick={addWordToDB}
          aria-label={label}
          aria-describedby={buttonErrorMsg ? hintId : undefined}
        >
          {renderIcon || <AddDictionaryIcon />}
        </Button>
        {buttonErrorMsg && (
          <span id={hintId} className="btn-error-msg">
            {buttonErrorMsg}
          </span>
        )}
      </div>
      {buttonAddState === STATE_ERROR && <Alert message={errorMessage} />}
    </>
  );
};

const WordsSearchForm = ({
  getData,
  translatedWord,
  setTitleState,
  titleState,
}) => {
  const inputId = useId();
  const errorId = useId();
  const [prevState, setPrevState] = useState(null);
  const { values, errors, handleChange, setFieldValue, handleSubmit, reset } =
    useFormValidation({ expression: "" }, validateExpression);
  const {
    transcript,
    resetTranscript,
    listening,
    isMicrophoneAvailable,
    browserSupportsSpeechRecognition,
    startListening,
    stopListening,
  } = useSpeechRecognition();

  useEffect(() => {
    reset();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [translatedWord]);

  useEffect(() => {
    if (!listening) {
      stopListening();
      setTitleState(prevState);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [listening]);

  useEffect(() => {
    if (transcript) {
      setFieldValue("expression", transcript.toLowerCase());
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [transcript]);

  const handleVoiceToggle = () => {
    if (listening) {
      stopListening();
      return;
    }
    if (browserSupportsSpeechRecognition) {
      setPrevState(titleState);
      resetTranscript();
      if (startListening({ language: "en-US" })) {
        setTitleState(STATE_VOICE);
      }
    }
  };

  const hasError = Boolean(errors.expression);

  return (
    <search>
      <form
        className="search-form"
        onSubmit={handleSubmit(getData)}
        aria-label="Translate word"
        noValidate
      >
        <div className="search-wrap">
          <div className="search">
            <label htmlFor={inputId} className="visually-hidden">
              Word to translate (English or Ukrainian)
            </label>
            <input
              id={inputId}
              maxLength={16}
              type="search"
              name="expression"
              placeholder="Add a word..."
              autoComplete="off"
              spellCheck={false}
              enterKeyHint="search"
              value={values.expression}
              onChange={handleChange}
              aria-invalid={hasError}
              aria-describedby={hasError ? errorId : undefined}
            />
            <Button
              className={joinClasses("voice-btn", listening && "active")}
              btnType="icon"
              onClick={handleVoiceToggle}
              aria-label={listening ? "Stop voice input" : "Speak a word"}
              aria-pressed={listening}
              disabled={
                !browserSupportsSpeechRecognition || !isMicrophoneAvailable
              }
            >
              <MicIcon />
            </Button>
          </div>
          <Button
            className="translate"
            type="submit"
            disabled={hasError}
            aria-label="Translate word"
          >
            <TranslateIcon />
          </Button>
        </div>
        <p
          id={errorId}
          className="validation-msg"
          role="alert"
          aria-live="polite"
        >
          {errors.expression}
        </p>
      </form>
    </search>
  );
};

const WordsSearchWrapper = () => {
  const [translatedWord, setTranslatedWord] = useState(null);
  const [buttonAddState, setButtonAddState] = useState(null);
  const [titleState, setTitleState] = useState(null);
  const [errorMessage, setErrorMessage] = useState(null);
  const [showTranslateModal, setShowTranslateModal] = useState(false);

  const { isAuthenticated } = useAppState();
  const {
    changeCountOfWordsInProgress,
    changeCountOfWordsInDictionary,
    dictSetWord,
  } = useAppActions();
  const { request } = useApi();

  const { language, ukWord, enWord } = translatedWord || {};

  const addWordToDB = () => {
    setButtonAddState(STATE_LOADING);
    request("post", "dictionary/", { uk_word: ukWord, en_word: enWord })
      .then((data) => {
        setButtonAddState(STATE_SUCCESS);
        changeCountOfWordsInProgress(INC);
        changeCountOfWordsInDictionary(INC);
        dictSetWord(data);
      })
      .catch(() => {
        setButtonAddState(STATE_ERROR);
        setErrorMessage("This word already exists");
      });
  };

  const showResult = (currentTitleState) => {
    switch (currentTitleState) {
      case STATE_LOADING:
        return <Spinner spinnerSize="small" label="Translating word" />;
      case STATE_SUCCESS:
        return (
          <Title
            title={
              language === "EN" ? (
                capitalizeFirstLetter(ukWord)
              ) : (
                <>
                  {capitalizeFirstLetter(enWord)}{" "}
                  <Button
                    className="icon-blue"
                    btnType="icon"
                    onClick={() => textToSpeech(enWord)}
                    aria-label={`Pronounce ${enWord}`}
                  >
                    <VolumeUpIcon />
                  </Button>
                </>
              )
            }
            subtitle={
              <>
                {language === "EN" ? (
                  <>
                    <span aria-hidden="true">🇬🇧&nbsp;&nbsp;</span>
                    {enWord}
                  </>
                ) : (
                  <>
                    <span aria-hidden="true">🇺🇦&nbsp;&nbsp;</span>
                    {ukWord}
                  </>
                )}{" "}
                {buttonAddState === null && (
                  <>
                    <span aria-hidden="true">/</span>
                    <Button
                      btnType="link"
                      onClick={() => setShowTranslateModal(true)}
                      disabled={!isAuthenticated || buttonAddState !== null}
                      aria-label={`Edit translation for ${
                        language === "EN" ? enWord : ukWord
                      }`}
                    >
                      edit
                    </Button>
                  </>
                )}
              </>
            }
            className="main-title"
            childrenComponent={
              <AddToDictionaryButton
                buttonAddState={buttonAddState}
                addWordToDB={addWordToDB}
                errorMessage={errorMessage}
                isAuthenticated={isAuthenticated}
              />
            }
          />
        );
      case STATE_ERROR:
        return (
          <>
            <Title />
            <Alert message={errorMessage} />
          </>
        );
      case STATE_VOICE:
        return (
          <Suspense fallback={<Spinner spinnerSize="small" label="Listening" />}>
            <LazyVoicePlug />
          </Suspense>
        );
      default:
        return <Title />;
    }
  };

  const getTranstateWord = (expression) =>
    request("post", "translate/", { word: expression })
      .then((data) => {
        setTranslatedWord(data);
        setTitleState(STATE_SUCCESS);
      })
      .catch(() => {
        setErrorMessage("This language is not supported");
        setTitleState(STATE_ERROR);
      });

  const getData = ({ expression }) => {
    setButtonAddState(null);
    setErrorMessage(null);
    setTitleState(STATE_LOADING);
    getTranstateWord(expression.toLowerCase());
  };

  return (
    <>
      <div className="result-slot">{showResult(titleState)}</div>
      <WordsSearchForm
        getData={getData}
        translatedWord={translatedWord}
        titleState={titleState}
        setTitleState={setTitleState}
      />
      <Suspense fallback={null}>
        {showTranslateModal && (
          <LazyEditTranslate
            show={showTranslateModal}
            onHide={() => setShowTranslateModal(false)}
            translatedWord={translatedWord}
            setTranslatedWord={setTranslatedWord}
            language={language}
          />
        )}
      </Suspense>
    </>
  );
};

export default WordsSearchWrapper;
