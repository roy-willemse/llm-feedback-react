import { render, screen } from "@testing-library/react";
import { Provider } from "react-redux";
import { configureStore } from "@reduxjs/toolkit";

import Question from "../index";
import chatReducer from "../../../store/chatSlice";
import type { Question as QuestionType } from "../../../types/chat";

const createMockStore = (questions: QuestionType[] = []) => {
  return configureStore({
    reducer: {
      chat: chatReducer,
    },
    preloadedState: {
      chat: {
        conversation: {
          all: [],
          active: {
            id: "conv-1",
            title: "Test Conversation",
            date: "2024-01-01T00:00:00Z",
            isFetched: true,
            isError: false,
            questions,
            answers: [],
          },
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

const mockQuestion: QuestionType = {
  id: "q-1",
  conversationId: "conv-1",
  content: "What is artificial intelligence?",
  timestamp: "2024-01-01T10:30:00Z",
  feedback: null,
};

const renderWithProvider = (component: React.ReactElement, store: any) => {
  return render(<Provider store={store}>{component}</Provider>);
};

describe("Question", () => {
  describe("rendering", () => {
    it("should render question content", () => {
      const store = createMockStore([mockQuestion]);

      renderWithProvider(<Question questionId="q-1" />, store);

      expect(
        screen.getByText("What is artificial intelligence?")
      ).toBeInTheDocument();
    });

    it("should render formatted timestamp", () => {
      const store = createMockStore([mockQuestion]);

      renderWithProvider(<Question questionId="q-1" />, store);

      expect(screen.getByText(/01-01-2024 \d{2}:\d{2}/)).toBeInTheDocument();
    });

    it("should render empty content when question is not found", () => {
      const store = createMockStore([]);

      const { container } = renderWithProvider(
        <Question questionId="nonexistent" />,
        store
      );

      const contentElement = container.querySelector("p");
      expect(contentElement).toBeInTheDocument();
      expect(contentElement?.textContent).toBe("");
    });

    it("should render empty timestamp when question is not found", () => {
      const store = createMockStore([]);

      const { container } = renderWithProvider(
        <Question questionId="nonexistent" />,
        store
      );

      const timestampElement = container.querySelector("span");
      expect(timestampElement).toBeInTheDocument();
    });
  });

  describe("timestamp formatting", () => {
    it("should format timestamp correctly for different dates", () => {
      const questionWithDifferentDate: QuestionType = {
        ...mockQuestion,
        timestamp: "2023-12-25T15:45:30Z",
      };

      const store = createMockStore([questionWithDifferentDate]);

      renderWithProvider(<Question questionId="q-1" />, store);

      expect(screen.getByText(/25-12-2023 \d{2}:\d{2}/)).toBeInTheDocument();
    });

    it("should handle midnight timestamp", () => {
      const questionWithMidnight: QuestionType = {
        ...mockQuestion,
        timestamp: "2024-01-01T00:00:00Z",
      };

      const store = createMockStore([questionWithMidnight]);

      renderWithProvider(<Question questionId="q-1" />, store);

      expect(screen.getByText(/01-01-2024 \d{2}:\d{2}/)).toBeInTheDocument();
    });

    it("should handle end of day timestamp", () => {
      const questionWithEndOfDay: QuestionType = {
        ...mockQuestion,
        timestamp: "2024-01-01T23:59:59Z",
      };

      const store = createMockStore([questionWithEndOfDay]);

      renderWithProvider(<Question questionId="q-1" />, store);

      expect(
        screen.getByText(/01-01-2024 \d{2}:\d{2}|\d{2}-01-2024 \d{2}:\d{2}/)
      ).toBeInTheDocument();
    });
  });

  describe("content variations", () => {
    it("should render short question content", () => {
      const shortQuestion: QuestionType = {
        ...mockQuestion,
        content: "Hello?",
      };

      const store = createMockStore([shortQuestion]);

      renderWithProvider(<Question questionId="q-1" />, store);

      expect(screen.getByText("Hello?")).toBeInTheDocument();
    });

    it("should render long question content", () => {
      const longQuestion: QuestionType = {
        ...mockQuestion,
        content:
          "This is a very long question that spans multiple lines and contains a lot of detailed information about artificial intelligence, machine learning, and other related topics in computer science.",
      };

      const store = createMockStore([longQuestion]);

      renderWithProvider(<Question questionId="q-1" />, store);

      expect(screen.getByText(longQuestion.content)).toBeInTheDocument();
    });

    it("should render question with special characters", () => {
      const specialCharQuestion: QuestionType = {
        ...mockQuestion,
        content: "What is E=mc²? How does it relate to AI & ML?",
      };

      const store = createMockStore([specialCharQuestion]);

      renderWithProvider(<Question questionId="q-1" />, store);

      expect(
        screen.getByText("What is E=mc²? How does it relate to AI & ML?")
      ).toBeInTheDocument();
    });

    it("should render question with line breaks", () => {
      const multilineQuestion: QuestionType = {
        ...mockQuestion,
        content: "What is AI?\nHow does it work?\nWhat are its applications?",
      };

      const store = createMockStore([multilineQuestion]);

      const { container } = renderWithProvider(
        <Question questionId="q-1" />,
        store
      );

      const contentElement = container.querySelector("p");
      expect(contentElement?.textContent).toContain("What is AI?");
      expect(contentElement?.textContent).toContain("How does it work?");
      expect(contentElement?.textContent).toContain(
        "What are its applications?"
      );
    });
  });

  describe("multiple questions", () => {
    it("should render correct question when multiple questions exist", () => {
      const questions: QuestionType[] = [
        mockQuestion,
        {
          id: "q-2",
          conversationId: "conv-1",
          content: "What is machine learning?",
          timestamp: "2024-01-01T11:00:00Z",
          feedback: null,
        },
        {
          id: "q-3",
          conversationId: "conv-1",
          content: "What is deep learning?",
          timestamp: "2024-01-01T11:30:00Z",
          feedback: null,
        },
      ];

      const store = createMockStore(questions);

      renderWithProvider(<Question questionId="q-2" />, store);

      expect(screen.getByText("What is machine learning?")).toBeInTheDocument();
      expect(
        screen.queryByText("What is artificial intelligence?")
      ).not.toBeInTheDocument();
      expect(
        screen.queryByText("What is deep learning?")
      ).not.toBeInTheDocument();
    });
  });

  describe("edge cases", () => {
    it("should handle empty active conversation", () => {
      const storeWithoutActive = configureStore({
        reducer: {
          chat: chatReducer,
        },
        preloadedState: {
          chat: {
            conversation: {
              all: [],
              active: null,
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

      const { container } = renderWithProvider(
        <Question questionId="q-1" />,
        storeWithoutActive
      );

      const contentElement = container.querySelector("p");
      expect(contentElement?.textContent).toBe("");
    });

    it("should handle question with empty content", () => {
      const emptyQuestion: QuestionType = {
        ...mockQuestion,
        content: "",
      };

      const store = createMockStore([emptyQuestion]);

      const { container } = renderWithProvider(
        <Question questionId="q-1" />,
        store
      );

      const contentElement = container.querySelector("p");
      expect(contentElement?.textContent).toBe("");
    });

    it("should handle question with empty timestamp", () => {
      const questionWithoutTimestamp: QuestionType = {
        ...mockQuestion,
        timestamp: "",
      };

      const store = createMockStore([questionWithoutTimestamp]);

      renderWithProvider(<Question questionId="q-1" />, store);

      const timestampElement = screen.getByText("Invalid date");
      expect(timestampElement).toBeInTheDocument();
    });
  });

  describe("styling and layout", () => {
    it("should render with proper paper styling", () => {
      const store = createMockStore([mockQuestion]);

      renderWithProvider(<Question questionId="q-1" />, store);

      const paper = screen
        .getByText("What is artificial intelligence?")
        .closest("div");
      expect(paper).toBeInTheDocument();
    });

    it("should render timestamp with proper styling", () => {
      const store = createMockStore([mockQuestion]);

      renderWithProvider(<Question questionId="q-1" />, store);

      const timestamp = screen.getByText(/\d{2}-\d{2}-\d{4} \d{2}:\d{2}/);
      expect(timestamp).toBeInTheDocument();
    });
  });

  describe("performance", () => {
    it("should use shallow equal for selector optimization", () => {
      const store = createMockStore([mockQuestion]);

      const { rerender } = renderWithProvider(
        <Question questionId="q-1" />,
        store
      );

      expect(
        screen.getByText("What is artificial intelligence?")
      ).toBeInTheDocument();

      rerender(
        <Provider store={store}>
          <Question questionId="q-1" />
        </Provider>
      );

      expect(
        screen.getByText("What is artificial intelligence?")
      ).toBeInTheDocument();
    });
  });
});
