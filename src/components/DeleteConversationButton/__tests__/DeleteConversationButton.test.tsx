import {
  render,
  screen,
  fireEvent,
  waitFor,
  act,
} from "@testing-library/react";
import { BrowserRouter } from "react-router-dom";
import React from "react";

import DeleteConversationButton from "../index";

const mockNavigate = jest.fn();

jest.mock("react-router-dom", () => ({
  ...jest.requireActual("react-router-dom"),
  useNavigate: () => mockNavigate,
}));

const renderWithRouter = (component: React.ReactElement) => {
  return render(<BrowserRouter>{component}</BrowserRouter>);
};

describe("DeleteConversationButton", () => {
  const mockOnDelete = jest.fn();
  const testConversationId = "test-conversation-id";

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("renders delete button", () => {
    renderWithRouter(
      <DeleteConversationButton
        onDelete={mockOnDelete}
        conversationId={testConversationId}
      />
    );

    expect(screen.getByLabelText("Delete conversation")).toBeInTheDocument();
  });

  it("opens dialog when delete button is clicked", () => {
    renderWithRouter(
      <DeleteConversationButton
        onDelete={mockOnDelete}
        conversationId={testConversationId}
      />
    );

    const deleteButton = screen.getByLabelText("Delete conversation");
    act(() => {
      fireEvent.click(deleteButton);
    });

    expect(screen.getByText("Delete Conversation")).toBeInTheDocument();
    expect(
      screen.getByText(
        "Are you sure you want to delete this conversation? This action cannot be undone."
      )
    ).toBeInTheDocument();
    expect(screen.getByText("Cancel")).toBeInTheDocument();
    expect(screen.getByText("Delete")).toBeInTheDocument();
  });

  it("closes dialog when cancel button is clicked", async () => {
    renderWithRouter(
      <DeleteConversationButton
        onDelete={mockOnDelete}
        conversationId={testConversationId}
      />
    );

    const deleteButton = screen.getByLabelText("Delete conversation");
    act(() => {
      fireEvent.click(deleteButton);
    });

    expect(screen.getByText("Delete Conversation")).toBeInTheDocument();

    const cancelButton = screen.getByText("Cancel");
    act(() => {
      fireEvent.click(cancelButton);
    });

    await waitFor(() => {
      expect(screen.queryByText("Delete Conversation")).not.toBeInTheDocument();
    });
  });

  it("calls onDelete and navigates when confirm delete is clicked", async () => {
    renderWithRouter(
      <DeleteConversationButton
        onDelete={mockOnDelete}
        conversationId={testConversationId}
      />
    );

    const deleteButton = screen.getByLabelText("Delete conversation");
    act(() => {
      fireEvent.click(deleteButton);
    });

    const confirmButton = screen.getByText("Delete");
    act(() => {
      fireEvent.click(confirmButton);
    });

    expect(mockOnDelete).toHaveBeenCalledWith(testConversationId);
    expect(mockNavigate).toHaveBeenCalledWith("/");

    await waitFor(() => {
      expect(screen.queryByText("Delete Conversation")).not.toBeInTheDocument();
    });
  });

  it("closes dialog when dialog backdrop is clicked", async () => {
    renderWithRouter(
      <DeleteConversationButton
        onDelete={mockOnDelete}
        conversationId={testConversationId}
      />
    );

    const deleteButton = screen.getByLabelText("Delete conversation");
    act(() => {
      fireEvent.click(deleteButton);
    });

    expect(screen.getByText("Delete Conversation")).toBeInTheDocument();

    const backdrop = document.querySelector(".MuiBackdrop-root");
    if (backdrop) {
      act(() => {
        fireEvent.click(backdrop);
      });
    }

    await waitFor(() => {
      expect(screen.queryByText("Delete Conversation")).not.toBeInTheDocument();
    });
  });

  it("is disabled when disabled prop is true", () => {
    renderWithRouter(
      <DeleteConversationButton
        onDelete={mockOnDelete}
        conversationId={testConversationId}
        disabled={true}
      />
    );

    const deleteButton = screen.getByLabelText("Delete conversation");
    expect(deleteButton).toBeDisabled();
  });

  it("is enabled when disabled prop is false", () => {
    renderWithRouter(
      <DeleteConversationButton
        onDelete={mockOnDelete}
        conversationId={testConversationId}
        disabled={false}
      />
    );

    const deleteButton = screen.getByLabelText("Delete conversation");
    expect(deleteButton).not.toBeDisabled();
  });

  it("is enabled by default when disabled prop is not provided", () => {
    renderWithRouter(
      <DeleteConversationButton
        onDelete={mockOnDelete}
        conversationId={testConversationId}
      />
    );

    const deleteButton = screen.getByLabelText("Delete conversation");
    expect(deleteButton).not.toBeDisabled();
  });

  it("has correct dialog accessibility attributes", () => {
    renderWithRouter(
      <DeleteConversationButton
        onDelete={mockOnDelete}
        conversationId={testConversationId}
      />
    );

    const deleteButton = screen.getByLabelText("Delete conversation");
    act(() => {
      fireEvent.click(deleteButton);
    });

    const dialog = screen.getByRole("dialog");
    expect(dialog).toHaveAttribute("aria-labelledby", "delete-dialog-title");
    expect(dialog).toHaveAttribute(
      "aria-describedby",
      "delete-dialog-description"
    );
  });
});
