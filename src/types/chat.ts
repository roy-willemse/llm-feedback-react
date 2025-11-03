export type FeedbackStatus = "open" | "sending" | "completed";

export interface QuestionModelFeedback {
  modelRating: number | null;
  accuracy: number | null;
  hallucination: number | null;
  completeness: number | null;
  additionalFeedback: string;
  rank: number | null;
  documentsHelpful: number | null;
}

export interface ConversationModelFeedback {
  coherentResponse: number | null;
  feedbackResponse: number | null;
}

export interface QuestionFeedback {
  models: {
    [key: string]: QuestionModelFeedback;
  };
  goldenAnswer: string;
  feedbackStatus: FeedbackStatus;
}

export interface ConversationFeedback {
  closed: boolean | null;
  models: {
    [key: string]: ConversationModelFeedback;
  };
}

export interface Answer {
  id: string;
  questionId: string;
  modelName: string;
  content: string;
  isLoading: boolean;
  isError: boolean;
  isMaximized: boolean;
  timestamp: string;
  documents: RetrievedDocument[];
  statusMessages: string[];
  currentStatus?: string;
}

export interface RetrievedDocument {
  id: string;
  name: string;
  createdAt: string;
  size: string;
  content: string;
  url: string;
}

export interface Question {
  id: string;
  conversationId: string;
  content: string;
  timestamp: string;
  feedback: QuestionFeedback | null;
}

export interface ChatConversation {
  id: string;
  title: string;
  date: string;
  isFetched: boolean;
  isError: boolean;
  questions: Question[];
  answers: Answer[];
}

export interface Model {
  id: string;
  name: string;
}

export interface ChatState {
  conversation: {
    all: ChatConversation[];
    active: ChatConversation | null;
    loading: boolean;
    hasFetched: boolean;
  };
  model: {
    all: Model[];
    loading: boolean;
    hasFetched: boolean;
  };
}
