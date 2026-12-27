import { useState } from "react";
import { useAppActions, useAppState } from "../../Context/AppContext";
import { useApi } from "../../Hooks";
import { Button, WordsListItem } from "../Common";
import { ArrowDropDownIcon, ArrowDropUpIcon } from "../Common/Icons";
import "./AddedWordsList.scss";

const AddedWordsList = () => {
  const [isShown, setIsShown] = useState(false);
  const { addedWords, wordsFromAddedCollections } = useAppState();
  const {
    dictUnsetWord,
    dictUnsetWordFromCollection,
    removeWordsFromCollectionInDict,
    removeWordsFromCollectionInProgress,
  } = useAppActions();
  const { request } = useApi();

  if (addedWords.length === 0) {
    return null;
  }

  let listAddedWords = [...addedWords].reverse();
  if (!isShown) {
    listAddedWords = listAddedWords.slice(0, 3);
  }

  const onDeleteItem = (id) => {
    if (typeof id === "number") {
      const word = addedWords.find((item) => item.id === id);
      if (!word) return;
      request("post", "/dictionary/delete/", { words: [word] })
        .then((data) => {
          dictUnsetWord(id);
          removeWordsFromCollectionInDict(data.deleted_words);
          removeWordsFromCollectionInProgress(data.deleted_words_in_progress);
        })
        .catch(() => {});
    } else {
      const wordsSet = wordsFromAddedCollections.find(
        (item) => item.set_of_words === id
      );
      if (!wordsSet) return;
      request("post", "/dictionary/delete/", {
        words: wordsSet.added_words,
      })
        .then((data) => {
          if (!data.message) {
            removeWordsFromCollectionInDict(data.deleted_words);
            removeWordsFromCollectionInProgress(data.deleted_words_in_progress);
          }
          dictUnsetWordFromCollection(id);
          dictUnsetWord(id);
        })
        .catch(() => {});
    }
  };

  return (
    <div className="added-words-wrap">
      <ul className="added-words-list" aria-label="Recently added words">
        {listAddedWords.map((item) => (
          <WordsListItem
            key={item.id}
            item={item}
            onDeleteItem={onDeleteItem}
            isBlue
          />
        ))}
      </ul>
      {addedWords.length > 3 && (
        <Button
          className="expand-btn"
          btnType="circle"
          onClick={() => setIsShown((prev) => !prev)}
          aria-expanded={isShown}
          aria-label={
            isShown
              ? "Show fewer added words"
              : `Show all ${addedWords.length} added words`
          }
        >
          {isShown ? <ArrowDropUpIcon /> : <ArrowDropDownIcon />}
        </Button>
      )}
    </div>
  );
};

export default AddedWordsList;
