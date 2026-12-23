import axios, {
  type AxiosError,
  type InternalAxiosRequestConfig
} from "axios";

import { axiosInstance } from "../axiosInstance";
import { tokenStorage } from "../tokenStorage";
import { normalizeHttpError } from "../httpErrors";
import type { TokenResponse } from "../httpTypes";

interface FailedRequest {
  resolve: (token: string) => void;
  reject: (error: unknown) => void;
}

let isRefreshing = false;

let failedQueue: FailedRequest[] = [];

const processQueue = (
  error: unknown,
  token: string | null = null
) => {

  failedQueue.forEach((request) => {

    if (error) {
      request.reject(error);
    } else if (token) {
      request.resolve(token);
    }

  });

  failedQueue = [];
};

const refreshAccessToken = async (): Promise<string> => {

  const refreshToken = tokenStorage.getRefreshToken();

  if (!refreshToken) {
    throw new Error("Refresh token not available.");
  }

  const response = await axios.post<TokenResponse>(
    `${axiosInstance.defaults.baseURL}/auth/refresh`,
    {
      refreshToken
    },
    {
      timeout: 15000,
      headers: {
        "Content-Type": "application/json"
      }
    }
  );

  const tokens = response.data;

  if (!tokens.accessToken || !tokens.refreshToken) {
    throw new Error("Invalid token refresh response.");
  }

  tokenStorage.setTokens(tokens);

  return tokens.accessToken;
};

export const responseErrorInterceptor = async (
  error: AxiosError
) => {

  const originalRequest = error.config as
    | InternalAxiosRequestConfig
    | undefined;

  if (!originalRequest) {
    return Promise.reject(normalizeHttpError(error));
  }

  // Only refresh on 401
  if (error.response?.status !== 401) {
    return Promise.reject(normalizeHttpError(error));
  }

  // Do not refresh public APIs or retry a request twice
  if (originalRequest.skipAuth || originalRequest._retry) {
    return Promise.reject(normalizeHttpError(error));
  }

  // If refresh is already in progress,
  // queue this request until refresh completes.

  if (isRefreshing) {

    return new Promise((resolve, reject) => {

      failedQueue.push({
        resolve,
        reject
      });

    }).then((token) => {

      originalRequest.headers.set(
        "Authorization",
        `Bearer ${token}`
      );

      return axiosInstance(originalRequest);

    }).catch((queueError) => {

      return Promise.reject(
        normalizeHttpError(queueError)
      );

    });

  }

  originalRequest._retry = true;

  isRefreshing = true;

  try {

    const newAccessToken = await refreshAccessToken();

    // Release all waiting requests
    processQueue(null, newAccessToken);

    // Retry the original request
    originalRequest.headers.set(
      "Authorization",
      `Bearer ${newAccessToken}`
    );

    return axiosInstance(originalRequest);

  } catch (refreshError) {

    // Reject all queued requests
    processQueue(refreshError);

    // Refresh failed: invalidate the local session
    tokenStorage.clearTokens();

    if (typeof window !== "undefined") {
      window.dispatchEvent(
        new Event("auth:session-expired")
      );
    }

    return Promise.reject(
      normalizeHttpError(refreshError)
    );

  } finally {

    isRefreshing = false;

  }
};