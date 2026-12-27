import { Navigate } from "react-router-dom";
import { useAppState } from "../../Context/AppContext";
import { Title } from "../Common";
import DictionaryList from "../Dictionary/DictionaryList";

const DictionaryPage = () => {
  const { user, isAuthenticated } = useAppState();

  if (!isAuthenticated) {
    return <Navigate to="/" replace />;
  }

  return (
    <>
      <div className="top-content">
        <Title
          title="My dictionary"
          childrenComponent={
            <>
              <p>{user.words_in_dictionary ?? 0}</p>
              <span>words</span>
            </>
          }
        />
      </div>
      <div className="bottom-content bottom-content-top">
        <DictionaryList user={user} />
      </div>
    </>
  );
};

export default DictionaryPage;
