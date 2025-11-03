import {
  createSlice,
  type Dispatch,
  type PayloadAction,
} from "@reduxjs/toolkit";
import { type AxiosError } from "axios";
import { enqueueSnackbar } from "notistack";

import { generateUUID } from "../utils/uuid";

export interface ErrorLog {
  id: string;
  title: string;
  message: string;
  stack?: string;
  context: string;
  timestamp: string;
}

export interface Notification {
  id: string;
  message: string;
  type: "success" | "error";
  timestamp: string;
}

interface LogErrorsPayload {
  dispatch: Dispatch;
  context: string;
  title: string;
  message?: string;
  error?: Error | string;
}

interface NotificationState {
  errors: ErrorLog[];
  notifications: Notification[];
  maxErrors: number;
}

const initialState: NotificationState = {
  errors: [],
  notifications: [],
  maxErrors: 50,
};

export const logErrorHelper = ({
  dispatch,
  context,
  message,
  title,
  error,
}: LogErrorsPayload) => {
  const foundMessage =
    error instanceof Error ? error.message : message ?? "No message provided";
  const stack = error instanceof Error ? error.stack ?? "" : "";
  dispatch(logError({ message: foundMessage, stack, title, context }));
};

export const logFetchError = ({
  dispatch,
  context,
  title,
  error,
}: {
  dispatch: Dispatch;
  context: string;
  title: string;
  error: AxiosError;
}) => {
  const status = error.response?.status ?? 0;

  const path = error.config?.url ?? "Unknown endpoint";
  const method = error.config?.method?.toUpperCase() ?? "UNKNOWN";

  const isNetworkError = !error.response && error.request;
  const isTimeoutError = error.code === "ECONNABORTED";
  const isServerError = status >= 500;
  const isClientError = status >= 400 && status < 500;

  let developerMessage = "";

  if (isNetworkError) {
    developerMessage = `Network error: ${error.message}`;
  } else if (isTimeoutError) {
    developerMessage = `Request timeout: ${error.message}`;
  } else if (isServerError) {
    developerMessage = `Server error (${status}). Please try again later.`;
  } else if (isClientError) {
    if (status === 404) {
      developerMessage = "The requested resource was not found.";
    } else if (status === 401) {
      developerMessage = "Authentication required. Please log in again.";
    } else if (status === 403) {
      developerMessage =
        "Access denied. You don't have permission for this action.";
    } else if (status === 422) {
      developerMessage = "Invalid request data. Please check your input.";
    } else {
      developerMessage = `Request failed (${status}). Please try again.`;
    }
  } else {
    developerMessage = "An unexpected error occurred. Please try again.";
  }

  const fullDeveloperMessage = `${method} ${path} - ${developerMessage}`;

  dispatch(
    logError({
      message: fullDeveloperMessage,
      stack: error.stack ?? "",
      title,
      context,
    })
  );
};

export const showNotificationHelper = ({
  dispatch,
  message,
  type,
}: {
  dispatch: Dispatch;
  message: string;
  type: "success" | "error";
}) => {
  dispatch(showNotification({ message, type }));
};

const notificationSlice = createSlice({
  name: "notification",
  initialState,
  reducers: {
    logError: (
      state,
      action: PayloadAction<{
        message: string;
        stack?: string;
        title: string;
        context: string;
      }>
    ) => {
      const { message, stack, title, context } = action.payload;

      const errorLog: ErrorLog = {
        id: generateUUID(),
        message,
        title,
        stack: stack ?? "",
        context,
        timestamp: new Date().toISOString(),
      };

      state.errors.unshift(errorLog);

      if (state.errors.length > state.maxErrors) {
        state.errors = state.errors.slice(0, state.maxErrors);
      }

      enqueueSnackbar(title, {
        variant: "error",
      });
    },

    showNotification: (
      state,
      action: PayloadAction<{
        message: string;
        type: "success" | "error";
      }>
    ) => {
      const { message, type } = action.payload;

      const notification: Notification = {
        id: generateUUID(),
        message,
        type,
        timestamp: new Date().toISOString(),
      };

      state.notifications.unshift(notification);

      enqueueSnackbar(message, {
        variant: type,
      });
    },

    clearErrors: (state) => {
      state.errors = [];
    },

    removeError: (state, action: PayloadAction<string>) => {
      state.errors = state.errors.filter(
        (error) => error.id !== action.payload
      );
    },

    clearNotifications: (state) => {
      state.notifications = [];
    },

    removeNotification: (state, action: PayloadAction<string>) => {
      state.notifications = state.notifications.filter(
        (notification) => notification.id !== action.payload
      );
    },
  },
});

export const {
  logError,
  showNotification,
  clearErrors,
  removeError,
  clearNotifications,
  removeNotification,
} = notificationSlice.actions;
export default notificationSlice.reducer;
