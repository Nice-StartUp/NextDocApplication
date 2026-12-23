import axios from "axios";

export class HttpError extends Error {

  readonly statusCode: number;
  readonly code?: string;
  readonly fieldErrors?: Record<string, string>;
  readonly isNetworkError: boolean;
  readonly originalError?: unknown;

  constructor(params: {
    message: string;
    statusCode: number;
    code?: string;
    fieldErrors?: Record<string, string>;
    isNetworkError?: boolean;
    originalError?: unknown;
  }) {
    super(params.message);

    this.name = "HttpError";
    this.statusCode = params.statusCode;
    this.code = params.code;
    this.fieldErrors = params.fieldErrors;
    this.isNetworkError = params.isNetworkError ?? false;
    this.originalError = params.originalError;

    Object.setPrototypeOf(this, HttpError.prototype);
  }
}

export function normalizeHttpError(
  error: unknown
): HttpError {

  if (error instanceof HttpError) {
    return error;
  }

  if (!axios.isAxiosError(error)) {
    return new HttpError({
      message: "An unexpected error occurred.",
      statusCode: 0,
      originalError: error
    });
  }

  if (!error.response) {
    return new HttpError({
      message: "Unable to connect to the server.",
      statusCode: 0,
      isNetworkError: true,
      originalError: error
    });
  }

  const statusCode = error.response.status;

  const responseData = error.response.data as {
    message?: string;
    error?: string;
    fieldErrors?: Record<string, string>;
  };

  return new HttpError({
    message:
      responseData?.message ??
      error.message ??
      "Something went wrong.",

    statusCode,

    code: responseData?.error,

    fieldErrors: responseData?.fieldErrors,

    originalError: error
  });
}