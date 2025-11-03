import { useCallback } from "react";

import {
  fetchChatConversations,
  fetchConversationDetails,
  updateConversationTitle,
  addQuestion,
  addAnswers,
  updateQuestionFeedback,
  submitQuestionFeedback,
  setActiveConversation,
  clearChatData,
  streamAnswer,
  fetchModels,
  submitConversationFeedback,
  createConversation as createConversationThunk,
  createQuestion as createQuestionThunk,
  updateConversation as updateConversationThunk,
  deleteConversation as deleteConversationThunk,
} from "../store/chatSlice";
import { useAppDispatch, useAppSelector } from "../store/hooks";
import type {
  ChatConversation,
  Question,
  Answer,
  QuestionFeedback,
  ConversationFeedback,
} from "../types/chat";
import { generateUUID } from "../utils/uuid";

export const useChat = () => {
  const dispatch = useAppDispatch();
  const { conversation, model } = useAppSelector((state) => state.chat);

  const loadConversations = useCallback(async () => {
    await dispatch(fetchChatConversations());
  }, [dispatch]);

  const loadModels = useCallback(async () => {
    await dispatch(fetchModels());
  }, [dispatch]);

  const loadConversationDetails = useCallback(
    async (conversationId: string) => {
      await dispatch(fetchConversationDetails({ conversationId }));
    },
    [dispatch]
  );

  const isConversationFetched = useCallback(
    (conversationId: string) => {
      const conversationItem = conversation.all.find(
        (c) => c.id === conversationId
      );
      return conversationItem?.isFetched ?? false;
    },
    [conversation.all]
  );

  const getConversation = useCallback(
    (conversationId: string) => {
      return conversation.all.find((c) => c.id === conversationId) ?? null;
    },
    [conversation.all]
  );

  const createConversation = useCallback(async () => {
    return await dispatch(createConversationThunk());
  }, [dispatch]);

  const createQuestion = useCallback(
    async (conversationId: string, question: string) => {
      return await dispatch(createQuestionThunk({ conversationId, question }));
    },
    [dispatch]
  );

  const updateConversation = useCallback(
    async (conversationId: string, title: string) => {
      dispatch(updateConversationTitle({ id: conversationId, title }));
      await dispatch(updateConversationThunk({ conversationId, title }));
    },
    [dispatch]
  );

  const deleteConversation = useCallback(
    async (conversationId: string) => {
      await dispatch(deleteConversationThunk({ conversationId }));
    },
    [dispatch]
  );
  const addQuestionToStore = useCallback(
    (conversationId: string, question: Question) => {
      dispatch(addQuestion({ conversationId, question }));
    },
    [dispatch]
  );

  const createAnswers = useCallback(
    (conversationId: string, questionId: string, answers: Answer[]) => {
      const answersWithQuestionId = answers.map((answer) => ({
        ...answer,
        questionId,
      }));
      dispatch(addAnswers({ conversationId, answers: answersWithQuestionId }));
    },
    [dispatch]
  );

  const updateFeedback = useCallback(
    (
      conversationId: string,
      questionId: string,
      feedback: QuestionFeedback
    ) => {
      dispatch(
        updateQuestionFeedback({
          conversationId,
          questionId,
          feedback,
        })
      );
    },
    [dispatch]
  );

  const submitFeedback = useCallback(
    (questionId: string, feedback: QuestionFeedback) => {
      const activeConversation = conversation.active;
      if (activeConversation) {
        dispatch(
          updateQuestionFeedback({
            conversationId: activeConversation.id,
            questionId,
            feedback,
          })
        );
      }

      dispatch(
        submitQuestionFeedback({
          questionId,
          feedback,
        })
      );
    },
    [dispatch, conversation.active]
  );

  const submitConversationFeedbackHelper = useCallback(
    (feedback: ConversationFeedback) => {
      const activeConversation = conversation.active;
      if (activeConversation) {
        dispatch(
          submitConversationFeedback({
            conversationId: activeConversation.id,
            feedback,
          })
        );
      }
    },
    [dispatch, conversation.active]
  );

  const setActiveConversationHandler = useCallback(
    (conversation: ChatConversation | null) => {
      dispatch(setActiveConversation(conversation));
    },
    [dispatch]
  );

  const clearAll = useCallback(() => {
    dispatch(clearChatData());
  }, [dispatch]);

  const askMultiple = useCallback(
    (
      conversationId: string,
      questionContent: string,
      questionId: string,
      questionCreatedAt: string
    ): void => {
      addQuestionToStore(conversationId, {
        content: questionContent,
        id: questionId,
        conversationId,
        timestamp: questionCreatedAt,
        feedback: null,
      });

      const answers: Answer[] = [];

      model.all.forEach((model) => {
        const answer: Answer = {
          id: generateUUID(),
          questionId,
          modelName: model.id,
          content: "",
          isLoading: true,
          isError: false,
          timestamp: new Date().toISOString(),
          documents: [],
          statusMessages: [],
          isMaximized: false,
        };

        answers.push(answer);
      });
      dispatch(
        addAnswers({
          conversationId,
          answers,
        })
      );

      model.all.forEach((model) => {
        const answer = answers.find((a) => a.modelName === model.id);
        if (answer) {
          dispatch(
            streamAnswer({
              conversationId,
              questionId,
              answerId: answer.id,
              questionContent,
              model,
            })
          );
        }
      });
    },
    [dispatch, model.all, addQuestionToStore]
  );

  return {
    // State
    conversation,
    model,

    // Actions
    loadConversations,
    loadModels,
    loadConversationDetails,
    createConversation,
    createQuestion,
    updateConversation,
    deleteConversation,
    addQuestionToStore,
    createAnswers,
    updateFeedback,
    submitFeedback,
    submitConversationFeedbackHelper,
    setActiveConversation: setActiveConversationHandler,
    clearAll,
    askMultiple,

    // Utilities
    isConversationFetched,
    getConversation,
  };
};
