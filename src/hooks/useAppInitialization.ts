import { useCallback, useEffect, useState } from "react";

import { useChat } from "./useChat";
import { useDocuments } from "./useDocuments";
import { useUser } from "./useUser";

export const useAppInitialization = () => {
  const { loadUser, hasFetched: userHasFetched, userData } = useUser();
  const { loadConversations, loadModels, conversation, model } = useChat();
  const { loadDocuments, hasFetchedDocuments } = useDocuments();

  const [isInitializing, setIsInitializing] = useState(false);

  const loadUserData = useCallback(async () => {
    if (!userHasFetched) {
      await loadUser();
    }
  }, [userHasFetched, loadUser]);

  const loadAppData = useCallback(async () => {
    if (!userData) return;

    const promises = [];

    if (!conversation.hasFetched) {
      promises.push(loadConversations());
    }

    if (!model.hasFetched) {
      promises.push(loadModels());
    }

    if (!hasFetchedDocuments) {
      promises.push(loadDocuments());
    }

    await Promise.all(promises);
  }, [
    userData,
    conversation.hasFetched,
    model.hasFetched,
    hasFetchedDocuments,
    loadConversations,
    loadModels,
    loadDocuments,
  ]);

  const initializeApp = useCallback(async () => {
    setIsInitializing(true);

    try {
      await loadUserData();
      await loadAppData();
    } finally {
      setIsInitializing(false);
    }
  }, [loadUserData, loadAppData]);

  useEffect(() => {
    const shouldInitialize =
      !userHasFetched ||
      (userData &&
        (!conversation.hasFetched ||
          !model.hasFetched ||
          !hasFetchedDocuments));

    if (shouldInitialize && !isInitializing) {
      initializeApp();
    }
  }, [
    userHasFetched,
    userData,
    conversation.hasFetched,
    model.hasFetched,
    hasFetchedDocuments,
    isInitializing,
    initializeApp,
  ]);

  return {
    isInitializing,
    initializeApp,
  };
};
