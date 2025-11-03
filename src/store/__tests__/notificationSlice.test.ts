import { configureStore } from "@reduxjs/toolkit";
import { AxiosError } from "axios";

import notificationReducer, {
  logError,
  showNotification,
  clearErrors,
  removeError,
  clearNotifications,
  removeNotification,
  logErrorHelper,
  logFetchError,
  showNotificationHelper,
} from "../notificationSlice";

jest.mock("notistack", () => ({
  enqueueSnackbar: jest.fn(),
}));

jest.mock("../../utils/uuid", () => ({
  generateUUID: jest.fn(() => "mock-uuid"),
}));

import { enqueueSnackbar } from "notistack";

const createTestStore = (initialState?: any) => {
  return configureStore({
    reducer: {
      notification: notificationReducer,
    },
    preloadedState: {
      notification: {
        errors: [],
        notifications: [],
        maxErrors: 50,
        ...initialState,
      },
    },
  });
};

describe("notificationSlice", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    jest
      .spyOn(Date.prototype, "toISOString")
      .mockReturnValue("2024-01-01T00:00:00.000Z");
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  describe("reducers", () => {
    describe("logError", () => {
      it("should add error to the beginning of errors array", () => {
        const store = createTestStore();

        store.dispatch(
          logError({
            message: "Test error message",
            title: "Test Error",
            context: "test-context",
            stack: "Error stack trace",
          })
        );

        const state = store.getState().notification;
        expect(state.errors).toHaveLength(1);
        expect(state.errors[0]).toEqual({
          id: "mock-uuid",
          message: "Test error message",
          title: "Test Error",
          context: "test-context",
          stack: "Error stack trace",
          timestamp: "2024-01-01T00:00:00.000Z",
        });
      });

      it("should handle error without stack trace", () => {
        const store = createTestStore();

        store.dispatch(
          logError({
            message: "Test error message",
            title: "Test Error",
            context: "test-context",
          })
        );

        const state = store.getState().notification;
        expect(state.errors[0]?.stack).toBe("");
      });

      it("should limit errors to maxErrors", () => {
        const existingErrors = Array.from({ length: 50 }, (_, i) => ({
          id: `error-${i}`,
          message: `Error ${i}`,
          title: `Title ${i}`,
          context: "test",
          stack: "",
          timestamp: "2024-01-01T00:00:00.000Z",
        }));

        const store = createTestStore({ errors: existingErrors });

        store.dispatch(
          logError({
            message: "New error",
            title: "New Error",
            context: "test-context",
          })
        );

        const state = store.getState().notification;
        expect(state.errors).toHaveLength(50);
        expect(state.errors[0]?.message).toBe("New error");
        expect(state.errors[49]?.message).toBe("Error 48");
      });

      it("should enqueue snackbar notification", () => {
        const store = createTestStore();

        store.dispatch(
          logError({
            message: "Test error message",
            title: "Test Error",
            context: "test-context",
          })
        );

        expect(enqueueSnackbar).toHaveBeenCalledWith("Test Error", {
          variant: "error",
        });
      });
    });

    describe("showNotification", () => {
      it("should add notification to the beginning of notifications array", () => {
        const store = createTestStore();

        store.dispatch(
          showNotification({
            message: "Success message",
            type: "success",
          })
        );

        const state = store.getState().notification;
        expect(state.notifications).toHaveLength(1);
        expect(state.notifications[0]).toEqual({
          id: "mock-uuid",
          message: "Success message",
          type: "success",
          timestamp: "2024-01-01T00:00:00.000Z",
        });
      });

      it("should handle error type notification", () => {
        const store = createTestStore();

        store.dispatch(
          showNotification({
            message: "Error message",
            type: "error",
          })
        );

        const state = store.getState().notification;
        expect(state.notifications[0]?.type).toBe("error");
      });

      it("should enqueue snackbar notification", () => {
        const store = createTestStore();

        store.dispatch(
          showNotification({
            message: "Success message",
            type: "success",
          })
        );

        expect(enqueueSnackbar).toHaveBeenCalledWith("Success message", {
          variant: "success",
        });
      });
    });

    describe("clearErrors", () => {
      it("should clear all errors", () => {
        const existingErrors = [
          {
            id: "error-1",
            message: "Error 1",
            title: "Title 1",
            context: "test",
            stack: "",
            timestamp: "2024-01-01T00:00:00.000Z",
          },
        ];

        const store = createTestStore({ errors: existingErrors });

        store.dispatch(clearErrors());

        const state = store.getState().notification;
        expect(state.errors).toHaveLength(0);
      });
    });

    describe("removeError", () => {
      it("should remove specific error by id", () => {
        const existingErrors = [
          {
            id: "error-1",
            message: "Error 1",
            title: "Title 1",
            context: "test",
            stack: "",
            timestamp: "2024-01-01T00:00:00.000Z",
          },
          {
            id: "error-2",
            message: "Error 2",
            title: "Title 2",
            context: "test",
            stack: "",
            timestamp: "2024-01-01T00:00:00.000Z",
          },
        ];

        const store = createTestStore({ errors: existingErrors });

        store.dispatch(removeError("error-1"));

        const state = store.getState().notification;
        expect(state.errors).toHaveLength(1);
        expect(state.errors[0]?.id).toBe("error-2");
      });

      it("should not affect array when error id does not exist", () => {
        const existingErrors = [
          {
            id: "error-1",
            message: "Error 1",
            title: "Title 1",
            context: "test",
            stack: "",
            timestamp: "2024-01-01T00:00:00.000Z",
          },
        ];

        const store = createTestStore({ errors: existingErrors });

        store.dispatch(removeError("nonexistent"));

        const state = store.getState().notification;
        expect(state.errors).toHaveLength(1);
        expect(state.errors[0]?.id).toBe("error-1");
      });
    });

    describe("clearNotifications", () => {
      it("should clear all notifications", () => {
        const existingNotifications = [
          {
            id: "notif-1",
            message: "Notification 1",
            type: "success" as const,
            timestamp: "2024-01-01T00:00:00.000Z",
          },
        ];

        const store = createTestStore({ notifications: existingNotifications });

        store.dispatch(clearNotifications());

        const state = store.getState().notification;
        expect(state.notifications).toHaveLength(0);
      });
    });

    describe("removeNotification", () => {
      it("should remove specific notification by id", () => {
        const existingNotifications = [
          {
            id: "notif-1",
            message: "Notification 1",
            type: "success" as const,
            timestamp: "2024-01-01T00:00:00.000Z",
          },
          {
            id: "notif-2",
            message: "Notification 2",
            type: "error" as const,
            timestamp: "2024-01-01T00:00:00.000Z",
          },
        ];

        const store = createTestStore({ notifications: existingNotifications });

        store.dispatch(removeNotification("notif-1"));

        const state = store.getState().notification;
        expect(state.notifications).toHaveLength(1);
        expect(state.notifications[0]?.id).toBe("notif-2");
      });
    });
  });

  describe("helper functions", () => {
    describe("logErrorHelper", () => {
      it("should dispatch logError with Error object", () => {
        const store = createTestStore();
        const error = new Error("Test error");
        error.stack = "Error stack trace";

        logErrorHelper({
          dispatch: store.dispatch,
          context: "test-context",
          title: "Test Error",
          error,
        });

        const state = store.getState().notification;
        expect(state.errors).toHaveLength(1);
        expect(state.errors[0]?.message).toBe("Test error");
        expect(state.errors[0]?.stack).toBe("Error stack trace");
      });

      it("should handle string error", () => {
        const store = createTestStore();

        logErrorHelper({
          dispatch: store.dispatch,
          context: "test-context",
          title: "Test Error",
          message: "String error message",
        });

        const state = store.getState().notification;
        expect(state.errors[0]?.message).toBe("String error message");
        expect(state.errors[0]?.stack).toBe("");
      });

      it("should use provided message when no error object", () => {
        const store = createTestStore();

        logErrorHelper({
          dispatch: store.dispatch,
          context: "test-context",
          title: "Test Error",
          message: "Custom message",
        });

        const state = store.getState().notification;
        expect(state.errors[0]?.message).toBe("Custom message");
      });

      it("should use fallback message when no message or error provided", () => {
        const store = createTestStore();

        logErrorHelper({
          dispatch: store.dispatch,
          context: "test-context",
          title: "Test Error",
        });

        const state = store.getState().notification;
        expect(state.errors[0]?.message).toBe("No message provided");
      });
    });

    describe("logFetchError", () => {
      it("should handle network error", () => {
        const store = createTestStore();
        const error = {
          message: "Network Error",
          request: {},
          response: undefined,
          config: { url: "/api/test", method: "get", headers: {} },
          isAxiosError: true,
          toJSON: () => ({}),
          name: "AxiosError",
        } as unknown as AxiosError;

        logFetchError({
          dispatch: store.dispatch,
          context: "test-context",
          title: "Network Error",
          error,
        });

        const state = store.getState().notification;
        expect(state.errors[0]?.message).toContain(
          "GET /api/test - Network error: Network Error"
        );
      });

      it("should handle timeout error", () => {
        const store = createTestStore();
        const error = {
          message: "timeout of 5000ms exceeded",
          code: "ECONNABORTED",
          config: { url: "/api/test", method: "post", headers: {} },
          isAxiosError: true,
          toJSON: () => ({}),
          name: "AxiosError",
        } as unknown as AxiosError;

        logFetchError({
          dispatch: store.dispatch,
          context: "test-context",
          title: "Timeout Error",
          error,
        });

        const state = store.getState().notification;
        expect(state.errors[0]?.message).toContain(
          "POST /api/test - Request timeout"
        );
      });

      it("should handle 404 error", () => {
        const store = createTestStore();
        const error = {
          response: { status: 404 },
          config: { url: "/api/notfound", method: "get", headers: {} },
          isAxiosError: true,
          toJSON: () => ({}),
          name: "AxiosError",
        } as unknown as AxiosError;

        logFetchError({
          dispatch: store.dispatch,
          context: "test-context",
          title: "Not Found",
          error,
        });

        const state = store.getState().notification;
        expect(state.errors[0]?.message).toContain(
          "GET /api/notfound - The requested resource was not found."
        );
      });

      it("should handle 401 error", () => {
        const store = createTestStore();
        const error = {
          response: { status: 401 },
          config: { url: "/api/secure", method: "get", headers: {} },
          isAxiosError: true,
          toJSON: () => ({}),
          name: "AxiosError",
        } as unknown as AxiosError;

        logFetchError({
          dispatch: store.dispatch,
          context: "test-context",
          title: "Unauthorized",
          error,
        });

        const state = store.getState().notification;
        expect(state.errors[0]?.message).toContain(
          "Authentication required. Please log in again."
        );
      });

      it("should handle 403 error", () => {
        const store = createTestStore();
        const error = {
          response: { status: 403 },
          config: { url: "/api/admin", method: "get", headers: {} },
          isAxiosError: true,
          toJSON: () => ({}),
          name: "AxiosError",
        } as unknown as AxiosError;

        logFetchError({
          dispatch: store.dispatch,
          context: "test-context",
          title: "Forbidden",
          error,
        });

        const state = store.getState().notification;
        expect(state.errors[0]?.message).toContain(
          "Access denied. You don't have permission for this action."
        );
      });

      it("should handle 422 error", () => {
        const store = createTestStore();
        const error = {
          response: { status: 422 },
          config: { url: "/api/validate", method: "post", headers: {} },
          isAxiosError: true,
          toJSON: () => ({}),
          name: "AxiosError",
        } as unknown as AxiosError;

        logFetchError({
          dispatch: store.dispatch,
          context: "test-context",
          title: "Validation Error",
          error,
        });

        const state = store.getState().notification;
        expect(state.errors[0]?.message).toContain(
          "Invalid request data. Please check your input."
        );
      });

      it("should handle 500 error", () => {
        const store = createTestStore();
        const error = {
          response: { status: 500 },
          config: { url: "/api/server-error", method: "post", headers: {} },
          isAxiosError: true,
          toJSON: () => ({}),
          name: "AxiosError",
        } as unknown as AxiosError;

        logFetchError({
          dispatch: store.dispatch,
          context: "test-context",
          title: "Server Error",
          error,
        });

        const state = store.getState().notification;
        expect(state.errors[0]?.message).toContain(
          "Server error (500). Please try again later."
        );
      });

      it("should handle unknown error", () => {
        const store = createTestStore();
        const error = {
          config: { url: "/api/unknown", method: "get", headers: {} },
          isAxiosError: true,
          toJSON: () => ({}),
          name: "AxiosError",
        } as unknown as AxiosError;

        logFetchError({
          dispatch: store.dispatch,
          context: "test-context",
          title: "Unknown Error",
          error,
        });

        const state = store.getState().notification;
        expect(state.errors[0]?.message).toContain(
          "An unexpected error occurred. Please try again."
        );
      });

      it("should handle missing config information", () => {
        const store = createTestStore();
        const error = {
          response: { status: 400 },
          config: { headers: {} },
          isAxiosError: true,
          toJSON: () => ({}),
          name: "AxiosError",
        } as unknown as AxiosError;

        logFetchError({
          dispatch: store.dispatch,
          context: "test-context",
          title: "Bad Request",
          error,
        });

        const state = store.getState().notification;
        expect(state.errors[0]?.message).toContain("UNKNOWN Unknown endpoint");
      });
    });

    describe("showNotificationHelper", () => {
      it("should dispatch showNotification", () => {
        const store = createTestStore();

        showNotificationHelper({
          dispatch: store.dispatch,
          message: "Success message",
          type: "success",
        });

        const state = store.getState().notification;
        expect(state.notifications).toHaveLength(1);
        expect(state.notifications[0]?.message).toBe("Success message");
        expect(state.notifications[0]?.type).toBe("success");
      });
    });
  });
});
