import { joinClasses } from "./utils";
import "./Spinner.scss";

const Spinner = ({ spinnerSize = "medium", label = "Loading" }) => {
  return (
    <progress
      className={joinClasses("loading-spinner", `loading-spinner--${spinnerSize}`)}
      aria-label={label}
    />
  );
};

export default Spinner;
