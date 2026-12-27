import { useEffect, useId, useState } from "react";
import {
  DEC,
  INC,
  useAppActions,
  useAppState,
} from "../../Context/AppContext";
import { useApi } from "../../Hooks";
import { Button, Spinner, WordsListItem } from "../Common";

import "./DictionaryList.scss";

const SearchDictionaryWords = ({ setSearchWords }) => {
  const [output, setOutput] = useState("");
  const inputId = useId();
  const { request, clearError } = useApi();

  useEffect(() => {
    const getData = window.setTimeout(() => {
      if (output.trim().length >= 1) {
        clearError();
        request("get", `/dictionary/?search=${encodeURIComponent(output.trim())}`)
          .then((res) => setSearchWords(res))
          .catch(() => {});
      } else {
        setSearchWords(null);
      }
    }, 350);
    return () => window.clearTimeout(getData);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [output]);

  return (
    <search>
      <label htmlFor={inputId} className="visually-hidden">
        Search your dictionary
      </label>
      <input
        id={inputId}
        className="dict-search"
        type="search"
        placeholder="Search..."
        autoComplete="off"
        enterKeyHint="search"
        value={output}
        onChange={(e) => setOutput(e.target.value)}
      />
    </search>
  );
};

const DictionaryList = ({ user }) => {
  const [dictionary, setDictionary] = useState([]);
  const [searchWords, setSearchWords] = useState(null);
  const [offset, setOffset] = useState(0);
  const { addedWords } = useAppState();
  const {
    changeCountOfWordsInProgress,
    changeCountOfWordsInDictionary,
    dictUnsetWord,
  } = useAppActions();
  const wordsInDictionary = user.words_in_dictionary;
  const { request, isLoading, clearError } = useApi();

  const limit = 5;

  const onRequest = () => {
    request("get", `/dictionary/?limit=${limit}&offset=${offset}`)
      .then((res) => onDictionaryLoaded(res.results))
      .catch(() => {});
  };

  useEffect(() => {
    clearError();
    onRequest();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const onDictionaryLoaded = (newItems) => {
    setDictionary((prevDictionary) => [...prevDictionary, ...newItems]);
    setOffset((prev) => prev + limit);
  };

  const onUpdateItem = (id) => {
    const target = dictionary.find((item) => item.id === id);
    if (!target) return;
    const prevProgress = target.progress;
    request("patch", `/dictionary/${id}/`, { progress: 0 })
      .then((res) => {
        setDictionary((prev) =>
          prev.map((item) => (item.id === id ? res : item))
        );
        if (prevProgress > 2) {
          changeCountOfWordsInProgress(INC);
        }
      })
      .catch(() => {});
  };

  const onDeleteItem = (id) => {
    const target = dictionary.find((item) => item.id === id);
    if (!target) return;
    const prevProgress = target.progress;
    request("delete", `/dictionary/${id}/`)
      .then(() => {
        const filteredDictionary = dictionary.filter((item) => item.id !== id);
        setDictionary(filteredDictionary);
        setOffset((prev) => Math.max(prev - 1, 0));
        setSearchWords((prev) =>
          prev ? prev.filter((item) => item.id !== id) : null
        );
        if (filteredDictionary.length === 0) {
          onRequest();
        }
        if (prevProgress < 3) {
          changeCountOfWordsInProgress(DEC);
        }
        changeCountOfWordsInDictionary(DEC);
        if (addedWords.find((item) => item.id === id)) {
          dictUnsetWord(id);
        }
      })
      .catch(() => {});
  };

  const itemsToRender = searchWords ?? dictionary;

  return (
    <div className="dictionary-wrap">
      <SearchDictionaryWords setSearchWords={setSearchWords} />
      {isLoading && dictionary.length === 0 ? (
        <div className="dictionary-loading">
          <Spinner label="Loading dictionary words" />
        </div>
      ) : (
        <ul aria-label="Dictionary words">
          {itemsToRender.map((item) => (
            <WordsListItem
              key={item.id}
              item={item}
              onDeleteItem={onDeleteItem}
              onUpdateItem={onUpdateItem}
              isProgress
              isLoading={isLoading}
            />
          ))}
        </ul>
      )}
      <div className="flex dict-control">
        {!searchWords && (
          <Button
            className="tac"
            btnType="md"
            raised
            onClick={onRequest}
            disabled={
              isLoading ||
              dictionary.length === wordsInDictionary ||
              dictionary.length === 0
            }
          >
            Load more
          </Button>
        )}
      </div>
    </div>
  );
};

export default DictionaryList;
