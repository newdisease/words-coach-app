import { useNavigate } from "react-router-dom";
import { joinClasses } from "./utils";
import "./Button.scss";

const Button = ({
  children,
  onClick,
  className,
  raised,
  outline,
  btnType,
  type = "button",
  linkTo,
  bubbleCount,
  ...props
}) => {
  const navigate = useNavigate();

  return (
    <button
      onClick={linkTo ? () => navigate(linkTo) : onClick}
      className={joinClasses(
        "button",
        className,
        raised && "button-raised",
        outline && "button-outline",
        btnType && `button--${btnType}`
      )}
      type={type}
      {...props}
    >
      {(bubbleCount || bubbleCount === 0) && (
        <span className="bubble">
          <span>{bubbleCount}</span>
        </span>
      )}
      {children}
    </button>
  );
};

export default Button;
