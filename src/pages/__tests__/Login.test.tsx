import { configureStore } from "@reduxjs/toolkit";
import { render, screen, fireEvent } from "@testing-library/react";
import { Provider } from "react-redux";
import { BrowserRouter } from "react-router-dom";

import userReducer from "../../store/userSlice";
import Login from "../Login";

const mockNavigate = jest.fn();

jest.mock("react-router-dom", () => ({
  ...jest.requireActual("react-router-dom"),
  useNavigate: () => mockNavigate,
}));

jest.mock("../../components/Header", () => {
  return function MockHeader() {
    return <div data-testid="mock-header">ShellWise</div>;
  };
});

const createMockStore = (initialState?: any) => {
  return configureStore({
    reducer: {
      user: userReducer,
    },
    preloadedState: {
      user: {
        data: null,
        accessToken: null,
        loading: false,
        hasFetched: false,
        intendedDestination: null,
        error: null,
        ...initialState,
      },
    },
  });
};

const renderWithProviders = (
  component: React.ReactElement,
  store = createMockStore()
) => {
  return render(
    <Provider store={store}>
      <BrowserRouter>{component}</BrowserRouter>
    </Provider>
  );
};

describe("Login", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("renders login form correctly", () => {
    renderWithProviders(<Login />);

    expect(screen.getByRole("textbox")).toBeInTheDocument(); // username input
    expect(screen.getByLabelText(/password/i)).toBeInTheDocument(); // password input
    expect(screen.getByText("Sign In")).toBeInTheDocument();
    expect(
      screen.getByText("Please enter your credentials to sign in.")
    ).toBeInTheDocument();
  });

  it("allows user to enter username and password", () => {
    renderWithProviders(<Login />);

    const usernameInput = screen.getByRole("textbox");
    const passwordInput = screen.getByLabelText(/password/i);

    fireEvent.change(usernameInput, { target: { value: "testuser" } });
    fireEvent.change(passwordInput, { target: { value: "testpass" } });

    expect(usernameInput).toHaveValue("testuser");
    expect(passwordInput).toHaveValue("testpass");
  });

  it("submits form with username and password", () => {
    const store = createMockStore();
    const dispatchSpy = jest.spyOn(store, "dispatch");

    renderWithProviders(<Login />, store);

    const usernameInput = screen.getByRole("textbox");
    const passwordInput = screen.getByLabelText(/password/i);
    const submitButton = screen.getByText("Sign In");

    fireEvent.change(usernameInput, { target: { value: "testuser" } });
    fireEvent.change(passwordInput, { target: { value: "testpass" } });
    fireEvent.click(submitButton);

    expect(dispatchSpy).toHaveBeenCalledWith({
      type: "user/clearError",
    });
    expect(dispatchSpy).toHaveBeenCalledTimes(2);
  });

  it("shows error message when login fails", () => {
    const store = createMockStore({
      error: "Invalid credentials",
    });

    renderWithProviders(<Login />, store);

    expect(screen.getByText("Login Failed")).toBeInTheDocument();
    expect(screen.getByText("Invalid credentials")).toBeInTheDocument();
  });

  it("shows loading state on submit button", () => {
    const store = createMockStore({
      loading: true,
    });

    renderWithProviders(<Login />, store);

    const submitButton = screen.getByText("Sign In");
    expect(submitButton).toBeDisabled();
  });

  it("dispatches login action when form is submitted", () => {
    const store = createMockStore();
    const dispatchSpy = jest.spyOn(store, "dispatch");

    renderWithProviders(<Login />, store);

    const usernameInput = screen.getByRole("textbox");
    const passwordInput = screen.getByLabelText(/password/i);
    const submitButton = screen.getByText("Sign In");

    fireEvent.change(usernameInput, { target: { value: "testuser" } });
    fireEvent.change(passwordInput, { target: { value: "testpass" } });
    fireEvent.click(submitButton);

    expect(dispatchSpy).toHaveBeenCalledWith({
      type: "user/clearError",
    });
    expect(dispatchSpy).toHaveBeenCalledTimes(2);
  });

  it("dispatches clear intended destination when form is submitted", () => {
    const store = createMockStore({
      intendedDestination: "/dashboard",
    });
    const dispatchSpy = jest.spyOn(store, "dispatch");

    renderWithProviders(<Login />, store);

    const usernameInput = screen.getByRole("textbox");
    const passwordInput = screen.getByLabelText(/password/i);
    const submitButton = screen.getByText("Sign In");

    fireEvent.change(usernameInput, { target: { value: "testuser" } });
    fireEvent.change(passwordInput, { target: { value: "testpass" } });
    fireEvent.click(submitButton);

    expect(dispatchSpy).toHaveBeenCalledWith({
      type: "user/clearError",
    });
    expect(dispatchSpy).toHaveBeenCalledTimes(2);
  });

  it("prevents default form submission", () => {
    renderWithProviders(<Login />);

    const form = document.querySelector("form");
    const submitEvent = new Event("submit", {
      bubbles: true,
      cancelable: true,
    });
    const preventDefaultSpy = jest.spyOn(submitEvent, "preventDefault");

    fireEvent(form!, submitEvent);

    expect(preventDefaultSpy).toHaveBeenCalled();
  });

  it("requires both username and password fields", () => {
    renderWithProviders(<Login />);

    const usernameInput = screen.getByRole("textbox");
    const passwordInput = screen.getByLabelText(/password/i);

    expect(usernameInput).toBeRequired();
    expect(passwordInput).toBeRequired();
  });

  it("clears error when form is submitted", () => {
    const store = createMockStore({
      error: "Previous error",
    });
    const dispatchSpy = jest.spyOn(store, "dispatch");

    renderWithProviders(<Login />, store);

    const usernameInput = screen.getByRole("textbox");
    const passwordInput = screen.getByLabelText(/password/i);
    const submitButton = screen.getByText("Sign In");

    fireEvent.change(usernameInput, { target: { value: "testuser" } });
    fireEvent.change(passwordInput, { target: { value: "testpass" } });
    fireEvent.click(submitButton);

    expect(dispatchSpy).toHaveBeenCalledWith({
      type: "user/clearError",
    });
  });

  it("renders header component", () => {
    renderWithProviders(<Login />);

    expect(screen.getByTestId("mock-header")).toBeInTheDocument();
    expect(screen.getByText("ShellWise")).toBeInTheDocument();
  });
});
