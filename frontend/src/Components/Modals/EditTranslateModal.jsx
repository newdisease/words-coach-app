import { useId } from "react";
import { useFormValidation } from "../../Hooks";
import { validateExpression } from "../../Utils/validators";
import { Button, Modal } from "../Common";
import { ValidationIcon } from "../Common/Icons";
import { capitalizeFirstLetter } from "../Common/utils";

const EditTranslateModal = ({
  show,
  onHide,
  translatedWord,
  setTranslatedWord,
  language,
}) => {
  const inputId = useId();
  const errorId = useId();
  const { values, errors, handleChange, handleSubmit, reset } =
    useFormValidation({ expression: "" }, validateExpression);

  const wordKey = language === "EN" ? "ukWord" : "enWord";

  const onSubmit = ({ expression }) => {
    setTranslatedWord({
      ...translatedWord,
      [wordKey]: capitalizeFirstLetter(expression.toLowerCase()),
    });
    reset();
    onHide();
  };

  return (
    <Modal show={show} onHide={onHide} title="Edit Word">
      <div className="initial-word tac">{translatedWord[wordKey]}</div>
      <form
        id="editword-form"
        onSubmit={handleSubmit(onSubmit)}
        aria-label="Edit translation"
        noValidate
      >
        <label htmlFor={inputId} className="visually-hidden">
          Your custom translation
        </label>
        <input
          id={inputId}
          className={errors.expression ? "error" : ""}
          type="text"
          name="expression"
          placeholder="Your translation"
          enterKeyHint="done"
          required
          value={values.expression}
          onChange={handleChange}
          aria-invalid={Boolean(errors.expression)}
          aria-describedby={errors.expression ? errorId : undefined}
        />
      </form>
      <div
        id={errorId}
        className="modal--validation-wrapper"
        role="alert"
        aria-live="polite"
      >
        {errors.expression && (
          <div className="flex">
            <ValidationIcon /> {errors.expression}
          </div>
        )}
      </div>
      <div className="modal--controls tac">
        <Button
          form="editword-form"
          type="submit"
          btnType="lg-modal"
          raised
          disabled={Boolean(errors.expression)}
        >
          Apply
        </Button>
      </div>
    </Modal>
  );
};

export default EditTranslateModal;
