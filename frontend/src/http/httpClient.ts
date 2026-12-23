import type {
  AxiosRequestConfig
} from "axios";

import { axiosInstance } from "./axiosInstance";

class HttpClient {

  async get<T>(
    url: string,
    config?: AxiosRequestConfig
  ): Promise<T> {

    const response = await axiosInstance.get<T>(
      url,
      config
    );

    return response.data;
  }

  async post<T, D = unknown>(
    url: string,
    data?: D,
    config?: AxiosRequestConfig
  ): Promise<T> {

    const response = await axiosInstance.post<T>(
      url,
      data,
      config
    );

    return response.data;
  }

  async put<T, D = unknown>(
    url: string,
    data?: D,
    config?: AxiosRequestConfig
  ): Promise<T> {

    const response = await axiosInstance.put<T>(
      url,
      data,
      config
    );

    return response.data;
  }

  async patch<T, D = unknown>(
    url: string,
    data?: D,
    config?: AxiosRequestConfig
  ): Promise<T> {

    const response = await axiosInstance.patch<T>(
      url,
      data,
      config
    );

    return response.data;
  }

  async delete<T>(
    url: string,
    config?: AxiosRequestConfig
  ): Promise<T> {

    const response = await axiosInstance.delete<T>(
      url,
      config
    );

    return response.data;
  }

}

export const httpClient = new HttpClient();