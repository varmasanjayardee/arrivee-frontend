import axios, { type AxiosError } from "axios";

type ErrorBody = { detail?: unknown; error?: unknown };

const FALLBACK_MESSAGE = "Something went wrong. Please try again.";

function getMessage(body?: ErrorBody) {
  const message = body?.detail ?? body?.error;
  return typeof message === "string" ? message : FALLBACK_MESSAGE;
}

const API = axios.create({
  baseURL: "/backend",
  withCredentials: true,
  timeout: 10000,
});

API.interceptors.response.use(
  (response) => {
    // The login endpoint can return an error with status 200.
    if (response.data?.error) {
      return Promise.reject(new Error(getMessage(response.data)));
    }
    return response;
  },
  (error: AxiosError<ErrorBody>) => {
    if (!error.response) {
      return Promise.reject(
        new Error("Can't reach the server. Check your connection."),
      );
    }
    if (error.response.status === 401 && window.location.pathname !== "/login") {
      window.location.replace("/login?expired=1");
    }
    return Promise.reject(new Error(getMessage(error.response.data)));
  },
);

export default API;
