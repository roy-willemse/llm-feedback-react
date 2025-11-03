import { ThemeProvider, createTheme } from "@mui/material/styles";
import { render, screen } from "@testing-library/react";

import ModelBadge from "../index";
import "../../../theme";

const theme = createTheme({
  palette: {
    modelBadge: {
      main: "#e3f2fd",
    },
  },
});

const renderWithTheme = (component: React.ReactElement) => {
  return render(<ThemeProvider theme={theme}>{component}</ThemeProvider>);
};

describe("ModelBadge", () => {
  it("renders the model name correctly", () => {
    const modelName = "GPT-4";
    renderWithTheme(<ModelBadge name={modelName} />);

    const badge = screen.getByText(modelName);
    expect(badge).toBeInTheDocument();
  });

  it("applies correct styling", () => {
    const modelName = "Claude-3";
    renderWithTheme(<ModelBadge name={modelName} />);

    const badge = screen.getByText(modelName);
    expect(badge).toHaveClass("MuiTypography-caption");
  });

  it("handles empty model name", () => {
    const { container } = renderWithTheme(<ModelBadge name="" />);

    const badge = container.querySelector(".MuiTypography-caption");
    expect(badge).toBeInTheDocument();
    expect(badge).toHaveTextContent("");
  });

  it("handles long model names", () => {
    const longModelName = "Very Long Model Name That Should Still Work";
    renderWithTheme(<ModelBadge name={longModelName} />);

    const badge = screen.getByText(longModelName);
    expect(badge).toBeInTheDocument();
  });
});
