import { joinClasses } from "./utils";
import "./Title.scss";

const Title = ({
  className,
  title = "Learning words",
  subtitle = (
    <>
      <span aria-hidden="true">🇬🇧&nbsp;&nbsp;</span>English <span>/</span>{" "}
      Ukrainian<span aria-hidden="true">&nbsp;&nbsp;🇺🇦</span>
    </>
  ),
  childrenComponent,
}) => {
  return (
    <div className={joinClasses("flex flex-j-b title-wrapper", className)}>
      <div className={joinClasses("title", !childrenComponent && "tac")}>
        <h1 className="text-title">{title}</h1>
        <p className="text-subtitle">{subtitle}</p>
      </div>
      {childrenComponent && (
        <div className="flex children-component">{childrenComponent}</div>
      )}
    </div>
  );
};

export default Title;
