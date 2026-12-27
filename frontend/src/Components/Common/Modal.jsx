import { useEffect, useId, useRef } from "react";
import { CloseIcon } from "./Icons";
import { Button } from "../Common";

import "./Modal.scss";

const Modal = ({ children, show, onHide, title = "Log in" }) => {
  const dialogRef = useRef(null);
  const titleId = useId();

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (show) {
      if (!dialog.open) {
        dialog.showModal();
      }
    } else if (dialog.open) {
      dialog.close();
    }
  }, [show]);

  if (!show) {
    return null;
  }

  const handleBackdropClick = (e) => {
    if (e.target === dialogRef.current) {
      onHide();
    }
  };

  return (
    <dialog
      ref={dialogRef}
      className="modal"
      aria-labelledby={titleId}
      onCancel={(e) => {
        e.preventDefault();
        onHide();
      }}
      onClick={handleBackdropClick}
    >
      <div className="modal--content">
        <div className="modal--close">
          <Button
            className="icon-black"
            onClick={onHide}
            btnType="close-btn"
            aria-label={`Close ${title} dialog`}
          >
            <CloseIcon />
          </Button>
        </div>
        <h2 id={titleId} className="modal--title tac">
          {title}
        </h2>
        <div className="modal--body flex flex-j-b">{children}</div>
      </div>
    </dialog>
  );
};

export default Modal;
