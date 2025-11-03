import { configureStore } from "@reduxjs/toolkit";
import { persistStore, persistReducer } from "redux-persist";
import storage from "redux-persist/lib/storage";

import { setStoreRef } from "../utils/apiClient";

import chatReducer from "./chatSlice";
import documentReducer from "./documentSlice";
import notificationReducer from "./notificationSlice";
import themeReducer from "./themeSlice";
import userReducer from "./userSlice";

const themePersistConfig = {
  key: "theme",
  storage,
};

const persistedThemeReducer = persistReducer(themePersistConfig, themeReducer);

export const store = configureStore({
  reducer: {
    user: userReducer,
    chat: chatReducer,
    documents: documentReducer,
    notifications: notificationReducer,
    theme: persistedThemeReducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        ignoredActions: ["persist/PERSIST", "persist/REHYDRATE"],
      },
    }),
});

setStoreRef(store);
export const persistor = persistStore(store);

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
