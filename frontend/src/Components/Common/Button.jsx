import { Link } from "react-router-dom";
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
  disabled,
  ...props
}) => {
  const classes = joinClasses(
    "button",
    className,
    raised && "button-raised",
    outline && "button-outline",
    btnType && `button--${btnType}`
  );

  const content = (
    <>
      {(bubbleCount || bubbleCount === 0) && (
        <span className="bubble" aria-hidden="true">
          <span>{bubbleCount}</span>
        </span>
      )}
      {children}
    </>
  );

  if (linkTo && !disabled) {
    return (
      <Link to={linkTo} className={classes} onClick={onClick} {...props}>
        {content}
      </Link>
    );
  }

  return (
    <button
      onClick={onClick}
      className={classes}
      type={type}
      disabled={disabled}
      {...props}
    >
      {content}
    </button>
  );
};

export default Button;
