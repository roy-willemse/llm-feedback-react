import { useCallback, useEffect, useRef } from "react";

import { clearChatData } from "../store/chatSlice";
import { clearDocumentData } from "../store/documentSlice";
import { useAppDispatch, useAppSelector } from "../store/hooks";
import {
  fetchUserData,
  loginUser,
  setUserData,
  logoutUser,
  setIntendedDestination,
  clearIntendedDestination,
  clearError,
} from "../store/userSlice";

export const useUser = () => {
  const dispatch = useAppDispatch();
  const {
    data: userData,
    loading,
    hasFetched,
    intendedDestination,
    error,
  } = useAppSelector((state) => state.user);

  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  const loadUser = useCallback(async () => {
    await dispatch(fetchUserData());
  }, [dispatch]);

  useEffect(() => {
    const startInterval = () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }

      intervalRef.current = setInterval(() => {
        dispatch(fetchUserData());
      }, 600000);
    };

    startInterval();

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    };
  }, [dispatch]);

  const login = useCallback(
    async (username: string, password: string) => {
      await dispatch(loginUser({ username, password }));
    },
    [dispatch]
  );

  const logout = useCallback(() => {
    dispatch(clearChatData());
    dispatch(clearDocumentData());
    dispatch(logoutUser());
  }, [dispatch]);

  const setUser = useCallback(
    (userData: { initials: string; email: string; accessToken: string }) => {
      dispatch(setUserData(userData));
    },
    [dispatch]
  );

  const setDestination = useCallback(
    (destination: string) => {
      dispatch(setIntendedDestination(destination));
    },
    [dispatch]
  );

  const clearDestination = useCallback(() => {
    dispatch(clearIntendedDestination());
  }, [dispatch]);

  const clearUserError = useCallback(() => {
    dispatch(clearError());
  }, [dispatch]);

  return {
    // State
    userData,
    loading,
    hasFetched,
    intendedDestination,
    error,

    // Actions
    loadUser,
    login,
    logout,
    setUser,
    setDestination,
    clearDestination,
    clearUserError,
  };
};
