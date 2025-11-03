import { render, screen, fireEvent } from "@testing-library/react";

import EmptyChatState from "../index";

const mockOnNewChat = jest.fn();

describe("EmptyChatState", () => {
  beforeEach(() => {
    mockOnNewChat.mockClear();
  });

  it("renders all static content correctly", () => {
    render(<EmptyChatState onNewChat={mockOnNewChat} />);

    expect(screen.getByText("No conversations yet")).toBeInTheDocument();
    expect(
      screen.getByText(
        "Start your first conversation to explore the RAG-powered chat experience"
      )
    ).toBeInTheDocument();
    expect(screen.getByText("Start New Chat")).toBeInTheDocument();
  });

  it("calls onNewChat when button is clicked", () => {
    render(<EmptyChatState onNewChat={mockOnNewChat} />);

    const button = screen.getByText("Start New Chat");
    fireEvent.click(button);

    expect(mockOnNewChat).toHaveBeenCalledTimes(1);
  });

  it("shows loading state when isLoading is true", () => {
    render(<EmptyChatState onNewChat={mockOnNewChat} isLoading />);

    expect(screen.getByText("Creating...")).toBeInTheDocument();
    expect(screen.queryByText("Start New Chat")).not.toBeInTheDocument();
  });

  it("disables button when loading", () => {
    render(<EmptyChatState onNewChat={mockOnNewChat} isLoading />);

    const button = screen.getByRole("button");
    expect(button).toBeDisabled();
  });

  it("enables button when not loading", () => {
    render(<EmptyChatState onNewChat={mockOnNewChat} isLoading={false} />);

    const button = screen.getByRole("button");
    expect(button).not.toBeDisabled();
  });

  it("renders without crashing", () => {
    render(<EmptyChatState onNewChat={mockOnNewChat} />);

    expect(screen.getByRole("button")).toBeInTheDocument();
  });

  it("defaults isLoading to false", () => {
    render(<EmptyChatState onNewChat={mockOnNewChat} />);

    expect(screen.getByText("Start New Chat")).toBeInTheDocument();
    expect(screen.queryByText("Creating...")).not.toBeInTheDocument();
  });
});
