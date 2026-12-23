import axios from "axios";

import { requestInterceptor } from "./interceptors/requestInterceptor";

import {
  responseErrorInterceptor
} from "./interceptors/responseInterceptor";

export const axiosInstance = axios.create({

  baseURL: import.meta.env.VITE_API_BASE_URL,

  timeout: 15000,

  headers: {
    "Content-Type": "application/json"
  }

});

axiosInstance.interceptors.request.use(
  requestInterceptor,
  (error) => Promise.reject(error)
);

axiosInstance.interceptors.response.use(
  (response) => response,
  responseErrorInterceptor
);