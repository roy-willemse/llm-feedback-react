import { fetchEventSource } from "@microsoft/fetch-event-source";
import {
  createSlice,
  createAsyncThunk,
  type PayloadAction,
} from "@reduxjs/toolkit";
import axios from "axios";

import { getApiUrl, API_ENDPOINTS } from "../config/api";
import type {
  ChatConversation,
  Question,
  Answer,
  ChatState,
  QuestionFeedback,
  Model,
  ConversationFeedback,
} from "../types/chat";
import apiClient from "../utils/apiClient";

import {
  logErrorHelper,
  logFetchError,
  showNotificationHelper,
} from "./notificationSlice";

const initialState: ChatState = {
  conversation: {
    all: [],
    active: null,
    loading: false,
    hasFetched: false,
  },
  model: {
    all: [],
    loading: false,
    hasFetched: false,
  },
};

const defaultFeedback: QuestionFeedback = {
  feedbackStatus: "open",
  models: {},
  goldenAnswer: "",
};

const streamUpdateThrottle: Record<string, number> = {};

const getThrottleKey = (conversationId: string, answerId: string) =>
  `${conversationId}-${answerId}`;

export const fetchModels = createAsyncThunk(
  "chat/fetchModels",
  async (_, { dispatch }): Promise<Model[]> => {
    try {
      const response = await apiClient().get<{ data: { id: string }[] }>(
        getApiUrl(API_ENDPOINTS.CHAT_MODELS)
      );
      return response.data.data.map((model, index) => ({
        id: model.id,
        name: `Model ${index + 1}`,
      }));
    } catch (error) {
      if (axios.isAxiosError(error)) {
        logFetchError({
          dispatch,
          context: "fetchModels",
          title: "Failed to load models",
          error,
        });
      }
      return [];
    }
  }
);

export const fetchChatConversations = createAsyncThunk(
  "chat/fetchConversations",
  async (_, { dispatch }): Promise<ChatConversation[]> => {
    try {
      const response = await apiClient().get<ChatConversation[]>(
        getApiUrl(API_ENDPOINTS.CONVERSATIONS)
      );
      return response.data;
    } catch (error) {
      if (axios.isAxiosError(error)) {
        logFetchError({
          dispatch,
          context: "fetchChatConversations",
          title: "Failed to load conversations",
          error,
        });
      }
      return [];
    }
  }
);

export const createConversation = createAsyncThunk(
  "chat/createConversation",
  async (_, { dispatch }): Promise<ChatConversation> => {
    try {
      const response = await apiClient().post<{ id: string; title: string }>(
        getApiUrl(API_ENDPOINTS.CREATE_CONVERSATION),
        {
          title: "New Conversation",
        }
      );

      return {
        id: response.data.id,
        title: response.data.title,
        date: new Date().toISOString(),
        isFetched: true,
        isError: false,
        questions: [],
        answers: [],
      };
    } catch (error) {
      if (axios.isAxiosError(error)) {
        logFetchError({
          dispatch,
          context: "createConversation",
          title: "Failed to create new conversation",
          error,
        });
      }
      throw error;
    }
  }
);

export const createQuestion = createAsyncThunk(
  "chat/createQuestion",
  async (
    {
      conversationId,
      question,
    }: {
      conversationId: string;
      question: string;
    },
    { dispatch }
  ): Promise<Question> => {
    try {
      const response = await apiClient().post<{ id: string; question: string }>(
        getApiUrl(API_ENDPOINTS.ADD_QUESTION(conversationId)),
        {
          question,
        }
      );

      return {
        id: response.data.id,
        conversationId,
        content: response.data.question,
        timestamp: new Date().toISOString(),
        feedback: null,
      };
    } catch (error) {
      if (axios.isAxiosError(error)) {
        logFetchError({
          dispatch,
          context: "createQuestion",
          title: "Failed to create question",
          error,
        });
      }
      throw error;
    }
  }
);

export const fetchConversationDetails = createAsyncThunk(
  "chat/fetchConversationDetails",
  async (
    {
      conversationId,
    }: {
      conversationId: string;
    },
    { dispatch }
  ): Promise<{
    conversationId: string;
    questions: Question[];
    answers: Answer[];
  } | null> => {
    try {
      const response = await apiClient().get<{
        questions: Question[];
        answers: Answer[];
      }>(getApiUrl(API_ENDPOINTS.CONVERSATION_DETAILS(conversationId)));

      const { data } = response;

      return {
        conversationId,
        questions: data.questions,
        answers: data.answers.map((answer: Answer) => ({
          ...answer,
          isLoading: false,
          isError: false,
          isMaximized: false,
        })),
      };
    } catch (error) {
      if (axios.isAxiosError(error)) {
        logFetchError({
          dispatch,
          context: "fetchConversationDetails",
          error,
          title: "Failed to fetch conversation details",
        });
      }
      throw error;
    }
  }
);

export const submitQuestionFeedback = createAsyncThunk(
  "chat/submitQuestionFeedback",
  async (
    {
      questionId,
      feedback,
    }: {
      questionId: string;
      feedback: QuestionFeedback;
    },
    { dispatch }
  ) => {
    try {
      await apiClient().put(
        getApiUrl(API_ENDPOINTS.SUBMIT_QUESTION_FEEDBACK(questionId)),
        feedback
      );
      showNotificationHelper({
        dispatch,
        message: "Successfully saved feedback for your question!",
        type: "success",
      });
      return { questionId, success: true };
    } catch (error) {
      if (axios.isAxiosError(error)) {
        logFetchError({
          dispatch,
          context: "submitQuestionFeedback",
          title: "Failed to submit feedback",
          error,
        });
      }
      throw error;
    }
  }
);

export const submitConversationFeedback = createAsyncThunk(
  "chat/submitConversationFeedback",
  async (
    {
      conversationId,
      feedback,
    }: {
      conversationId: string;
      feedback: ConversationFeedback;
    },
    { dispatch }
  ) => {
    try {
      await apiClient().post(
        getApiUrl(API_ENDPOINTS.SUBMIT_CONVERSATION_FEEDBACK(conversationId)),
        { ...feedback, closed: feedback.closed === true ? 1 : 0 }
      );
      showNotificationHelper({
        dispatch,
        message: "Successfully saved feedback for your conversation!",
        type: "success",
      });
      return { conversationId, success: true };
    } catch (error) {
      if (axios.isAxiosError(error)) {
        logFetchError({
          dispatch,
          context: "submitConversationFeedback",
          title: "Failed to submit conversation feedback",
          error,
        });
      }
      throw error;
    }
  }
);

export const updateConversation = createAsyncThunk(
  "chat/updateConversation",
  async (
    {
      conversationId,
      title,
    }: {
      conversationId: string;
      title: string;
    },
    { dispatch }
  ) => {
    try {
      await apiClient().put(
        getApiUrl(API_ENDPOINTS.UPDATE_CONVERSATION(conversationId)),
        { title }
      );
      return { conversationId, title, success: true };
    } catch (error) {
      if (axios.isAxiosError(error)) {
        logFetchError({
          dispatch,
          context: "updateConversation",
          title: "Failed to update conversation",
          error,
        });
      }
      throw error;
    }
  }
);

export const deleteConversation = createAsyncThunk(
  "chat/deleteConversation",
  async ({ conversationId }: { conversationId: string }, { dispatch }) => {
    try {
      await apiClient().delete(
        getApiUrl(API_ENDPOINTS.CONVERSATION_DETAILS(conversationId))
      );
      dispatch(removeConversation(conversationId));
      return { conversationId };
    } catch (error) {
      if (axios.isAxiosError(error)) {
        logFetchError({
          dispatch,
          context: "deleteConversation",
          title: "Failed to delete conversation",
          error,
        });
      }
      throw error;
    }
  }
);

export const streamAnswer = createAsyncThunk(
  "chat/streamAnswer",
  (
    {
      conversationId,
      answerId,
      questionId,
      questionContent,
      model,
    }: {
      conversationId: string;
      answerId: string;
      questionId: string;
      questionContent: string;
      model: Model;
    },
    { dispatch, getState }
  ) => {
    let accumulatedContent = "";
    const state = getState() as {
      user: { data: { accessToken: string } | null };
    };
    const accessToken = state.user.data?.accessToken;

    fetchEventSource(
      getApiUrl(API_ENDPOINTS.MODEL_CHAT_COMPLETIONS(model.id)),
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${accessToken}`,
          "Cache-Control": "no-cache",
          Connection: "keep-alive",
        },
        credentials: "include",
        body: JSON.stringify({
          model: model.id,
          conversationId,
          messages: [
            {
              role: "user",
              questionId,
              content: questionContent,
            },
          ],
          maxTokens: 10000,
          stream: true,
        }),
        openWhenHidden: true,
        async onopen(response) {
          if (
            response.ok &&
            response.headers.get("content-type")?.includes("text/event-stream")
          ) {
            return Promise.resolve();
          }

          throw new Error(
            `Failed to open stream: ${response.status} ${response.statusText}`
          );
        },
        onmessage(event) {
          if (event.data === "[DONE]") {
            dispatch(
              updateAnswerContent({
                conversationId,
                answerId,
                content: accumulatedContent,
              })
            );

            delete streamUpdateThrottle[
              getThrottleKey(conversationId, answerId)
            ];

            dispatch(
              setAnswerLoading({
                conversationId,
                answerId,
                isLoading: false,
              })
            );
            return;
          }

          try {
            const parsed = JSON.parse(event.data) as {
              status?: string;
              message?: string;
              model?: string;
              choices?: {
                delta?: {
                  content: string;
                };
              }[];
            };

            if (parsed.status && parsed.message) {
              dispatch(
                addAnswerStatusMessage({
                  conversationId,
                  answerId,
                  status: parsed.status,
                  statusMessage: parsed.message,
                })
              );
            } else if (parsed.choices?.[0]?.delta?.content) {
              const newContent = parsed.choices[0].delta.content;
              accumulatedContent += newContent;

              const throttleKey = getThrottleKey(conversationId, answerId);
              const now = Date.now();
              const lastUpdate = streamUpdateThrottle[throttleKey] ?? 0;

              if (now - lastUpdate >= 200) {
                streamUpdateThrottle[throttleKey] = now;
                dispatch(
                  updateAnswerContent({
                    conversationId,
                    answerId,
                    content: accumulatedContent,
                  })
                );
              }
            }
          } catch (error) {
            logErrorHelper({
              dispatch,
              context: "streamAnswer",
              title:
                "The received answer is not a valid JSON object. Please try again.",
              message: "JSON.parse error",
              error: error as Error,
            });
            dispatch(
              setAnswerError({
                conversationId,
                answerId,
                isError: true,
              })
            );
            throw error;
          }
        },
        onclose() {
          dispatch(
            setAnswerLoading({
              conversationId,
              answerId,
              isLoading: false,
            })
          );
        },
        onerror(err) {
          dispatch(
            setAnswerLoading({
              conversationId,
              answerId,
              isLoading: false,
            })
          );
          dispatch(
            setAnswerError({
              conversationId,
              answerId,
              isError: true,
            })
          );
          logErrorHelper({
            dispatch,
            context: "streamAnswer",
            title: "Failed to generate an answer. Please try again.",
            error: err as Error,
          });
          throw err;
        },
      }
    );

    return {
      conversationId,
      answerId,
    };
  }
);

const chatSlice = createSlice({
  name: "chat",
  initialState,
  reducers: {
    addConversation: (state, action: PayloadAction<ChatConversation>) => {
      state.conversation.all.unshift(action.payload);
    },

    updateConversationTitle: (
      state,
      action: PayloadAction<{ id: string; title: string }>
    ) => {
      const conversation = state.conversation.all.find(
        (c) => c.id === action.payload.id
      );
      if (conversation) {
        conversation.title = action.payload.title;
      }
    },

    addQuestion: (
      state,
      action: PayloadAction<{ conversationId: string; question: Question }>
    ) => {
      const conversation = state.conversation.all.find(
        (c) => c.id === action.payload.conversationId
      );
      if (conversation) {
        conversation.questions.push(action.payload.question);
      }
    },

    addAnswer: (
      state,
      action: PayloadAction<{
        conversationId: string;
        answer: Answer;
      }>
    ) => {
      const conversation = state.conversation.all.find(
        (c) => c.id === action.payload.conversationId
      );
      if (conversation) {
        conversation.answers.push(action.payload.answer);
      }
    },

    addAnswers: (
      state,
      action: PayloadAction<{
        conversationId: string;
        answers: Answer[];
      }>
    ) => {
      const conversation = state.conversation.all.find(
        (c) => c.id === action.payload.conversationId
      );
      if (conversation) {
        conversation.answers.push(...action.payload.answers);
      }
    },

    updateQuestionFeedback: (
      state,
      action: PayloadAction<{
        conversationId: string;
        questionId: string;
        feedback: QuestionFeedback;
      }>
    ) => {
      const conversation = state.conversation.all.find(
        (c) => c.id === action.payload.conversationId
      );
      if (conversation) {
        const question = conversation.questions.find(
          (q) => q.id === action.payload.questionId
        );
        if (question) {
          question.feedback = action.payload.feedback;
        }
      }
    },

    updateAnswerContent: (
      state,
      action: PayloadAction<{
        conversationId: string;
        answerId: string;
        content: string;
      }>
    ) => {
      const conversation = state.conversation.all.find(
        (c) => c.id === action.payload.conversationId
      );
      if (conversation) {
        const answer = conversation.answers.find(
          (a) => a.id === action.payload.answerId
        );
        if (answer) {
          answer.content = action.payload.content;
        }
      }
    },

    addAnswerStatusMessage: (
      state,
      action: PayloadAction<{
        conversationId: string;
        answerId: string;
        status: string;
        statusMessage: string;
      }>
    ) => {
      const conversation = state.conversation.all.find(
        (c) => c.id === action.payload.conversationId
      );
      if (conversation) {
        const answer = conversation.answers.find(
          (a) => a.id === action.payload.answerId
        );
        if (answer) {
          if (answer.currentStatus !== action.payload.status) {
            answer.statusMessages.push(action.payload.statusMessage);
            answer.currentStatus = action.payload.status;
          } else if (answer.statusMessages.length > 0) {
            answer.statusMessages[answer.statusMessages.length - 1] =
              action.payload.statusMessage;
          }
        }
      }
    },

    setAnswerLoading: (
      state,
      action: PayloadAction<{
        conversationId: string;
        answerId: string;
        isLoading: boolean;
      }>
    ) => {
      const conversation = state.conversation.all.find(
        (c) => c.id === action.payload.conversationId
      );
      if (conversation) {
        const answer = conversation.answers.find(
          (a) => a.id === action.payload.answerId
        );
        if (answer) {
          answer.isLoading = action.payload.isLoading;
        }
      }
    },

    setAnswerError: (
      state,
      action: PayloadAction<{
        conversationId: string;
        answerId: string;
        isError: boolean;
      }>
    ) => {
      const conversation = state.conversation.all.find(
        (c) => c.id === action.payload.conversationId
      );
      if (conversation) {
        const answer = conversation.answers.find(
          (a) => a.id === action.payload.answerId
        );
        if (answer) {
          answer.isError = action.payload.isError;
        }
      }
    },

    toggleAnswerMaximize: (
      state,
      action: PayloadAction<{
        conversationId: string;
        answerId: string;
        questionId: string;
      }>
    ) => {
      const conversation = state.conversation.all.find(
        (c) => c.id === action.payload.conversationId
      );
      if (conversation) {
        const targetAnswer = conversation.answers.find(
          (a) => a.id === action.payload.answerId
        );
        if (targetAnswer) {
          const isMaximizing = !targetAnswer.isMaximized;
          conversation.answers.forEach((answer) => {
            if (answer.questionId === action.payload.questionId) {
              answer.isMaximized =
                answer.id === action.payload.answerId ? isMaximizing : false;
            }
          });
        }
      }
    },

    setActiveConversation: (
      state,
      action: PayloadAction<ChatConversation | null>
    ) => {
      state.conversation.active = action.payload;
    },

    setActiveConversationById: (
      state,
      action: PayloadAction<string | null>
    ) => {
      if (action.payload) {
        const conversation = state.conversation.all.find(
          (c) => c.id === action.payload
        );
        state.conversation.active = conversation ?? null;
      } else {
        state.conversation.active = null;
      }
    },

    removeConversation: (state, action: PayloadAction<string>) => {
      state.conversation.all = state.conversation.all.filter(
        (c) => c.id !== action.payload
      );
      if (state.conversation.active?.id === action.payload) {
        state.conversation.active = null;
      }
    },

    clearChatData: (state) => {
      state.conversation.all = [];
      state.conversation.active = null;
      state.conversation.hasFetched = false;
      state.model.all = [];
      state.model.hasFetched = false;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchModels.pending, (state) => {
        state.model.loading = true;
      })
      .addCase(fetchModels.fulfilled, (state, action) => {
        state.model.loading = false;
        state.model.all = action.payload;
        state.model.hasFetched = true;
      })
      .addCase(fetchModels.rejected, (state) => {
        state.model.loading = false;
        state.model.hasFetched = true;
      })
      .addCase(fetchChatConversations.pending, (state) => {
        state.conversation.loading = true;
      })
      .addCase(fetchChatConversations.fulfilled, (state, action) => {
        state.conversation.loading = false;
        state.conversation.all = action.payload;
        state.conversation.hasFetched = true;
      })
      .addCase(fetchChatConversations.rejected, (state) => {
        state.conversation.loading = false;
        state.conversation.hasFetched = true;
      })
      .addCase(createConversation.fulfilled, (state, action) => {
        state.conversation.all.unshift(action.payload);
      })
      .addCase(fetchConversationDetails.pending, (state) => {
        state.conversation.loading = true;
      })
      .addCase(fetchConversationDetails.fulfilled, (state, action) => {
        state.conversation.loading = false;
        if (action.payload) {
          const conversation = state.conversation.all.find(
            (c) => c.id === action.payload?.conversationId
          );
          if (conversation) {
            conversation.questions = action.payload.questions.map(
              (question) => {
                return {
                  ...question,
                  feedback: question.feedback
                    ? { ...question.feedback, feedbackStatus: "completed" }
                    : defaultFeedback,
                };
              }
            );
            conversation.answers = action.payload.answers;
            conversation.isFetched = true;
          }
        }
      })
      .addCase(fetchConversationDetails.rejected, (state, action) => {
        state.conversation.loading = false;
        const { conversationId } = action.meta.arg;
        if (conversationId) {
          const conversation = state.conversation.all.find(
            (c) => c.id === conversationId
          );
          if (conversation) {
            conversation.isFetched = true;
            conversation.isError = true;
          }
        }
      })
      .addCase(submitQuestionFeedback.pending, (state, action) => {
        const { questionId } = action.meta.arg;
        state.conversation.all.forEach((conversation) => {
          const question = conversation.questions.find(
            (q) => q.id === questionId
          );
          if (question?.feedback) {
            question.feedback.feedbackStatus = "sending";
          }
        });
      })
      .addCase(submitQuestionFeedback.fulfilled, (state, action) => {
        const { questionId } = action.payload;
        state.conversation.all.forEach((conversation) => {
          const question = conversation.questions.find(
            (q) => q.id === questionId
          );
          if (question?.feedback) {
            question.feedback.feedbackStatus = "completed";
          }
        });
      })
      .addCase(submitQuestionFeedback.rejected, (state, action) => {
        const { questionId } = action.meta.arg;
        state.conversation.all.forEach((conversation) => {
          const question = conversation.questions.find(
            (q) => q.id === questionId
          );
          if (question?.feedback) {
            question.feedback.feedbackStatus = "open";
          }
        });
      });
  },
});

export const {
  addConversation,
  updateConversationTitle,
  addQuestion,
  addAnswer,
  addAnswers,
  updateQuestionFeedback,
  setActiveConversation,
  setActiveConversationById,
  removeConversation,
  clearChatData,
  updateAnswerContent,
  addAnswerStatusMessage,
  setAnswerLoading,
  setAnswerError,
  toggleAnswerMaximize,
} = chatSlice.actions;

export default chatSlice.reducer;

export type { ChatConversation, Question, Answer, QuestionFeedback, ChatState };
