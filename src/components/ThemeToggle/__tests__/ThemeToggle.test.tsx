import { configureStore } from "@reduxjs/toolkit";
import { render, screen, fireEvent } from "@testing-library/react";
import { Provider } from "react-redux";

import themeReducer from "../../../store/themeSlice";
import ThemeToggle from "../index";

const createMockStore = (initialTheme: "light" | "dark" = "light") => {
  return configureStore({
    reducer: {
      theme: themeReducer,
    },
    preloadedState: {
      theme: { mode: initialTheme },
    },
  });
};

const renderWithProvider = (
  component: React.ReactElement,
  store = createMockStore()
) => {
  return render(<Provider store={store}>{component}</Provider>);
};

describe("ThemeToggle", () => {
  it("renders dark mode icon when theme is light", () => {
    renderWithProvider(<ThemeToggle />);

    const button = screen.getByRole("button");
    expect(button).toBeInTheDocument();

    const darkModeIcon = button.querySelector('[data-testid="DarkModeIcon"]');
    expect(darkModeIcon).toBeInTheDocument();
  });

  it("renders light mode icon when theme is dark", () => {
    const store = createMockStore("dark");
    renderWithProvider(<ThemeToggle />, store);

    const button = screen.getByRole("button");
    const lightModeIcon = button.querySelector('[data-testid="LightModeIcon"]');
    expect(lightModeIcon).toBeInTheDocument();
  });

  it("dispatches toggle action when clicked", () => {
    const store = createMockStore();
    const dispatchSpy = jest.spyOn(store, "dispatch");

    renderWithProvider(<ThemeToggle />, store);

    const button = screen.getByRole("button");
    fireEvent.click(button);

    expect(dispatchSpy).toHaveBeenCalledWith({ type: "theme/toggleTheme" });
  });

  it("renders without crashing", () => {
    renderWithProvider(<ThemeToggle />);

    const button = screen.getByRole("button");
    expect(button).toBeInTheDocument();
  });
});
