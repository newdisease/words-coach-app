import { joinClasses } from "./utils";
import "./Spinner.scss";

const Spinner = ({ spinnerSize = "medium", label = "Loading" }) => {
  return (
    <span
      className={joinClasses(
        "loading-spinner",
        `loading-spinner--${spinnerSize}`
      )}
      role="progressbar"
      aria-label={label}
    />
  );
};

export default Spinner;
