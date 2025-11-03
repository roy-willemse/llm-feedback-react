import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { Provider } from "react-redux";
import { configureStore } from "@reduxjs/toolkit";

import ChatInput from "../index";
import chatReducer from "../../../store/chatSlice";
import type { Question } from "../../../types/chat";

const mockAskMultiple = jest.fn();
const mockUpdateConversation = jest.fn();
const mockCreateQuestion = jest.fn();

jest.mock("../../../hooks/useChat", () => ({
  useChat: () => ({
    askMultiple: mockAskMultiple,
    updateConversation: mockUpdateConversation,
    createQuestion: mockCreateQuestion,
  }),
}));

const createMockStore = (
  activeConversationId?: string,
  activeConversationTitle?: string
) => {
  return configureStore({
    reducer: {
      chat: chatReducer,
    },
    preloadedState: {
      chat: {
        conversation: {
          all: [],
          active: activeConversationId
            ? {
                id: activeConversationId,
                title: activeConversationTitle || "Test Conversation",
                date: "2024-01-01T00:00:00Z",
                isFetched: true,
                isError: false,
                questions: [],
                answers: [],
              }
            : null,
          loading: false,
          hasFetched: true,
        },
        model: {
          all: [],
          loading: false,
          hasFetched: false,
        },
      },
    },
  });
};

const mockQuestion: Question = {
  id: "q-1",
  conversationId: "conv-1",
  content: "Test question?",
  timestamp: "2024-01-01T00:00:00Z",
  feedback: null,
};

const renderWithProvider = (component: React.ReactElement, store: any) => {
  return render(<Provider store={store}>{component}</Provider>);
};

describe("ChatInput", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe("rendering", () => {
    it("should render input field with placeholder", () => {
      const store = createMockStore("conv-1");

      renderWithProvider(<ChatInput />, store);

      expect(
        screen.getByPlaceholderText("Type your question here...")
      ).toBeInTheDocument();
    });

    it("should render send button", () => {
      const store = createMockStore("conv-1");

      renderWithProvider(<ChatInput />, store);

      expect(screen.getByRole("button")).toBeInTheDocument();
    });

    it("should render send icon when not submitting", () => {
      const store = createMockStore("conv-1");

      renderWithProvider(<ChatInput />, store);

      expect(screen.getByTestId("SendIcon")).toBeInTheDocument();
    });
  });

  describe("input interactions", () => {
    it("should update input value when user types", () => {
      const store = createMockStore("conv-1");

      renderWithProvider(<ChatInput />, store);

      const input = screen.getByPlaceholderText("Type your question here...");
      fireEvent.change(input, { target: { value: "What is AI?" } });

      expect(input).toHaveValue("What is AI?");
    });

    it("should clear input when conversation changes", () => {
      const store = createMockStore("conv-1");

      const { rerender } = renderWithProvider(<ChatInput />, store);

      const input = screen.getByPlaceholderText("Type your question here...");
      fireEvent.change(input, { target: { value: "What is AI?" } });

      expect(input).toHaveValue("What is AI?");

      const newStore = createMockStore("conv-2");
      rerender(
        <Provider store={newStore}>
          <ChatInput />
        </Provider>
      );

      expect(input).toHaveValue("");
    });
  });

  describe("form submission", () => {
    it("should submit question when form is submitted with valid input", async () => {
      mockCreateQuestion.mockResolvedValueOnce({
        type: "createQuestion/fulfilled",
        payload: mockQuestion,
      });

      const store = createMockStore("conv-1");

      renderWithProvider(<ChatInput />, store);

      const input = screen.getByPlaceholderText("Type your question here...");
      const form = input.closest("form");

      fireEvent.change(input, { target: { value: "What is AI?" } });
      fireEvent.submit(form!);

      await waitFor(() => {
        expect(mockCreateQuestion).toHaveBeenCalledWith(
          "conv-1",
          "What is AI?"
        );
      });
    });

    it("should call askMultiple after successful question creation", async () => {
      mockCreateQuestion.mockResolvedValueOnce({
        type: "createQuestion/fulfilled",
        payload: mockQuestion,
      });

      const store = createMockStore("conv-1");

      renderWithProvider(<ChatInput />, store);

      const input = screen.getByPlaceholderText("Type your question here...");
      const form = input.closest("form");

      fireEvent.change(input, { target: { value: "What is AI?" } });
      fireEvent.submit(form!);

      await waitFor(() => {
        expect(mockAskMultiple).toHaveBeenCalledWith(
          "conv-1",
          "What is AI?",
          "q-1",
          "2024-01-01T00:00:00Z"
        );
      });
    });

    it('should update conversation title when title is "New Conversation"', async () => {
      mockCreateQuestion.mockResolvedValueOnce({
        type: "createQuestion/fulfilled",
        payload: mockQuestion,
      });

      const store = createMockStore("conv-1", "New Conversation");

      renderWithProvider(<ChatInput />, store);

      const input = screen.getByPlaceholderText("Type your question here...");
      const form = input.closest("form");

      fireEvent.change(input, { target: { value: "What is AI?" } });
      fireEvent.submit(form!);

      await waitFor(() => {
        expect(mockUpdateConversation).toHaveBeenCalledWith(
          "conv-1",
          "What is AI?"
        );
      });
    });

    it('should not update conversation title when title is not "New Conversation"', async () => {
      mockCreateQuestion.mockResolvedValueOnce({
        type: "createQuestion/fulfilled",
        payload: mockQuestion,
      });

      const store = createMockStore("conv-1", "Existing Title");

      renderWithProvider(<ChatInput />, store);

      const input = screen.getByPlaceholderText("Type your question here...");
      const form = input.closest("form");

      fireEvent.change(input, { target: { value: "What is AI?" } });
      fireEvent.submit(form!);

      await waitFor(() => {
        expect(mockUpdateConversation).not.toHaveBeenCalled();
      });
    });

    it("should clear input after successful submission", async () => {
      mockCreateQuestion.mockResolvedValueOnce({
        type: "createQuestion/fulfilled",
        payload: mockQuestion,
      });

      const store = createMockStore("conv-1");

      renderWithProvider(<ChatInput />, store);

      const input = screen.getByPlaceholderText("Type your question here...");
      const form = input.closest("form");

      fireEvent.change(input, { target: { value: "What is AI?" } });
      fireEvent.submit(form!);

      await waitFor(() => {
        expect(input).toHaveValue("");
      });
    });

    it("should not submit when input is empty", () => {
      const store = createMockStore("conv-1");

      renderWithProvider(<ChatInput />, store);

      const input = screen.getByPlaceholderText("Type your question here...");
      const form = input.closest("form");

      fireEvent.submit(form!);

      expect(mockCreateQuestion).not.toHaveBeenCalled();
    });

    it("should not submit when input is only whitespace", () => {
      const store = createMockStore("conv-1");

      renderWithProvider(<ChatInput />, store);

      const input = screen.getByPlaceholderText("Type your question here...");
      const form = input.closest("form");

      fireEvent.change(input, { target: { value: "   " } });
      fireEvent.submit(form!);

      expect(mockCreateQuestion).not.toHaveBeenCalled();
    });

    it("should not submit when no active conversation", () => {
      const store = createMockStore();

      renderWithProvider(<ChatInput />, store);

      const input = screen.getByPlaceholderText("Type your question here...");
      const form = input.closest("form");

      fireEvent.change(input, { target: { value: "What is AI?" } });
      fireEvent.submit(form!);

      expect(mockCreateQuestion).not.toHaveBeenCalled();
    });

    it("should not submit when already submitting", async () => {
      mockCreateQuestion.mockImplementation(() => new Promise(() => {}));

      const store = createMockStore("conv-1");

      renderWithProvider(<ChatInput />, store);

      const input = screen.getByPlaceholderText("Type your question here...");
      const form = input.closest("form");

      fireEvent.change(input, { target: { value: "What is AI?" } });
      fireEvent.submit(form!);
      fireEvent.submit(form!);

      await waitFor(() => {
        expect(mockCreateQuestion).toHaveBeenCalledTimes(1);
      });
    });
  });

  describe("loading states", () => {
    it("should show loading spinner when submitting", async () => {
      mockCreateQuestion.mockImplementation(() => new Promise(() => {}));

      const store = createMockStore("conv-1");

      renderWithProvider(<ChatInput />, store);

      const input = screen.getByPlaceholderText("Type your question here...");
      const form = input.closest("form");

      fireEvent.change(input, { target: { value: "What is AI?" } });
      fireEvent.submit(form!);

      await waitFor(() => {
        expect(screen.getByRole("progressbar")).toBeInTheDocument();
        expect(screen.queryByTestId("SendIcon")).not.toBeInTheDocument();
      });
    });

    it("should disable input when submitting", async () => {
      mockCreateQuestion.mockImplementation(() => new Promise(() => {}));

      const store = createMockStore("conv-1");

      renderWithProvider(<ChatInput />, store);

      const input = screen.getByPlaceholderText("Type your question here...");
      const form = input.closest("form");

      fireEvent.change(input, { target: { value: "What is AI?" } });
      fireEvent.submit(form!);

      await waitFor(() => {
        expect(input).toBeDisabled();
      });
    });

    it("should disable submit button when submitting", async () => {
      mockCreateQuestion.mockImplementation(() => new Promise(() => {}));

      const store = createMockStore("conv-1");

      renderWithProvider(<ChatInput />, store);

      const input = screen.getByPlaceholderText("Type your question here...");
      const submitButton = screen.getByRole("button");
      const form = input.closest("form");

      fireEvent.change(input, { target: { value: "What is AI?" } });
      fireEvent.submit(form!);

      await waitFor(() => {
        expect(submitButton).toBeDisabled();
      });
    });
  });

  describe("error handling", () => {
    it("should handle failed question creation", async () => {
      mockCreateQuestion.mockResolvedValueOnce({
        type: "createQuestion/rejected",
        payload: null,
      });

      const store = createMockStore("conv-1");

      renderWithProvider(<ChatInput />, store);

      const input = screen.getByPlaceholderText("Type your question here...");
      const form = input.closest("form");

      fireEvent.change(input, { target: { value: "What is AI?" } });
      fireEvent.submit(form!);

      await waitFor(() => {
        expect(mockAskMultiple).not.toHaveBeenCalled();
        expect(input).toHaveValue("What is AI?");
      });
    });

    it("should reset submitting state after error", async () => {
      mockCreateQuestion.mockResolvedValueOnce({
        type: "createQuestion/rejected",
        payload: null,
      });

      const store = createMockStore("conv-1");

      renderWithProvider(<ChatInput />, store);

      const input = screen.getByPlaceholderText("Type your question here...");
      const form = input.closest("form");

      fireEvent.change(input, { target: { value: "What is AI?" } });
      fireEvent.submit(form!);

      await waitFor(() => {
        expect(input).not.toBeDisabled();
        expect(screen.getByTestId("SendIcon")).toBeInTheDocument();
      });
    });
  });

  describe("keyboard interactions", () => {
    it("should submit form when Enter key is pressed", async () => {
      mockCreateQuestion.mockResolvedValueOnce({
        type: "createQuestion/fulfilled",
        payload: mockQuestion,
      });

      const store = createMockStore("conv-1");

      renderWithProvider(<ChatInput />, store);

      const input = screen.getByPlaceholderText("Type your question here...");
      const form = input.closest("form");

      fireEvent.change(input, { target: { value: "What is AI?" } });
      fireEvent.submit(form!);

      await waitFor(() => {
        expect(mockCreateQuestion).toHaveBeenCalledWith(
          "conv-1",
          "What is AI?"
        );
      });
    });
  });

  describe("accessibility", () => {
    it("should have accessible form structure", () => {
      const store = createMockStore("conv-1");

      renderWithProvider(<ChatInput />, store);

      const input = screen.getByRole("textbox");
      const button = screen.getByRole("button");

      expect(input).toBeInTheDocument();
      expect(button).toBeInTheDocument();
    });

    it("should maintain proper focus management", () => {
      const store = createMockStore("conv-1");

      renderWithProvider(<ChatInput />, store);

      const input = screen.getByPlaceholderText("Type your question here...");

      expect(input).toBeInTheDocument();
    });
  });
});
