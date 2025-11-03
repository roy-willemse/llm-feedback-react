import { ThemeProvider, createTheme } from "@mui/material/styles";
import { render, screen } from "@testing-library/react";

import FeedbackChip from "../index";

const theme = createTheme();

const renderWithTheme = (component: React.ReactElement) => {
  return render(<ThemeProvider theme={theme}>{component}</ThemeProvider>);
};

describe("FeedbackChip", () => {
  it("renders open status chip correctly", () => {
    renderWithTheme(<FeedbackChip status="open" />);

    expect(screen.getByText("open")).toBeInTheDocument();
  });

  it("renders sending status chip with loading indicator", () => {
    renderWithTheme(<FeedbackChip status="sending" />);

    expect(screen.getByText("sending")).toBeInTheDocument();
    expect(screen.getByRole("progressbar")).toBeInTheDocument();
  });

  it("renders completed status chip correctly", () => {
    renderWithTheme(<FeedbackChip status="completed" />);

    expect(screen.getByText("completed")).toBeInTheDocument();
  });

  it("defaults to open status when no status provided", () => {
    renderWithTheme(<FeedbackChip status={undefined} />);

    expect(screen.getByText("open")).toBeInTheDocument();
  });

  it("renders without crashing", () => {
    renderWithTheme(<FeedbackChip status="open" />);

    expect(screen.getByText("open")).toBeInTheDocument();
  });
});
