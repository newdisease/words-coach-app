import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { DEC, useAppActions, useAppState } from "../../Context/AppContext";
import { useApi } from "../../Hooks";
import { Button, Spinner } from "../Common";
import { CorrectIcon, WrongIcon } from "../Common/Icons";
import { COMPLETE, CORRECT, INCORRECT, IN_PROGRESS } from "./QuizConstants";
import QuizInput from "./QuizInput";

import "./Quiz.scss";

const QuizButton = ({ replyStatus, onNext, onRestart, user }) => {
  if (replyStatus === IN_PROGRESS) {
    return (
      <Button type="submit" form="quiz-form" btnType="lg" raised>
        Check
      </Button>
    );
  }
  if (replyStatus === COMPLETE) {
    return (
      <Button
        btnType="lg"
        raised
        disabled={(user.words_in_progress ?? 0) < 10}
        onClick={onRestart}
      >
        Restart
      </Button>
    );
  }
  return (
    <Button btnType="lg" raised onClick={onNext}>
      Next
    </Button>
  );
};

const QuizProgress = ({ quizProgress, replyStatus }) => {
  const icons = {
    CORRECT: { renderClass: "success", renderIcon: <CorrectIcon /> },
    INCORRECT: { renderClass: "error", renderIcon: <WrongIcon /> },
  };
  const { renderClass, renderIcon } = icons[replyStatus] || {};

  return (
    <div
      className={`progress-wrap ${replyStatus === INCORRECT ? "error" : ""}`}
      style={{ "--num": quizProgress * 10 }}
      role="progressbar"
      aria-label="Quiz progress"
      aria-valuenow={quizProgress}
      aria-valuemin={0}
      aria-valuemax={10}
    >
      <div className="dot" aria-hidden="true" />
      <svg
        className={`circle ${replyStatus === COMPLETE ? "complete" : ""}`}
        viewBox="0 0 180 180"
        aria-hidden="true"
      >
        <circle cx="90" cy="90" r="85" />
      </svg>
      <div className="progress-content">
        <span>{quizProgress} / 10</span>
        <span
          className={`status-icon flex ${renderClass || ""}`}
          aria-hidden="true"
        >
          {renderIcon}
        </span>
      </div>
    </div>
  );
};

const WordForQuestion = ({ word, replyStatus, isLoading }) => {
  if (!word) {
    return null;
  }
  const { wordForCheck, wordForQuestion } = word;
  return (
    <div className="question-word-wrap flex flex-j-b">
      <p className="question-word-top">
        {replyStatus === INCORRECT && wordForQuestion}
      </p>
      <p className="question-word-bottom">
        {isLoading ? (
          <Spinner spinnerSize="x-small" label="Loading quiz word" />
        ) : (
          <>{replyStatus !== INCORRECT ? wordForQuestion : wordForCheck}</>
        )}
      </p>
    </div>
  );
};

const QuizResult = ({ score }) => (
  <div className="quiz-result" role="status" aria-live="polite">
    <p className="result-text">
      You have got <br />{" "}
      <span className="result-score">{score} correct</span> answers
    </p>
  </div>
);

const QuizWrapper = () => {
  const [quiz, setQuiz] = useState([]);
  const [index, setIndex] = useState(0);
  const [quizProgress, setQuizProgress] = useState(0);
  const [replyStatus, setReplyStatus] = useState(IN_PROGRESS);
  const [word, setWord] = useState({});
  const [score, setScore] = useState(0);
  const [answer, setAnswer] = useState("");
  const { user, isAuthenticated } = useAppState();
  const { changeCountOfWordsInProgress } = useAppActions();
  const { request, isLoading, clearError } = useApi();

  const navigate = useNavigate();

  useEffect(() => {
    if (quiz.length > 0) return;
    if (isAuthenticated && Object.keys(user).length === 0) return;
    clearError();
    if ((user.words_in_progress ?? 0) < 10) {
      navigate("/", { replace: true });
    } else {
      request("get", "quiz")
        .then((data) => setQuiz(data))
        .catch(() => {});
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [quiz.length, isAuthenticated, user]);

  useEffect(() => {
    if (index < 10) {
      const task = quiz[index] || {};
      setWord(
        Math.floor(Math.random() * 2)
          ? {
              wordForQuestion: task.uk_word,
              wordForCheck: task.en_word,
            }
          : {
              wordForQuestion: task.en_word,
              wordForCheck: task.uk_word,
            }
      );
    } else {
      setReplyStatus(COMPLETE);
    }
  }, [index, quiz]);

  const onNext = useCallback((e) => {
    if (e) e.preventDefault();
    setIndex((prevIndex) => prevIndex + 1);
    setAnswer("");
    setReplyStatus(IN_PROGRESS);
  }, []);

  useEffect(() => {
    if (replyStatus === CORRECT || replyStatus === INCORRECT) {
      const handleKeyDown = (e) => {
        if (e.key === "Enter") {
          onNext(e);
        }
      };
      document.addEventListener("keydown", handleKeyDown);
      return () => {
        document.removeEventListener("keydown", handleKeyDown);
      };
    }
    return undefined;
  }, [replyStatus, onNext]);

  const onUpdateItem = (id) => {
    request("patch", `/dictionary/${id}/`, {
      progress: quiz[index].progress + 1,
    })
      .then((data) => {
        if (data.progress > 2) {
          changeCountOfWordsInProgress(DEC);
        }
      })
      .catch(() => {});
  };

  const onSubmit = (e) => {
    e.preventDefault();
    if (replyStatus !== IN_PROGRESS || !word.wordForCheck) return;
    if (answer.trim().toLowerCase() === word.wordForCheck.toLowerCase()) {
      setScore((prev) => prev + 1);
      setReplyStatus(CORRECT);
      onUpdateItem(quiz[index].id);
    } else {
      setReplyStatus(INCORRECT);
    }
    setQuizProgress((prev) => prev + 1);
  };

  const onRestart = (e) => {
    e.preventDefault();
    setQuiz([]);
    setIndex(0);
    setQuizProgress(0);
    setReplyStatus(IN_PROGRESS);
    setScore(0);
    setAnswer("");
  };

  return (
    <>
      <div>
        <QuizProgress quizProgress={quizProgress} replyStatus={replyStatus} />
        <p className="visually-hidden" role="status" aria-live="polite">
          {replyStatus === CORRECT && "Correct answer!"}
          {replyStatus === INCORRECT &&
            `Incorrect. The right answer is ${word.wordForCheck}.`}
        </p>
        {replyStatus === COMPLETE ? (
          <QuizResult score={score} />
        ) : (
          <>
            <WordForQuestion
              word={word}
              replyStatus={replyStatus}
              isLoading={isLoading}
            />
            {word.wordForCheck ? (
              <form
                id="quiz-form"
                className="quiz-form flex flex-j-b"
                onSubmit={onSubmit}
                aria-label="Quiz answer"
              >
                <QuizInput
                  value={answer}
                  onChange={setAnswer}
                  amount={word.wordForCheck.length}
                  replyStatus={replyStatus}
                  questionWord={word.wordForQuestion}
                />
              </form>
            ) : (
              <div className="quiz-form" aria-hidden="true" />
            )}
          </>
        )}
      </div>
      <QuizButton
        replyStatus={replyStatus}
        onNext={onNext}
        onRestart={onRestart}
        user={user}
      />
    </>
  );
};

export default QuizWrapper;
