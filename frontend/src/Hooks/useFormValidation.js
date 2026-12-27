import { useCallback, useRef, useState } from "react";

export const useFormValidation = (initialValues, validate) => {
  const initialValuesRef = useRef(initialValues);
  const validateRef = useRef(validate);
  validateRef.current = validate;

  const [values, setValues] = useState(initialValues);
  const [errors, setErrors] = useState({});
  const valuesRef = useRef(values);
  const submittedRef = useRef(false);

  const setFieldValue = useCallback((name, value) => {
    const next = { ...valuesRef.current, [name]: value };
    valuesRef.current = next;
    setValues(next);
    if (submittedRef.current) {
      setErrors(validateRef.current(next));
    }
  }, []);

  const handleChange = useCallback(
    (e) => {
      setFieldValue(e.target.name, e.target.value);
    },
    [setFieldValue]
  );

  const handleSubmit = (onValid) => (e) => {
    e.preventDefault();
    submittedRef.current = true;
    const nextErrors = validateRef.current(valuesRef.current);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length === 0) {
      onValid(valuesRef.current);
    }
  };

  const reset = useCallback(() => {
    valuesRef.current = initialValuesRef.current;
    submittedRef.current = false;
    setValues(initialValuesRef.current);
    setErrors({});
  }, []);

  return { values, errors, handleChange, setFieldValue, handleSubmit, reset };
};
