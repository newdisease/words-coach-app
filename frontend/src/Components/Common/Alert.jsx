import { useCallback, useEffect, useRef, useState } from "react";
import { Button } from "../Common";
import { CloseIcon } from "./Icons";
import { joinClasses } from "./utils";
import "./Alert.scss";

const Alert = ({ message, timer = 5000 }) => {
  const [isVisible, setIsVisible] = useState(true);
  const [isClosing, setIsClosing] = useState(false);
  const hideTimerRef = useRef(null);

  const onClose = useCallback(() => {
    setIsClosing(true);
    window.clearTimeout(hideTimerRef.current);
    hideTimerRef.current = window.setTimeout(() => {
      setIsVisible(false);
    }, 500);
  }, []);

  useEffect(() => {
    setIsVisible(true);
    setIsClosing(false);
    const autoCloseTimer = window.setTimeout(() => {
      onClose();
    }, Math.max(timer - 500, 0));

    return () => {
      window.clearTimeout(autoCloseTimer);
      window.clearTimeout(hideTimerRef.current);
    };
  }, [message, timer, onClose]);

  if (!isVisible) return null;

  return (
    <div
      className={joinClasses("alert", isClosing && "deleted")}
      role="alert"
      aria-live="assertive"
      aria-atomic="true"
    >
      <div className="alert--content flex flex-j-b">
        <div className="alert--message">{message}</div>
        <div className="alert--close">
          <Button
            className="icon-blue"
            onClick={onClose}
            btnType="icon"
            aria-label="Dismiss notification"
          >
            <CloseIcon />
          </Button>
        </div>
      </div>
      <div className="alert--progress" aria-hidden="true">
        <span
          className="colorized-line"
          style={{
            "--sec": `${timer / 1000}s`,
          }}
        />
      </div>
    </div>
  );
};

export default Alert;
