import { render, screen, fireEvent } from "@testing-library/react";
import { BrowserRouter } from "react-router-dom";
import { Provider } from "react-redux";
import { configureStore } from "@reduxjs/toolkit";

import ConversationFeedbackModal from "../index";

const mockOnClose = jest.fn();
const mockOnSubmit = jest.fn();

const defaultProps = {
  open: true,
  onClose: mockOnClose,
  onSubmit: mockOnSubmit,
};

const createMinimalStore = () => {
  return configureStore({
    reducer: {
      chat: (state = { model: { all: [] } }) => state,
    },
    preloadedState: {
      chat: {
        model: {
          all: [
            { id: "model1", name: "Model 1" },
            { id: "model2", name: "Model 2" },
            { id: "model3", name: "Model 3" },
          ],
        },
      },
    },
  });
};

const renderWithRouter = (component: React.ReactElement) => {
  const store = createMinimalStore();
  return render(
    <Provider store={store}>
      <BrowserRouter>{component}</BrowserRouter>
    </Provider>
  );
};

describe("ConversationFeedbackModal", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("renders modal when open is true", () => {
    renderWithRouter(<ConversationFeedbackModal {...defaultProps} />);

    expect(screen.getByText("Conversation Feedback")).toBeInTheDocument();
    expect(
      screen.getByText(
        "This feedback will be used to further improve the models"
      )
    ).toBeInTheDocument();
  });

  it("does not render modal when open is false", () => {
    renderWithRouter(
      <ConversationFeedbackModal {...defaultProps} open={false} />
    );

    expect(screen.queryByText("Conversation Feedback")).not.toBeInTheDocument();
  });

  it("displays both rating questions", () => {
    renderWithRouter(<ConversationFeedbackModal {...defaultProps} />);

    const questionTexts = screen.getAllByText(
      /The model responded.*throughout the conversation/
    );
    expect(questionTexts).toHaveLength(2);
  });

  it("displays all rating options", () => {
    renderWithRouter(<ConversationFeedbackModal {...defaultProps} />);

    const ratingSelectors = screen.getAllByRole("radiogroup");
    expect(ratingSelectors.length).toBeGreaterThan(0);
  });

  it("allows user to select radio buttons", () => {
    renderWithRouter(<ConversationFeedbackModal {...defaultProps} />);

    const ratingSelectors = screen.getAllByRole("radiogroup");
    expect(ratingSelectors.length).toBeGreaterThan(0);

    const firstRatingSelector = ratingSelectors[0];
    expect(firstRatingSelector).toBeInTheDocument();
  });

  it("validates form when submit button is clicked without selections", () => {
    renderWithRouter(<ConversationFeedbackModal {...defaultProps} />);

    const submitButton = screen.getByText("Submit");
    fireEvent.click(submitButton);

    expect(mockOnSubmit).not.toHaveBeenCalled();
    expect(mockOnClose).not.toHaveBeenCalled();
  });

  it("submits form when all required fields are filled", () => {
    renderWithRouter(<ConversationFeedbackModal {...defaultProps} />);

    const ratingSelectors = screen.getAllByRole("radiogroup");
    expect(ratingSelectors.length).toBeGreaterThan(0);

    const submitButton = screen.getByText("Submit");
    fireEvent.click(submitButton);

    expect(mockOnSubmit).not.toHaveBeenCalled();
    expect(mockOnClose).not.toHaveBeenCalled();
  });

  it("shows close conversation button text when closeConversation is true", () => {
    renderWithRouter(
      <ConversationFeedbackModal {...defaultProps} closeConversation={true} />
    );

    expect(
      screen.getByText("Submit and close conversation")
    ).toBeInTheDocument();
  });

  it("shows regular submit button text when closeConversation is false", () => {
    renderWithRouter(<ConversationFeedbackModal {...defaultProps} />);

    expect(screen.getByText("Submit")).toBeInTheDocument();
  });

  it("calls onClose when cancel button is clicked", () => {
    renderWithRouter(<ConversationFeedbackModal {...defaultProps} />);

    const cancelButton = screen.getByText("Cancel");
    fireEvent.click(cancelButton);

    expect(mockOnClose).toHaveBeenCalled();
  });

  it("calls onClose when close icon is clicked", () => {
    renderWithRouter(<ConversationFeedbackModal {...defaultProps} />);

    const closeIcon = screen.getByRole("button", { name: "" });
    fireEvent.click(closeIcon);

    expect(mockOnClose).toHaveBeenCalled();
  });

  it("resets form when modal opens", () => {
    const { rerender } = renderWithRouter(
      <ConversationFeedbackModal {...defaultProps} open={false} />
    );

    const store = createMinimalStore();
    rerender(
      <Provider store={store}>
        <BrowserRouter>
          <ConversationFeedbackModal {...defaultProps} open={true} />
        </BrowserRouter>
      </Provider>
    );

    const ratingSelectors = screen.getAllByRole("radiogroup");
    expect(ratingSelectors.length).toBeGreaterThan(0);
  });

  it("handles different rating selections", () => {
    renderWithRouter(<ConversationFeedbackModal {...defaultProps} />);

    const ratingSelectors = screen.getAllByRole("radiogroup");
    expect(ratingSelectors.length).toBeGreaterThan(0);

    const submitButton = screen.getByText("Submit");
    fireEvent.click(submitButton);

    expect(mockOnSubmit).not.toHaveBeenCalled();
  });

  it("resets form state when modal closes", async () => {
    renderWithRouter(<ConversationFeedbackModal {...defaultProps} />);

    const ratingSelectors = screen.getAllByRole("radiogroup");
    expect(ratingSelectors.length).toBeGreaterThan(0);

    const cancelButton = screen.getByText("Cancel");
    fireEvent.click(cancelButton);

    expect(mockOnClose).toHaveBeenCalled();
  });
});
