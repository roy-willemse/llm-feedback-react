import { configureStore } from "@reduxjs/toolkit";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { Provider } from "react-redux";
import { BrowserRouter } from "react-router-dom";

import chatReducer, { type ChatConversation } from "../../../store/chatSlice";
import ChatContainer from "../index";

const mockUseChat = {
  submitConversationFeedbackHelper: jest.fn(),
  updateConversation: jest.fn(),
  deleteConversation: jest.fn(),
};

jest.mock("../../../hooks/useChat", () => ({
  useChat: () => mockUseChat,
}));

jest.mock("../../ModelAnswers", () => {
  return function MockModelAnswers({ questionId }: { questionId: string }) {
    return <div data-testid={`model-answers-${questionId}`}>Model Answers</div>;
  };
});

jest.mock("../styled", () => ({
  ScrollableBox: ({ children, ...props }: any) => (
    <div data-testid="scrollable-box" {...props}>
      {children}
    </div>
  ),
}));

const mockConversation: ChatConversation = {
  id: "test-conversation-id",
  title: "Test Conversation",
  questions: [
    {
      id: "question-1",
      content: "Test question",
      conversationId: "test-conversation-id",
      timestamp: "2021-01-01",
      feedback: null,
    },
    {
      id: "question-2",
      content: "Another question",
      conversationId: "test-conversation-id",
      timestamp: "2021-01-01",
      feedback: null,
    },
  ],
  answers: [],
  date: "2021-01-01",
  isFetched: true,
  isError: false,
};

const createMockStore = (initialState?: any) => {
  return configureStore({
    reducer: {
      chat: chatReducer,
    },
    preloadedState: {
      chat: {
        conversation: {
          all: [],
          active: mockConversation,
          loading: false,
          hasFetched: false,
        },
        model: {
          all: [],
          loading: false,
          hasFetched: false,
        },
        ...initialState,
      },
    },
  });
};

const renderWithProvider = (
  component: React.ReactElement,
  store = createMockStore()
) => {
  return render(
    <Provider store={store}>
      <BrowserRouter>{component}</BrowserRouter>
    </Provider>
  );
};

describe("ChatContainer", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("renders conversation header with title", () => {
    renderWithProvider(<ChatContainer />);

    expect(screen.getByText("Test Conversation")).toBeInTheDocument();
  });

  it("renders new conversation when no title is available", () => {
    const store = createMockStore({
      conversation: {
        all: [],
        active: { ...mockConversation, title: null },
        loading: false,
        hasFetched: false,
      },
    });

    renderWithProvider(<ChatContainer />, store);

    expect(screen.getByText("New Conversation")).toBeInTheDocument();
  });

  it("renders close conversation button", () => {
    renderWithProvider(<ChatContainer />);

    expect(screen.getByText("Close conversation")).toBeInTheDocument();
  });

  it("renders questions and answers", () => {
    renderWithProvider(<ChatContainer />);

    expect(screen.getByTestId("model-answers-question-1")).toBeInTheDocument();
    expect(screen.getByTestId("model-answers-question-2")).toBeInTheDocument();
    expect(screen.getAllByText("Model Answers")).toHaveLength(2);
  });

  it("renders chat input component", () => {
    renderWithProvider(<ChatContainer />);

    expect(screen.getByRole("textbox")).toBeInTheDocument();
  });

  it("renders feedback FAB", () => {
    renderWithProvider(<ChatContainer />);

    expect(screen.getByTestId("ChatIcon")).toBeInTheDocument();
  });

  it("opens feedback modal when close conversation button is clicked", () => {
    renderWithProvider(<ChatContainer />);

    const closeButton = screen.getByText("Close conversation");
    fireEvent.click(closeButton);

    expect(screen.getByText("Conversation Feedback")).toBeInTheDocument();
  });

  it("opens feedback modal when feedback FAB is clicked", () => {
    renderWithProvider(<ChatContainer />);

    const feedbackFAB = screen.getByTestId("ChatIcon");
    fireEvent.click(feedbackFAB);

    expect(screen.getByText("Conversation Feedback")).toBeInTheDocument();
  });

  it("closes feedback modal when modal is closed", async () => {
    renderWithProvider(<ChatContainer />);

    const closeButton = screen.getByText("Close conversation");
    fireEvent.click(closeButton);

    expect(screen.getByText("Conversation Feedback")).toBeInTheDocument();

    const modalCloseButton = screen.getByText("Cancel");
    fireEvent.click(modalCloseButton);

    await waitFor(() => {
      expect(
        screen.queryByText("Conversation Feedback")
      ).not.toBeInTheDocument();
    });
  });

  it("handles empty questions array", () => {
    const store = createMockStore({
      conversation: {
        all: [],
        active: { ...mockConversation, questions: [] },
        loading: false,
        hasFetched: false,
      },
    });

    renderWithProvider(<ChatContainer />, store);

    expect(
      screen.queryByTestId("model-answers-question-1")
    ).not.toBeInTheDocument();
    expect(screen.getByRole("textbox")).toBeInTheDocument();
  });

  it("handles null active conversation", () => {
    const store = createMockStore({
      conversation: {
        all: [],
        active: null,
        loading: false,
        hasFetched: false,
      },
    });

    renderWithProvider(<ChatContainer />, store);

    expect(screen.queryByText("New Conversation")).not.toBeInTheDocument();
    expect(
      screen.queryByTestId("model-answers-question-1")
    ).not.toBeInTheDocument();
  });

  it("renders without crashing", () => {
    renderWithProvider(<ChatContainer />);

    expect(screen.getByText("Test Conversation")).toBeInTheDocument();
  });
});
