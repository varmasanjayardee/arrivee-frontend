import axios, { type AxiosError } from "axios";

type ErrorBody = { detail?: unknown; error?: unknown };

const FALLBACK_MESSAGE = "Something went wrong. Please try again.";

function findMessage(value: unknown): string | undefined {
  if (typeof value === "string") return value;
  if (value && typeof value === "object") {
    return Object.values(value).map(findMessage).find(Boolean);
  }
}

function getMessage(body?: ErrorBody) {
  if (!body || typeof body !== "object") return FALLBACK_MESSAGE;
  return (
    findMessage(body.detail) ??
    findMessage(body.error) ??
    findMessage(body) ??
    FALLBACK_MESSAGE
  );
}

const API = axios.create({
  baseURL: "/backend",
  withCredentials: true,
  // The server finishes a save even after the browser stops waiting for it.
  timeout: 60000,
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
        new Error(
          error.code === "ECONNABORTED"
            ? "The server is taking too long. Reload to check if it was saved before you try again."
            : "Can't reach the server. Check your connection.",
        ),
      );
    }
    if (
      error.response.status === 401 &&
      window.location.pathname !== "/login"
    ) {
      window.location.replace("/login?expired=1");
    }
    return Promise.reject(
      new Error(getMessage(error.response.data), {
        cause: error.response.data,
      }),
    );
  },
);

export default API;
