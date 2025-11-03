import { render, screen, fireEvent } from "@testing-library/react";

import ConversationHeader from "../index";

jest.mock("../../AnimatedTitle", () => {
  return function MockAnimatedTitle({
    title,
    variant,
  }: {
    title: string;
    variant: string;
  }) {
    return (
      <div data-testid="animated-title" data-variant={variant}>
        {title}
      </div>
    );
  };
});

jest.mock("../../DeleteConversationButton", () => {
  return function MockDeleteConversationButton({
    onDelete,
    conversationId,
  }: {
    onDelete: (conversationId: string) => void;
    conversationId: string;
  }) {
    return (
      <button
        data-testid="delete-button"
        onClick={() => onDelete(conversationId)}
      >
        Delete
      </button>
    );
  };
});

describe("ConversationHeader", () => {
  const mockOnSaveTitle = jest.fn();
  const mockOnDeleteConversation = jest.fn();
  const testConversationId = "test-conversation-id";

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("renders title correctly", () => {
    render(
      <ConversationHeader
        title="Test Conversation"
        onSaveTitle={mockOnSaveTitle}
        onDeleteConversation={mockOnDeleteConversation}
        conversationId={testConversationId}
      />
    );

    expect(screen.getByTestId("animated-title")).toHaveTextContent(
      "Test Conversation"
    );
  });

  it("renders with default variant h5", () => {
    render(
      <ConversationHeader
        title="Test Conversation"
        onSaveTitle={mockOnSaveTitle}
        onDeleteConversation={mockOnDeleteConversation}
        conversationId={testConversationId}
      />
    );

    expect(screen.getByTestId("animated-title")).toHaveAttribute(
      "data-variant",
      "h5"
    );
  });

  it("renders with custom variant", () => {
    render(
      <ConversationHeader
        title="Test Conversation"
        onSaveTitle={mockOnSaveTitle}
        onDeleteConversation={mockOnDeleteConversation}
        conversationId={testConversationId}
        variant="h3"
      />
    );

    expect(screen.getByTestId("animated-title")).toHaveAttribute(
      "data-variant",
      "h3"
    );
  });

  it("shows edit and delete buttons when not editing", () => {
    render(
      <ConversationHeader
        title="Test Conversation"
        onSaveTitle={mockOnSaveTitle}
        onDeleteConversation={mockOnDeleteConversation}
        conversationId={testConversationId}
      />
    );

    expect(screen.getByLabelText("Edit Title")).toBeInTheDocument();
    expect(screen.getByTestId("delete-button")).toBeInTheDocument();
  });

  it("enters edit mode when edit button is clicked", () => {
    render(
      <ConversationHeader
        title="Test Conversation"
        onSaveTitle={mockOnSaveTitle}
        onDeleteConversation={mockOnDeleteConversation}
        conversationId={testConversationId}
      />
    );

    const editButton = screen.getByLabelText("Edit Title");
    fireEvent.click(editButton);

    expect(screen.getByDisplayValue("Test Conversation")).toBeInTheDocument();
    expect(screen.getByLabelText("Save changes")).toBeInTheDocument();
    expect(screen.getByLabelText("Cancel")).toBeInTheDocument();
  });

  it("saves changes when save button is clicked", () => {
    render(
      <ConversationHeader
        title="Test Conversation"
        onSaveTitle={mockOnSaveTitle}
        onDeleteConversation={mockOnDeleteConversation}
        conversationId={testConversationId}
      />
    );

    const editButton = screen.getByLabelText("Edit Title");
    fireEvent.click(editButton);

    const input = screen.getByDisplayValue("Test Conversation");
    fireEvent.change(input, { target: { value: "New Title" } });

    const saveButton = screen.getByLabelText("Save changes");
    fireEvent.click(saveButton);

    expect(mockOnSaveTitle).toHaveBeenCalledWith("New Title");
    expect(screen.getByTestId("animated-title")).toHaveTextContent(
      "Test Conversation"
    );
  });

  it("cancels changes when cancel button is clicked", () => {
    render(
      <ConversationHeader
        title="Test Conversation"
        onSaveTitle={mockOnSaveTitle}
        onDeleteConversation={mockOnDeleteConversation}
        conversationId={testConversationId}
      />
    );

    const editButton = screen.getByLabelText("Edit Title");
    fireEvent.click(editButton);

    const input = screen.getByDisplayValue("Test Conversation");
    fireEvent.change(input, { target: { value: "New Title" } });

    const cancelButton = screen.getByLabelText("Cancel");
    fireEvent.click(cancelButton);

    expect(mockOnSaveTitle).not.toHaveBeenCalled();
    expect(screen.getByTestId("animated-title")).toHaveTextContent(
      "Test Conversation"
    );
  });

  it("saves changes when Enter key is pressed", () => {
    render(
      <ConversationHeader
        title="Test Conversation"
        onSaveTitle={mockOnSaveTitle}
        onDeleteConversation={mockOnDeleteConversation}
        conversationId={testConversationId}
      />
    );

    const editButton = screen.getByLabelText("Edit Title");
    fireEvent.click(editButton);

    const input = screen.getByDisplayValue("Test Conversation");
    fireEvent.change(input, { target: { value: "New Title" } });
    fireEvent.keyDown(input, { key: "Enter" });

    expect(mockOnSaveTitle).toHaveBeenCalledWith("New Title");
  });

  it("cancels changes when Escape key is pressed", () => {
    render(
      <ConversationHeader
        title="Test Conversation"
        onSaveTitle={mockOnSaveTitle}
        onDeleteConversation={mockOnDeleteConversation}
        conversationId={testConversationId}
      />
    );

    const editButton = screen.getByLabelText("Edit Title");
    fireEvent.click(editButton);

    const input = screen.getByDisplayValue("Test Conversation");
    fireEvent.change(input, { target: { value: "New Title" } });
    fireEvent.keyDown(input, { key: "Escape" });

    expect(mockOnSaveTitle).not.toHaveBeenCalled();
    expect(screen.getByTestId("animated-title")).toHaveTextContent(
      "Test Conversation"
    );
  });

  it("does not save when title is empty", () => {
    render(
      <ConversationHeader
        title="Test Conversation"
        onSaveTitle={mockOnSaveTitle}
        onDeleteConversation={mockOnDeleteConversation}
        conversationId={testConversationId}
      />
    );

    const editButton = screen.getByLabelText("Edit Title");
    fireEvent.click(editButton);

    const input = screen.getByDisplayValue("Test Conversation");
    fireEvent.change(input, { target: { value: "   " } });

    const saveButton = screen.getByLabelText("Save changes");
    fireEvent.click(saveButton);

    expect(mockOnSaveTitle).not.toHaveBeenCalled();
  });

  it("does not save when title is unchanged", () => {
    render(
      <ConversationHeader
        title="Test Conversation"
        onSaveTitle={mockOnSaveTitle}
        onDeleteConversation={mockOnDeleteConversation}
        conversationId={testConversationId}
      />
    );

    const editButton = screen.getByLabelText("Edit Title");
    fireEvent.click(editButton);

    const saveButton = screen.getByLabelText("Save changes");
    fireEvent.click(saveButton);

    expect(mockOnSaveTitle).not.toHaveBeenCalled();
  });

  it("calls onDeleteConversation when delete button is clicked", () => {
    render(
      <ConversationHeader
        title="Test Conversation"
        onSaveTitle={mockOnSaveTitle}
        onDeleteConversation={mockOnDeleteConversation}
        conversationId={testConversationId}
      />
    );

    const deleteButton = screen.getByTestId("delete-button");
    fireEvent.click(deleteButton);

    expect(mockOnDeleteConversation).toHaveBeenCalledWith(testConversationId);
  });

  it("updates title when prop changes", () => {
    const { rerender } = render(
      <ConversationHeader
        title="Original Title"
        onSaveTitle={mockOnSaveTitle}
        onDeleteConversation={mockOnDeleteConversation}
        conversationId={testConversationId}
      />
    );

    expect(screen.getByTestId("animated-title")).toHaveTextContent(
      "Original Title"
    );

    rerender(
      <ConversationHeader
        title="Updated Title"
        onSaveTitle={mockOnSaveTitle}
        onDeleteConversation={mockOnDeleteConversation}
        conversationId={testConversationId}
      />
    );

    expect(screen.getByTestId("animated-title")).toHaveTextContent(
      "Updated Title"
    );
  });
});
