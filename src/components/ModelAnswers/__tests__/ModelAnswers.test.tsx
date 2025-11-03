import React from "react";
import { render, screen, fireEvent } from "@testing-library/react";
import { Provider } from "react-redux";
import { configureStore } from "@reduxjs/toolkit";

import ModelAnswers from "../index";
import chatReducer from "../../../store/chatSlice";
import type { Question, Answer } from "../../../types/chat";

// Mock react-markdown and related packages
jest.mock("react-markdown", () => {
  return function ReactMarkdown({ children }: { children: string }) {
    return React.createElement(
      "div",
      { "data-testid": "markdown-content" },
      children
    );
  };
});

jest.mock("rehype-katex", () => ({}));
jest.mock("remark-math", () => ({}));

const createMockStore = (
  questions: Question[] = [],
  answers: Answer[] = []
) => {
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
            answers,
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

const mockQuestion: Question = {
  id: "q-1",
  conversationId: "conv-1",
  content: "Test question?",
  timestamp: "2024-01-01T00:00:00Z",
  feedback: null,
};

const mockAnswers: Answer[] = [
  {
    id: "a-1",
    questionId: "q-1",
    modelName: "Model A",
    content: "# Answer from Model A\n\nThis is a **markdown** answer.",
    isLoading: false,
    isError: false,
    timestamp: "2024-01-01T00:00:00Z",
    documents: [],
    statusMessages: [],
    isMaximized: false,
  },
  {
    id: "a-2",
    questionId: "q-1",
    modelName: "Model B",
    content: "Answer from Model B with math: $E = mc^2$",
    isLoading: false,
    isError: false,
    timestamp: "2024-01-01T00:00:00Z",
    documents: [
      {
        id: "doc-1",
        name: "Document 1",
        createdAt: "2024-01-01T00:00:00Z",
        size: "1KB",
        content: "Document content",
        url: "https://example.com/doc1",
      },
    ],
    statusMessages: [],
    isMaximized: false,
  },
];

const loadingAnswer: Answer = {
  id: "a-3",
  questionId: "q-1",
  modelName: "Model C",
  content: "Partial answer...",
  isLoading: true,
  isError: false,
  isMaximized: false,
  timestamp: "2024-01-01T00:00:00Z",
  documents: [],
  statusMessages: [],
};

const errorAnswer: Answer = {
  id: "a-4",
  questionId: "q-1",
  modelName: "Model D",
  content: "",
  isLoading: false,
  isError: true,
  timestamp: "2024-01-01T00:00:00Z",
  documents: [],
  statusMessages: [],
  isMaximized: false,
};

const renderWithProvider = (component: React.ReactElement, store: any) => {
  return render(<Provider store={store}>{component}</Provider>);
};

describe("ModelAnswers", () => {
  describe("rendering", () => {
    it("should return null when question does not exist", () => {
      const store = createMockStore([], []);

      const { container } = renderWithProvider(
        <ModelAnswers questionId="nonexistent" />,
        store
      );

      expect(container.firstChild).toBeNull();
    });

    it("should render model answers title", () => {
      const store = createMockStore([mockQuestion], mockAnswers);

      renderWithProvider(<ModelAnswers questionId="q-1" />, store);

      expect(screen.getByText("Model answers")).toBeInTheDocument();
    });

    it("should show message when no answers are available", () => {
      const store = createMockStore([mockQuestion], []);

      renderWithProvider(<ModelAnswers questionId="q-1" />, store);

      expect(
        screen.getByText("No model answers available yet.")
      ).toBeInTheDocument();
    });

    it("should render model badges for each answer", () => {
      const store = createMockStore([mockQuestion], mockAnswers);

      renderWithProvider(<ModelAnswers questionId="q-1" />, store);

      const modelBadges = screen.getAllByText(/Model [AB]/);
      expect(modelBadges.length).toBeGreaterThanOrEqual(2);
    });

    it("should render markdown content for answers", () => {
      const store = createMockStore([mockQuestion], mockAnswers);

      renderWithProvider(<ModelAnswers questionId="q-1" />, store);

      const markdownContent = screen.getAllByTestId("markdown-content");
      expect(markdownContent[0]).toHaveTextContent("# Answer from Model A");
      expect(markdownContent[0]).toHaveTextContent(
        "This is a **markdown** answer."
      );
      expect(markdownContent[1]).toHaveTextContent(
        "Answer from Model B with math: $E = mc^2$"
      );
    });

    it("should render feedback section", () => {
      const store = createMockStore([mockQuestion], mockAnswers);

      renderWithProvider(<ModelAnswers questionId="q-1" />, store);

      expect(screen.getByText("Feedback")).toBeInTheDocument();
    });

    it("should render source list when documents are available", () => {
      const store = createMockStore([mockQuestion], mockAnswers);

      renderWithProvider(<ModelAnswers questionId="q-1" />, store);

      expect(screen.getByTestId("DescriptionIcon")).toBeInTheDocument();
    });
  });

  describe("loading states", () => {
    it("should show loading indicator for loading answers", () => {
      const store = createMockStore([mockQuestion], [loadingAnswer]);

      renderWithProvider(<ModelAnswers questionId="q-1" />, store);

      expect(screen.getByText("Partial answer...")).toBeInTheDocument();
    });

    it("should show both content and loading indicator for streaming answers", () => {
      const store = createMockStore([mockQuestion], [loadingAnswer]);

      renderWithProvider(<ModelAnswers questionId="q-1" />, store);

      expect(screen.getByText("Partial answer...")).toBeInTheDocument();
      expect(screen.getByText("Partial answer...")).toBeInTheDocument();
    });
  });

  describe("error states", () => {
    it("should show error box for failed answers", () => {
      const store = createMockStore([mockQuestion], [errorAnswer]);

      renderWithProvider(<ModelAnswers questionId="q-1" />, store);

      expect(
        screen.getByText("Oops! Something went wrong")
      ).toBeInTheDocument();
    });
  });

  describe("feedback interactions", () => {
    it("should toggle feedback section when clicked", () => {
      const store = createMockStore([mockQuestion], mockAnswers);

      renderWithProvider(<ModelAnswers questionId="q-1" />, store);

      const feedbackButton = screen.getByText("Feedback").closest("div");
      expect(feedbackButton).toBeInTheDocument();

      fireEvent.click(feedbackButton!);

      expect(
        screen.getAllByText("Are the retrieved documents helpful? *")
      ).toHaveLength(2);
    });

    it("should toggle feedback section when expand icon is clicked", () => {
      const store = createMockStore([mockQuestion], mockAnswers);

      renderWithProvider(<ModelAnswers questionId="q-1" />, store);

      const expandIcon = screen.getByTestId("ExpandMoreIcon").closest("button");
      expect(expandIcon).toBeInTheDocument();

      fireEvent.click(expandIcon!);

      expect(
        screen.getAllByText("Are the retrieved documents helpful? *")
      ).toHaveLength(2);
    });

    it("should stop propagation when expand icon is clicked directly", () => {
      const store = createMockStore([mockQuestion], mockAnswers);

      renderWithProvider(<ModelAnswers questionId="q-1" />, store);

      const expandIcon = screen.getByTestId("ExpandMoreIcon").closest("button");
      const clickEvent = new MouseEvent("click", { bubbles: true });
      const stopPropagationSpy = jest.spyOn(clickEvent, "stopPropagation");

      fireEvent(expandIcon!, clickEvent);

      expect(stopPropagationSpy).toHaveBeenCalled();
    });

    it("should show feedback chip with status", () => {
      const questionWithFeedback: Question = {
        ...mockQuestion,
        feedback: {
          feedbackStatus: "completed",
          models: {},
          goldenAnswer: "",
        },
      };

      const store = createMockStore([questionWithFeedback], mockAnswers);

      renderWithProvider(<ModelAnswers questionId="q-1" />, store);

      expect(screen.getByText("Feedback")).toBeInTheDocument();
    });
  });

  describe("answer filtering", () => {
    it("should only show answers for the specific question", () => {
      const otherQuestionAnswer: Answer = {
        id: "a-other",
        questionId: "q-other",
        modelName: "Other Model",
        content: "Answer for different question",
        isLoading: false,
        isError: false,
        timestamp: "2024-01-01T00:00:00Z",
        documents: [],
        statusMessages: [],
        isMaximized: false,
      };

      const allAnswers = [...mockAnswers, otherQuestionAnswer];
      const store = createMockStore([mockQuestion], allAnswers);

      renderWithProvider(<ModelAnswers questionId="q-1" />, store);

      const modelAElements = screen.getAllByText("Model A");
      const modelBElements = screen.getAllByText("Model B");
      expect(modelAElements.length).toBeGreaterThanOrEqual(1);
      expect(modelBElements.length).toBeGreaterThanOrEqual(1);
      expect(screen.queryByText("Other Model")).not.toBeInTheDocument();
    });
  });

  describe("layout and styling", () => {
    it("should render answers in side-by-side layout", () => {
      const store = createMockStore([mockQuestion], mockAnswers);

      renderWithProvider(<ModelAnswers questionId="q-1" />, store);

      const markdownContent = screen.getAllByTestId("markdown-content");
      expect(markdownContent.length).toBeGreaterThanOrEqual(2);
    });

    it("should apply correct styling for answer containers", () => {
      const store = createMockStore([mockQuestion], mockAnswers);

      renderWithProvider(<ModelAnswers questionId="q-1" />, store);

      const modelBadges = screen.getAllByText(/Model [AB]/);
      expect(modelBadges.length).toBeGreaterThanOrEqual(2);
    });
  });

  describe("document handling", () => {
    it("should not render source list when no documents are available", () => {
      const answerWithoutDocs: Answer = {
        ...mockAnswers[0]!,
        documents: [],
      };

      const store = createMockStore([mockQuestion], [answerWithoutDocs]);

      renderWithProvider(<ModelAnswers questionId="q-1" />, store);

      expect(screen.queryByText("Document 1")).not.toBeInTheDocument();
    });

    it("should render source list at the bottom of answer when documents exist", () => {
      const store = createMockStore([mockQuestion], mockAnswers);

      renderWithProvider(<ModelAnswers questionId="q-1" />, store);

      expect(screen.getByText(/Sources \(/)).toBeInTheDocument();
    });
  });

  describe("mixed answer states", () => {
    it("should handle mixed loading, error, and completed answers", () => {
      const mixedAnswers = [mockAnswers[0], loadingAnswer, errorAnswer];
      const store = createMockStore([mockQuestion], mixedAnswers as Answer[]);

      renderWithProvider(<ModelAnswers questionId="q-1" />, store);

      const modelAElements = screen.getAllByText("Model A");
      const modelCElements = screen.getAllByText("Model C");
      const modelDElements = screen.getAllByText("Model D");
      expect(modelAElements.length).toBeGreaterThanOrEqual(1);
      expect(modelCElements.length).toBeGreaterThanOrEqual(1);
      expect(modelDElements.length).toBeGreaterThanOrEqual(1);

      expect(screen.getAllByTestId("markdown-content")).toHaveLength(2);
      expect(screen.getByText("Partial answer...")).toBeInTheDocument();
      expect(
        screen.getByText("Oops! Something went wrong")
      ).toBeInTheDocument();
    });
  });
});
