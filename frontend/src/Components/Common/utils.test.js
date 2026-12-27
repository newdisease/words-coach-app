import { capitalizeFirstLetter, joinClasses } from "./utils";

describe("common utils", () => {
  it("capitalizes the first letter of a string", () => {
    expect(capitalizeFirstLetter("hello")).toBe("Hello");
    expect(capitalizeFirstLetter("")).toBe("");
  });

  it("joins truthy class names and omits falsy values", () => {
    expect(joinClasses("button", undefined, false, null, "", "raised")).toBe(
      "button raised"
    );
    expect(joinClasses("dot", true && "dot-blue", false && "dot-grey")).toBe(
      "dot dot-blue"
    );
  });
});
