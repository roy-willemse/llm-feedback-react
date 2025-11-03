import { configureStore } from "@reduxjs/toolkit";
import { render, screen, fireEvent } from "@testing-library/react";
import { Provider } from "react-redux";

import notificationReducer, {
  clearErrors,
} from "../../../store/notificationSlice";
import ErrorDebugPanel from "../index";

const createMockStore = (initialErrors: any[] = []) => {
  return configureStore({
    reducer: {
      notifications: notificationReducer,
    },
    preloadedState: {
      notifications: {
        errors: initialErrors,
        notifications: [],
        maxErrors: 10,
      },
    },
  });
};

const renderWithProvider = (
  component: React.ReactElement,
  store = createMockStore()
) => {
  return render(<Provider store={store}>{component}</Provider>);
};

const mockError = {
  id: "1",
  title: "Test Error",
  message: "This is a test error message",
  context: "test context",
  timestamp: "2025-09-24T10:30:00.000Z",
  stack: "Error: Test error\n    at testFunction (test.js:1:1)",
};

describe("ErrorDebugPanel", () => {
  it("renders nothing when there are no errors", () => {
    renderWithProvider(<ErrorDebugPanel />);

    expect(screen.queryByRole("button")).not.toBeInTheDocument();
  });

  it("renders error badge with error count when errors exist", () => {
    const store = createMockStore([mockError]);
    renderWithProvider(<ErrorDebugPanel />, store);

    const badge = screen.getByText("1");
    expect(badge).toBeInTheDocument();
  });

  it("opens dialog when error button is clicked", () => {
    const store = createMockStore([mockError]);
    renderWithProvider(<ErrorDebugPanel />, store);

    const button = screen.getByRole("button");
    fireEvent.click(button);

    expect(screen.getByText("Error Debug Panel")).toBeInTheDocument();
    expect(screen.getByText("Recent Errors")).toBeInTheDocument();
  });

  it("displays error information in dialog", () => {
    const store = createMockStore([mockError]);
    renderWithProvider(<ErrorDebugPanel />, store);

    const button = screen.getByRole("button");
    fireEvent.click(button);

    expect(screen.getByText(mockError.title)).toBeInTheDocument();
    expect(screen.getByText(mockError.message)).toBeInTheDocument();
    expect(screen.getByText(mockError.context)).toBeInTheDocument();
  });

  it("displays formatted timestamp", () => {
    const store = createMockStore([mockError]);
    renderWithProvider(<ErrorDebugPanel />, store);

    const button = screen.getByRole("button");
    fireEvent.click(button);

    const timestampElement = screen.getByText(/24-09-2025/);
    expect(timestampElement).toBeInTheDocument();
  });

  it("displays stack trace when available", () => {
    const store = createMockStore([mockError]);
    renderWithProvider(<ErrorDebugPanel />, store);

    const button = screen.getByRole("button");
    fireEvent.click(button);

    expect(screen.getByText("Stack Trace")).toBeInTheDocument();
    expect(screen.getByText(/Error: Test error/)).toBeInTheDocument();
  });

  it("handles errors without stack trace", () => {
    const errorWithoutStack = { ...mockError, stack: undefined };
    const store = createMockStore([errorWithoutStack]);
    renderWithProvider(<ErrorDebugPanel />, store);

    const button = screen.getByRole("button");
    fireEvent.click(button);

    expect(screen.queryByText("Stack Trace")).not.toBeInTheDocument();
  });

  it("handles errors without context", () => {
    const errorWithoutContext = { ...mockError, context: undefined };
    const store = createMockStore([errorWithoutContext]);
    renderWithProvider(<ErrorDebugPanel />, store);

    const button = screen.getByRole("button");
    fireEvent.click(button);

    expect(screen.getByText(mockError.title)).toBeInTheDocument();
    expect(screen.queryByText(/Context:/)).not.toBeInTheDocument();
  });

  it("renders close button in dialog", () => {
    const store = createMockStore([mockError]);
    renderWithProvider(<ErrorDebugPanel />, store);

    const button = screen.getByRole("button");
    fireEvent.click(button);

    expect(screen.getByText("Error Debug Panel")).toBeInTheDocument();
    expect(screen.getByTestId("CloseIcon")).toBeInTheDocument();
  });

  it("clears all errors when clear button is clicked", () => {
    const store = createMockStore([mockError]);
    const dispatchSpy = jest.spyOn(store, "dispatch");
    renderWithProvider(<ErrorDebugPanel />, store);

    const button = screen.getByRole("button");
    fireEvent.click(button);

    const clearButton = screen.getByText("Clear All");
    fireEvent.click(clearButton);

    expect(dispatchSpy).toHaveBeenCalledWith(clearErrors());
  });

  it("shows no errors message when errors array is empty", () => {
    const store = createMockStore([]);
    renderWithProvider(<ErrorDebugPanel />, store);

    expect(screen.queryByRole("button")).not.toBeInTheDocument();
  });

  it("renders multiple errors", () => {
    const secondError = {
      ...mockError,
      id: "2",
      title: "Second Error",
    };
    const store = createMockStore([mockError, secondError]);
    renderWithProvider(<ErrorDebugPanel />, store);

    const button = screen.getByRole("button");
    fireEvent.click(button);

    const errorCountElements = screen.getAllByText("2");
    expect(errorCountElements).toHaveLength(2);
    expect(screen.getByText(mockError.title)).toBeInTheDocument();
    expect(screen.getByText(secondError.title)).toBeInTheDocument();
  });
});
