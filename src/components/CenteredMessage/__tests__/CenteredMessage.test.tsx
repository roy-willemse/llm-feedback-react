import { render, screen } from "@testing-library/react";

import CenteredMessage from "../index";

describe("CenteredMessage", () => {
  it("renders children content correctly", () => {
    const testMessage = "Test message content";
    render(<CenteredMessage>{testMessage}</CenteredMessage>);

    expect(screen.getByText(testMessage)).toBeInTheDocument();
  });

  it("handles complex children elements", () => {
    const complexContent = (
      <div>
        <h2>Title</h2>
        <p>Description</p>
      </div>
    );

    render(<CenteredMessage>{complexContent}</CenteredMessage>);

    expect(screen.getByText("Title")).toBeInTheDocument();
    expect(screen.getByText("Description")).toBeInTheDocument();
  });

  it("renders without crashing", () => {
    render(<CenteredMessage>Simple text</CenteredMessage>);

    expect(screen.getByText("Simple text")).toBeInTheDocument();
  });

  it("accepts empty children", () => {
    const { container } = render(<CenteredMessage>{null}</CenteredMessage>);
    expect(container.firstChild).toBeInTheDocument();
  });
});
