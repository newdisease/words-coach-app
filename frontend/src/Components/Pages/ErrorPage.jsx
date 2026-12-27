import { Button } from "../Common";
import errorImg from "../../Images/img404.svg";
import "./ErrorPage.scss";

const ErrorPage = () => {
  return (
    <>
      <div className="tac">
        <img
          className="error-img"
          src={errorImg}
          alt=""
          aria-hidden="true"
          width="300"
          height="237"
        />
        <h1 className="error-title">Error 404</h1>
        <p className="error-text">Page not found</p>
      </div>
      <div className="tac">
        <Button linkTo="/" btnType="lg" raised>
          Go to Mainpage
        </Button>
      </div>
    </>
  );
};

export default ErrorPage;
