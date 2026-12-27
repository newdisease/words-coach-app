import { useCallback, useState } from "react";
import { apiRequest } from "../Services/api";

export const useApi = () => {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  const request = useCallback((method, url, data) => {
    setIsLoading(true);
    return apiRequest(method, url, data)
      .then((res) => {
        setIsLoading(false);
        return res;
      })
      .catch((e) => {
        setIsLoading(false);
        setError(e.message);
        throw new Error(e.message);
      });
  }, []);

  const clearError = useCallback(() => {
    setError(null);
  }, []);

  return { request, isLoading, error, clearError };
};
