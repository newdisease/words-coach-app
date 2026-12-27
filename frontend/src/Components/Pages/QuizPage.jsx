import { Navigate } from "react-router-dom";
import { useAppState } from "../../Context/AppContext";
import { Title } from "../Common";
import QuizWrapper from "../Quiz/QuizWrapper";

const QuizPage = () => {
  const { isAuthenticated } = useAppState();

  if (!isAuthenticated) {
    return <Navigate to="/" replace />;
  }

  return (
    <>
      <div className="top-content">
        <Title title="Test your knowledge" />
      </div>
      <div className="bottom-content bottom-content-full tac">
        <QuizWrapper />
      </div>
    </>
  );
};

export default QuizPage;
