import type { AxiosRequestConfig } from "axios";

declare module "axios" {
  interface AxiosRequestConfig<D = any> {
    skipAuth?: boolean;
    _retry?: boolean;
  }

  interface InternalAxiosRequestConfig<D = any> {
    skipAuth?: boolean;
    _retry?: boolean;
  }
}

export interface TokenResponse {
  accessToken: string;
  refreshToken: string;
  tokenType: string;
  expiresIn: number;
}

export interface ApiErrorResponse {
  success?: boolean;
  status?: number;
  error?: string;
  message?: string;
  path?: string;
  fieldErrors?: Record<string, string>;
}

export interface ApiRequestConfig extends AxiosRequestConfig {
  skipAuth?: boolean;
}