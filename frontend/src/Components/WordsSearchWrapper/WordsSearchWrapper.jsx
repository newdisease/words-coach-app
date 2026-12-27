import { lazy, Suspense, useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useApi, useFormValidation, useSpeechRecognition } from "../../Hooks";
import {
  changeCountOfWordsInDictionary,
  changeCountOfWordsInProgress,
  INC,
} from "../../Reducers/AuthSlice";
import { dictSetWord } from "../../Reducers/DictSlice";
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
import VoicePlug from "./VoicePlug";

import "./WordsSearchWrapper.scss";

const STATE_SUCCESS = "success";
const STATE_ERROR = "error";
const STATE_LOADING = "loading";
const STATE_VOICE = "voice";

const LazyEditTranslate = lazy(() => import("../Modals/EditTranslateModal"));

const AddToDictionaryButton = ({
  buttonAddState,
  addWordToDB,
  errorMessage,
  isAuthenticated,
}) => {
  const icons = {
    [STATE_SUCCESS]: {
      renderClass: "success",
      renderIcon: <CorrectIcon />,
    },
    [STATE_ERROR]: {
      renderClass: "error",
      renderIcon: <WrongIcon />,
    },
  };
  const { renderClass, renderIcon } = icons[buttonAddState] || {};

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
          disabled={!isAuthenticated || buttonAddState}
          onClick={addWordToDB}
        >
          {renderIcon || <AddDictionaryIcon />}
        </Button>
        {buttonErrorMsg && (
          <span className="btn-error-msg">{buttonErrorMsg}</span>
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

  const handleOnClikOrTapStart = () => {
    if (browserSupportsSpeechRecognition && !listening) {
      setPrevState(titleState);
      resetTranscript();
      if (startListening({ language: "en-US" })) {
        setTitleState(STATE_VOICE);
      }
    }
  };

  return (
    <form className="search-form" onSubmit={handleSubmit(getData)}>
      <div className="search-wrap">
        <div className="search">
          <input
            maxLength={16}
            type="text"
            name="expression"
            placeholder="Add a word..."
            value={values.expression}
            onChange={handleChange}
          />
          <Button
            className={joinClasses("voice-btn", listening && "active")}
            btnType="icon"
            onMouseDown={handleOnClikOrTapStart}
            onTouchStart={handleOnClikOrTapStart}
            disabled={
              !browserSupportsSpeechRecognition ||
              listening ||
              !isMicrophoneAvailable
            }
          >
            <MicIcon />
          </Button>
        </div>
        <Button
          className="translate"
          type="submit"
          disabled={Boolean(errors.expression)}
        >
          <TranslateIcon />
        </Button>
      </div>
      <p className="validation-msg">{errors.expression}</p>
    </form>
  );
};

const WordsSearchWrapper = () => {
  const [translatedWord, setTranslatedWord] = useState(null);
  const [buttonAddState, setButtonAddState] = useState(null);
  const [titleState, setTitleState] = useState(null);
  const [errorMessage, setErrorMessage] = useState(null);
  const [showTranslateModal, setShowTranslateModal] = useState(false);

  const { isAuthenticated } = useSelector((state) => state.user);
  const dispatch = useDispatch();
  const { request } = useApi();

  const { language, ukWord, enWord } = translatedWord || {};

  const addWordToDB = () => {
    setButtonAddState(STATE_LOADING);
    request("post", "dictionary/", { uk_word: ukWord, en_word: enWord })
      .then((data) => {
        setButtonAddState(STATE_SUCCESS);
        dispatch(changeCountOfWordsInProgress(INC));
        dispatch(changeCountOfWordsInDictionary(INC));
        dispatch(dictSetWord(data));
      })
      .catch((error) => {
        setButtonAddState(STATE_ERROR);
        setErrorMessage("This word already exists");
      });
  };

  const showResult = (titleState) => {
    switch (titleState) {
      case STATE_LOADING:
        return <Spinner spinnerSize="small" />;
      case STATE_SUCCESS:
        return (
          <>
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
                    >
                      <VolumeUpIcon />
                    </Button>
                  </>
                )
              }
              subtitle={
                <>
                  {language === "EN" ? (
                    <>🇬🇧&nbsp;&nbsp;{enWord}</>
                  ) : (
                    <>🇺🇦&nbsp;&nbsp;{ukWord}</>
                  )}{" "}
                  {buttonAddState === null && (
                    <>
                      <span>/</span>
                      <Button
                        btnType="link"
                        onClick={() => setShowTranslateModal(true)}
                        disabled={!isAuthenticated || buttonAddState !== null}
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
          </>
        );
      case STATE_ERROR:
        return (
          <>
            <Title />
            <Alert message={errorMessage} />
          </>
        );
      case STATE_VOICE:
        return <VoicePlug />;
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
      .catch((error) => {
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
      {showResult(titleState)}
      <WordsSearchForm
        getData={getData}
        translatedWord={translatedWord}
        titleState={titleState}
        setTitleState={setTitleState}
      />
      <Suspense fallback={<span>Loading...</span>}>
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
