import React from "react";
import { render, screen, fireEvent } from "@testing-library/react";
import { BrowserRouter } from "react-router-dom";

import ChatList from "../index";
import type { ChatConversation } from "../../../types/chat";

const mockNavigate = jest.fn();

jest.mock("react-router-dom", () => ({
  useNavigate: () => mockNavigate,
  useParams: () => ({ chatId: "conv-2" }),
  BrowserRouter: ({ children }: { children: React.ReactNode }) => children,
}));

const mockUseChat = {
  conversation: {
    all: [] as ChatConversation[],
    loading: false,
    hasFetched: false,
  },
};

jest.mock("../../../hooks/useChat", () => ({
  useChat: () => mockUseChat,
}));

const mockConversations: ChatConversation[] = [
  {
    id: "conv-1",
    title: "First Conversation",
    date: "2024-01-01T00:00:00Z",
    isFetched: false,
    isError: false,
    questions: [],
    answers: [],
  },
  {
    id: "conv-2",
    title: "Second Chat",
    date: "2024-01-02T00:00:00Z",
    isFetched: false,
    isError: false,
    questions: [],
    answers: [],
  },
  {
    id: "conv-3",
    title: "Another Discussion",
    date: "2024-01-03T00:00:00Z",
    isFetched: false,
    isError: false,
    questions: [],
    answers: [],
  },
];

const renderComponent = () => {
  return render(
    <BrowserRouter>
      <ChatList onNewChat={jest.fn()} />
    </BrowserRouter>
  );
};

describe("ChatList Search Logic", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("should filter conversations by title (case insensitive)", () => {
    mockUseChat.conversation.all = mockConversations;
    mockUseChat.conversation.loading = false;
    mockUseChat.conversation.hasFetched = true;

    renderComponent();

    const searchInput = screen.getByPlaceholderText("Search...");
    fireEvent.change(searchInput, { target: { value: "first" } });

    expect(screen.getByText("First Conversation")).toBeInTheDocument();
    expect(screen.queryByText("Second Chat")).not.toBeInTheDocument();
    expect(screen.queryByText("Another Discussion")).not.toBeInTheDocument();
  });

  it("should show all conversations when search is empty", () => {
    mockUseChat.conversation.all = mockConversations;
    mockUseChat.conversation.loading = false;
    mockUseChat.conversation.hasFetched = true;

    renderComponent();

    const searchInput = screen.getByPlaceholderText("Search...");
    fireEvent.change(searchInput, { target: { value: "" } });

    expect(screen.getByText("First Conversation")).toBeInTheDocument();
    expect(screen.getByText("Second Chat")).toBeInTheDocument();
    expect(screen.getByText("Another Discussion")).toBeInTheDocument();
  });

  it("should show all conversations when search is only whitespace", () => {
    mockUseChat.conversation.all = mockConversations;
    mockUseChat.conversation.loading = false;
    mockUseChat.conversation.hasFetched = true;

    renderComponent();

    const searchInput = screen.getByPlaceholderText("Search...");
    fireEvent.change(searchInput, { target: { value: "   " } });

    expect(screen.getByText("First Conversation")).toBeInTheDocument();
    expect(screen.getByText("Second Chat")).toBeInTheDocument();
    expect(screen.getByText("Another Discussion")).toBeInTheDocument();
  });

  it("should clear search when clear button is clicked", () => {
    mockUseChat.conversation.all = mockConversations;
    mockUseChat.conversation.loading = false;
    mockUseChat.conversation.hasFetched = true;

    renderComponent();

    const searchInput = screen.getByPlaceholderText("Search...");
    fireEvent.change(searchInput, { target: { value: "first" } });
    expect(searchInput).toHaveValue("first");

    const clearButton = screen.getByTestId("ClearIcon").closest("button");
    fireEvent.click(clearButton!);

    expect(searchInput).toHaveValue("");
    expect(screen.getByText("First Conversation")).toBeInTheDocument();
    expect(screen.getByText("Second Chat")).toBeInTheDocument();
    expect(screen.getByText("Another Discussion")).toBeInTheDocument();
  });

  it("should not show clear button when search is empty", () => {
    mockUseChat.conversation.all = mockConversations;
    mockUseChat.conversation.loading = false;
    mockUseChat.conversation.hasFetched = true;

    renderComponent();

    const searchInput = screen.getByPlaceholderText("Search...");
    expect(searchInput).toHaveValue("");
    expect(screen.queryByTestId("ClearIcon")).not.toBeInTheDocument();
  });

  it("should navigate to conversation when clicked", () => {
    mockUseChat.conversation.all = mockConversations;
    mockUseChat.conversation.loading = false;
    mockUseChat.conversation.hasFetched = true;

    renderComponent();

    const conversationItem = screen.getByText("First Conversation");
    fireEvent.click(conversationItem);

    expect(mockNavigate).toHaveBeenCalledWith("/chat/conv-1");
  });
});
