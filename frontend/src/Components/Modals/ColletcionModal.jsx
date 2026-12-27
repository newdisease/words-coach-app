import { useEffect, useState } from "react";
import { useAppActions } from "../../Context/AppContext";
import { useApi } from "../../Hooks";
import { Button, Modal, Spinner } from "../Common";
import { CheckIcon } from "../Common/Icons";
import { capitalizeFirstLetter } from "../Common/utils";

const CollectionModal = ({ show, onHide, setErrorMsgs }) => {
  const [collections, setCollections] = useState([]);
  const [selectedCollection, setSelectedCollection] = useState([]);
  const { request, isLoading } = useApi();
  const {
    addWordsFromCollection,
    dictSetWord,
    dictSetWordsFromCollection,
  } = useAppActions();

  useEffect(() => {
    request("get", "wordssets/")
      .then((data) => setCollections(data))
      .catch(() => {});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleOnChange = (e) => {
    const value = e.target.value;
    setSelectedCollection((prev) =>
      prev.includes(value)
        ? prev.filter((item) => item !== value)
        : [...prev, value]
    );
  };

  const handleOnSubmit = (e) => {
    e.preventDefault();
    setErrorMsgs([]);
    selectedCollection.forEach((collection) => {
      request("post", `wordssets/${collection}/`)
        .then((data) => {
          if (!data.words_set) {
            dictSetWord({
              id: data.set_of_words,
              itemTitle: data.set_of_words,
            });
            addWordsFromCollection(data.count);
            dictSetWordsFromCollection({
              set_of_words: data.set_of_words,
              added_words: data.added_words,
            });
          } else {
            setErrorMsgs((prevError) => [
              ...prevError,
              capitalizeFirstLetter(data.words_set),
            ]);
          }
        })
        .catch(() => {});
    });
    onHide();
  };

  return (
    <Modal show={show} onHide={onHide} title="Select Collection">
      <div className="checkbox-form-wrap">
        <form
          className={`checkbox-form${isLoading ? " checkbox-form--loading" : ""}`}
          id="collections-form"
          onSubmit={handleOnSubmit}
          aria-label="Select word collections"
        >
          {isLoading ? (
            <Spinner label="Loading collections" />
          ) : (
            <fieldset className="collections-fieldset">
              <legend className="visually-hidden">
                Available vocabulary collections
              </legend>
              {collections.map((collection) => {
                const inputId = `collection-${collection.id}`;
                return (
                  <div className="collection flex" key={collection.id}>
                    <input
                      className="collection-checkbox-input"
                      id={inputId}
                      type="checkbox"
                      name="collections"
                      value={String(collection.id)}
                      checked={selectedCollection.includes(
                        String(collection.id)
                      )}
                      onChange={handleOnChange}
                    />
                    <CheckIcon />
                    <div className="collection-checkbox">
                      <label htmlFor={inputId}>
                        {capitalizeFirstLetter(collection.name)}
                      </label>
                      <p>{collection.word_count} words</p>
                    </div>
                  </div>
                );
              })}
            </fieldset>
          )}
        </form>
      </div>
      <div className="modal--controls tac">
        <Button
          form="collections-form"
          type="submit"
          btnType="lg-modal"
          raised
          disabled={selectedCollection.length === 0}
        >
          Add collection
        </Button>
      </div>
    </Modal>
  );
};

export default CollectionModal;
