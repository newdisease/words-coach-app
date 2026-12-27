const BASE_URL = process.env.REACT_APP_BASE_URL || "/api/";

let authToken = null;

export const setAuthToken = (token) => {
  authToken = token || null;
};

export const getAuthToken = () => authToken;

export const buildUrl = (url) => {
  if (/^https?:\/\//i.test(url)) {
    return url;
  }
  return `${BASE_URL.replace(/\/+$/, "")}/${url.replace(/^\/+/, "")}`;
};

export async function apiRequest(method, url, data) {
  const normalizedMethod = method.toUpperCase();
  const headers = {
    Accept: "application/json",
  };

  if (authToken) {
    headers.Authorization = `Token ${authToken}`;
  }

  const options = {
    method: normalizedMethod,
    headers,
  };

  if (data !== undefined && data !== null) {
    headers["Content-Type"] = "application/json";
    options.body = JSON.stringify(data);
  }

  const response = await fetch(buildUrl(url), options);
  const text = await response.text();
  let responseData = null;

  if (text) {
    try {
      responseData = JSON.parse(text);
    } catch {
      responseData = text;
    }
  }

  if (!response.ok) {
    const error = new Error(`Request failed with status code ${response.status}`);
    error.response = { status: response.status, data: responseData };
    throw error;
  }

  return responseData;
}

export const api = {
  get: (url) => apiRequest("GET", url),
  post: (url, data) => apiRequest("POST", url, data),
  patch: (url, data) => apiRequest("PATCH", url, data),
  delete: (url) => apiRequest("DELETE", url),
};
