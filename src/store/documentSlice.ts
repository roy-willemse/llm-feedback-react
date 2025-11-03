import {
  createAsyncThunk,
  createSlice,
  type PayloadAction,
} from "@reduxjs/toolkit";
import axios from "axios";

import { getApiUrl, API_ENDPOINTS } from "../config/api";
import type { Document, DocumentState } from "../types/documents";
import apiClient from "../utils/apiClient";

import { logFetchError } from "./notificationSlice";

const initialState: DocumentState = {
  documents: [],
  loading: false,
  hasFetchedDocuments: false,
};

export const fetchDocuments = createAsyncThunk(
  "documents/fetchDocuments",
  async (_, { dispatch }): Promise<Document[]> => {
    try {
      const response = await apiClient().get<Document[]>(
        getApiUrl(API_ENDPOINTS.DOCUMENTS)
      );

      return response.data.map((doc) => ({
        ...doc,
        isSelected: false,
      }));
    } catch (error) {
      if (axios.isAxiosError(error)) {
        logFetchError({
          dispatch,
          context: "fetchDocuments",
          title: "Failed to load documents",
          error,
        });
      }
      throw error;
    }
  }
);

const documentSlice = createSlice({
  name: "documents",
  initialState,
  reducers: {
    // Toggle document selection
    toggleDocumentSelection: (state, action: PayloadAction<{ id: string }>) => {
      const document = state.documents.find(
        (doc) => doc.id === action.payload.id
      );
      if (document) {
        document.isSelected = !document.isSelected;
      }
    },

    // Set document selection
    setDocumentSelection: (
      state,
      action: PayloadAction<{ id: string; isSelected: boolean }>
    ) => {
      const document = state.documents.find(
        (doc) => doc.id === action.payload.id
      );
      if (document) {
        document.isSelected = action.payload.isSelected;
      }
    },

    // Select all documents
    selectAllDocuments: (state) => {
      state.documents.forEach((doc) => {
        doc.isSelected = true;
      });
    },

    // Deselect all documents
    deselectAllDocuments: (state) => {
      state.documents.forEach((doc) => {
        doc.isSelected = false;
      });
    },

    // Add a new document
    addDocument: (state, action: PayloadAction<Document>) => {
      state.documents.push(action.payload);
    },

    // Remove a document
    removeDocument: (state, action: PayloadAction<{ id: string }>) => {
      state.documents = state.documents.filter(
        (doc) => doc.id !== action.payload.id
      );
    },

    // Clear all document data
    clearDocumentData: (state) => {
      state.documents = [];
      state.hasFetchedDocuments = false;
    },
  },
  extraReducers: (builder) => {
    builder
      // Handle fetchDocuments
      .addCase(fetchDocuments.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchDocuments.fulfilled, (state, action) => {
        state.loading = false;
        state.documents = action.payload;
        state.hasFetchedDocuments = true;
      })
      .addCase(fetchDocuments.rejected, (state) => {
        state.loading = false;
        state.hasFetchedDocuments = true;
      });
  },
});

export const {
  toggleDocumentSelection,
  setDocumentSelection,
  selectAllDocuments,
  deselectAllDocuments,
  addDocument,
  removeDocument,
  clearDocumentData,
} = documentSlice.actions;

export default documentSlice.reducer;

// Export types for use in components
export type { Document };
