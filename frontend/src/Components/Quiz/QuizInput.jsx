import { useEffect, useId, useRef } from "react";
import { CheckIcon, CloseIcon } from "../Common/Icons";
import { COMPLETE, CORRECT, INCORRECT, IN_PROGRESS } from "./QuizConstants";

const ALLOWED_CHARS_REGEX = /^[а-яА-Яa-zA-Z\sіІїЇєЄґҐ`']*$/;

const QuizInput = ({
  value,
  onChange,
  amount,
  replyStatus,
  questionWord,
}) => {
  const inputId = useId();
  const inputRef = useRef(null);

  useEffect(() => {
    if (replyStatus === IN_PROGRESS) {
      inputRef.current?.focus();
    }
  }, [amount, replyStatus, questionWord]);

  const handleChange = (e) => {
    const nextValue = e.target.value;
    if (nextValue.length <= amount && ALLOWED_CHARS_REGEX.test(nextValue)) {
      onChange(nextValue);
    }
  };

  let statusClass = "";
  let statusIcon = null;
  if (replyStatus === CORRECT) {
    statusClass = "success";
    statusIcon = <CheckIcon />;
  } else if (replyStatus === INCORRECT) {
    statusClass = "error";
    statusIcon = <CloseIcon />;
  }

  return (
    <div className="expression-wrap flex">
      <div className={`expression-single ${statusClass}`}>
        <label htmlFor={inputId} className="visually-hidden">
          {`Type the translation for ${questionWord || "this word"} (${amount} letters)`}
        </label>
        <input
          ref={inputRef}
          id={inputId}
          name="quiz-answer"
          type="text"
          className="quiz-single-input"
          value={value}
          onChange={handleChange}
          maxLength={amount}
          autoComplete="off"
          autoCapitalize="none"
          spellCheck={false}
          enterKeyHint="done"
          readOnly={replyStatus !== IN_PROGRESS}
          hidden={replyStatus === COMPLETE}
          aria-invalid={replyStatus === INCORRECT}
        />
        <div className="quiz-slots" aria-hidden="true">
          {Array.from({ length: amount }, (_, i) => {
            const isActive =
              replyStatus === IN_PROGRESS &&
              i === Math.min(value.length, amount - 1);
            return (
              <span
                key={i}
                className={`quiz-slot ${value[i] ? "filled" : ""} ${
                  isActive ? "active" : ""
                } ${replyStatus === INCORRECT ? "error" : ""} ${
                  replyStatus === CORRECT ? "correct" : ""
                }`}
              >
                {value[i] || ""}
              </span>
            );
          })}
        </div>
      </div>
      {statusIcon && <div className={`icon ${statusClass}`}>{statusIcon}</div>}
    </div>
  );
};

export default QuizInput;
