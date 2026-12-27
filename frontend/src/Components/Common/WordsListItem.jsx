import { useEffect, useRef, useState } from "react";
import { textToSpeech } from "../../Services/TextToSpeech.js";
import { Button } from "../Common";
import { ResetIcon, TrashIcon, VolumeUpIcon } from "./Icons";
import { capitalizeFirstLetter, joinClasses } from "./utils";

import "./WordsListItem.scss";

const MAX_PROGRESS = 3;

const WordsListItem = ({
  item,
  onDeleteItem,
  onUpdateItem,
  isLoading,
  isProgress,
  isBlue,
}) => {
  const { id, en_word, uk_word, progress, itemTitle } = item;
  const [isDeleting, setIsDeleting] = useState(false);
  const deleteTimerRef = useRef(null);

  useEffect(() => {
    return () => {
      window.clearTimeout(deleteTimerRef.current);
    };
  }, []);

  const displayName = en_word || itemTitle;

  const handleDeleteClick = () => {
    setIsDeleting(true);
    deleteTimerRef.current = window.setTimeout(() => {
      onDeleteItem(id);
    }, 300);
  };

  return (
    <li
      className={joinClasses(
        "flex flex-j-b item-wrapper",
        isBlue && "item-wrapper-blue",
        isDeleting && "deleted"
      )}
    >
      <div className="item">
        <p className="item-title">
          {en_word ? (
            <>
              {capitalizeFirstLetter(en_word)}{" "}
              <Button
                className="voice"
                btnType="icon"
                onClick={() => textToSpeech(en_word)}
                aria-label={`Pronounce ${en_word}`}
              >
                <VolumeUpIcon />
              </Button>
            </>
          ) : (
            capitalizeFirstLetter(itemTitle)
          )}
        </p>
        <p className="item-content">{uk_word || "collection"}</p>
      </div>
      <div className="flex controls-wrapper">
        {isProgress && progress >= 0 && (
          <div className="flex item-progress">
            <div className="flex item-progress-bar" aria-hidden="true">
              {[...Array(MAX_PROGRESS)].map((_, key) => (
                <span
                  className={joinClasses(
                    "dot",
                    key + 1 > progress && "dot-grey",
                    progress === MAX_PROGRESS && "dot-blue"
                  )}
                  key={key}
                />
              ))}
            </div>
            <p className="tac">
              <span className="visually-hidden">Learning progress: </span>
              {progress}/{MAX_PROGRESS}
            </p>
          </div>
        )}
        {onUpdateItem && (
          <Button
            className="icon-blue"
            btnType="icon"
            onClick={() => onUpdateItem(id)}
            disabled={isLoading || progress === 0}
            aria-label={`Reset learning progress for ${displayName}`}
          >
            <ResetIcon />
          </Button>
        )}
        <Button
          className="icon-red"
          btnType="icon"
          onClick={handleDeleteClick}
          disabled={isLoading || isDeleting}
          aria-label={`Delete ${displayName}`}
        >
          <TrashIcon />
        </Button>
      </div>
    </li>
  );
};

export default WordsListItem;
