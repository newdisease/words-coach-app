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
  const { values, errors, handleChange, handleSubmit, reset } =
    useFormValidation({ expression: "" }, validateExpression);

  let wordKey;
  if (language === "EN") {
    wordKey = "ukWord";
  } else {
    wordKey = "enWord";
  }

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
      <form id="editword-form" onSubmit={handleSubmit(onSubmit)}>
        <input
          className={errors.expression ? "error" : ""}
          type="text"
          name="expression"
          placeholder="Your translation"
          value={values.expression}
          onChange={handleChange}
        />
      </form>
      <div className="modal--validation-wrapper">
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
