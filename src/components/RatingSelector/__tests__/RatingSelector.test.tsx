import { render, screen, fireEvent } from "@testing-library/react";

import RatingSelector from "../index";

const mockOnChange = jest.fn();

describe("RatingSelector", () => {
  beforeEach(() => {
    mockOnChange.mockClear();
  });

  it("renders all five rating options", () => {
    render(
      <RatingSelector label="Test" value={null} onChange={mockOnChange} />
    );

    const radioButtons = screen.getAllByRole("radio", { hidden: true });
    expect(radioButtons).toHaveLength(5);
  });

  it("calls onChange with correct value when rating is selected", () => {
    render(
      <RatingSelector label="Test" value={null} onChange={mockOnChange} />
    );

    const radioButtons = screen.getAllByRole("radio", { hidden: true });
    if (radioButtons[2]) {
      fireEvent.click(radioButtons[2]);
    }

    expect(mockOnChange).toHaveBeenCalledWith(3);
  });

  it("shows selected rating value", () => {
    render(<RatingSelector label="Test" value={3} onChange={mockOnChange} />);

    const radioButtons = screen.getAllByRole("radio", { hidden: true });
    expect(radioButtons[2]).toBeChecked();
    expect(radioButtons[0]).not.toBeChecked();
    expect(radioButtons[4]).not.toBeChecked();
  });

  it("renders with required label", () => {
    const label = "Rate this";
    render(
      <RatingSelector label={label} value={null} onChange={mockOnChange} />
    );

    expect(screen.getByText(label)).toBeInTheDocument();
  });

  it("renders with description when provided", () => {
    const description = "Rate from 1 to 5";
    render(
      <RatingSelector
        label="Test"
        description={description}
        value={null}
        onChange={mockOnChange}
      />
    );

    expect(screen.getByText(description)).toBeInTheDocument();
  });

  it("renders without description when not provided", () => {
    render(
      <RatingSelector label="Test" value={null} onChange={mockOnChange} />
    );

    const formControl = screen.getByRole("group");
    expect(formControl).toBeInTheDocument();
  });

  it("handles error state", () => {
    render(
      <RatingSelector label="Test" value={null} onChange={mockOnChange} error />
    );

    const formControl = screen.getByRole("group");
    expect(formControl).toBeInTheDocument();
  });

  it("handles null value correctly", () => {
    render(
      <RatingSelector label="Test" value={null} onChange={mockOnChange} />
    );

    const radioButtons = screen.getAllByRole("radio", { hidden: true });
    radioButtons.forEach((button) => {
      expect(button).not.toBeChecked();
    });
  });
});
