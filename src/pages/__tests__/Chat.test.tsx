import { configureStore } from "@reduxjs/toolkit";
import { render, screen } from "@testing-library/react";
import { Provider } from "react-redux";
import { BrowserRouter } from "react-router-dom";

import chatReducer from "../../store/chatSlice";
import Chat from "../Chat";

const mockUseChat = {
  conversation: {
    loading: false,
    hasFetched: true,
  },
  loadConversationDetails: jest.fn(),
  isConversationFetched: jest.fn(() => false),
  getConversation: jest.fn(),
  setActiveConversation: jest.fn(),
};

jest.mock("../../hooks/useChat", () => ({
  useChat: () => mockUseChat,
}));

jest.mock("../../components/Sidebar", () => {
  return function MockSidebar() {
    return <div data-testid="sidebar">Sidebar</div>;
  };
});

jest.mock("../../components/ChatContainer", () => {
  return function MockChatContainer() {
    return <div data-testid="chat-container">Chat Container</div>;
  };
});

jest.mock("../../components/CenteredMessage", () => {
  return function MockCenteredMessage({
    children,
  }: {
    children: React.ReactNode;
  }) {
    return <div data-testid="centered-message">{children}</div>;
  };
});

const createMockStore = (initialState?: any) => {
  return configureStore({
    reducer: {
      chat: chatReducer,
    },
    preloadedState: {
      chat: {
        conversations: [],
        activeConversation: null,
        loading: false,
        hasFetched: false,
        error: null,
        ...initialState,
      },
    },
  });
};

const renderWithProviders = (
  component: React.ReactElement,
  initialState?: any
) => {
  const store = createMockStore(initialState);
  return render(
    <Provider store={store}>
      <BrowserRouter>{component}</BrowserRouter>
    </Provider>
  );
};

describe("Chat", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("renders sidebar and chat container by default", () => {
    renderWithProviders(<Chat />);

    expect(screen.getByTestId("sidebar")).toBeInTheDocument();
    expect(screen.getByTestId("chat-container")).toBeInTheDocument();
  });

  it("renders sidebar component", () => {
    renderWithProviders(<Chat />);

    expect(screen.getByTestId("sidebar")).toBeInTheDocument();
  });

  it("has correct layout structure", () => {
    renderWithProviders(<Chat />);

    const sidebar = screen.getByTestId("sidebar");
    const chatContainer = screen.getByTestId("chat-container");

    expect(sidebar).toBeInTheDocument();
    expect(chatContainer).toBeInTheDocument();
  });
});
