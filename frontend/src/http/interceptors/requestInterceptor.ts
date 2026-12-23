import type {
  InternalAxiosRequestConfig
} from "axios";

import { tokenStorage } from "../tokenStorage";

export const requestInterceptor = (
  config: InternalAxiosRequestConfig
): InternalAxiosRequestConfig => {

  // Public API: do not attach access token
  if (config.skipAuth) {
    return config;
  }

  const accessToken = tokenStorage.getAccessToken();

  if (accessToken) {
    config.headers.set(
      "Authorization",
      `Bearer ${accessToken}`
    );
  }

  return config;
};