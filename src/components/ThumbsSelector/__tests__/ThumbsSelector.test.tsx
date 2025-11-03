import { render, screen, fireEvent } from "@testing-library/react";

import ThumbsSelector from "../index";

const mockOnChange = jest.fn();

describe("ThumbsSelector", () => {
  beforeEach(() => {
    mockOnChange.mockClear();
  });

  it("renders all three options", () => {
    render(<ThumbsSelector value={null} onChange={mockOnChange} />);

    const radioButtons = screen.getAllByRole("radio", { hidden: true });
    expect(radioButtons).toHaveLength(3);
  });

  it("calls onChange with correct value when option is selected", () => {
    render(<ThumbsSelector value={null} onChange={mockOnChange} />);

    const radioButtons = screen.getAllByRole("radio", { hidden: true });
    if (radioButtons[0]) {
      fireEvent.click(radioButtons[0]);
    }

    expect(mockOnChange).toHaveBeenCalledWith(1);
  });

  it("shows selected value", () => {
    render(<ThumbsSelector value={1} onChange={mockOnChange} />);

    const radioButtons = screen.getAllByRole("radio", { hidden: true });
    expect(radioButtons[0]).toBeChecked();
    expect(radioButtons[1]).not.toBeChecked();
    expect(radioButtons[2]).not.toBeChecked();
  });

  it("renders with label when provided", () => {
    const label = "Test Label";
    render(
      <ThumbsSelector label={label} value={null} onChange={mockOnChange} />
    );

    expect(screen.getByText(label)).toBeInTheDocument();
  });

  it("renders without label when not provided", () => {
    render(<ThumbsSelector value={null} onChange={mockOnChange} />);

    const formControl = screen.getByRole("group");
    expect(formControl).toBeInTheDocument();
  });

  it("handles error state", () => {
    render(<ThumbsSelector value={null} onChange={mockOnChange} error />);

    const formControl = screen.getByRole("group");
    expect(formControl).toBeInTheDocument();
  });

  it("handles null value correctly", () => {
    render(<ThumbsSelector value={null} onChange={mockOnChange} />);

    const radioButtons = screen.getAllByRole("radio", { hidden: true });
    radioButtons.forEach((button) => {
      expect(button).not.toBeChecked();
    });
  });
});
