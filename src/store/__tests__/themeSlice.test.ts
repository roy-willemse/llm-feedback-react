import themeReducer, { toggleTheme } from "../themeSlice";

describe("themeSlice", () => {
  it("should have light theme as initial state", () => {
    const initialState = themeReducer(undefined, { type: "unknown" });
    expect(initialState.mode).toBe("light");
  });

  it("should toggle theme from light to dark", () => {
    const initialState = { mode: "light" as const };
    const newState = themeReducer(initialState, toggleTheme());
    expect(newState.mode).toBe("dark");
  });

  it("should toggle theme from dark to light", () => {
    const initialState = { mode: "dark" as const };
    const newState = themeReducer(initialState, toggleTheme());
    expect(newState.mode).toBe("light");
  });

  it("should return same state for unknown action", () => {
    const initialState = { mode: "light" as const };
    const newState = themeReducer(initialState, { type: "unknown" });
    expect(newState).toBe(initialState);
  });
});
