import { useCallback } from "react";

import {
  fetchDocuments,
  toggleDocumentSelection,
  setDocumentSelection,
  selectAllDocuments,
  deselectAllDocuments,
  addDocument,
  removeDocument,
  clearDocumentData,
} from "../store/documentSlice";
import { useAppDispatch, useAppSelector } from "../store/hooks";
import type { Document } from "../types/documents";

export const useDocuments = () => {
  const dispatch = useAppDispatch();
  const { documents, loading, hasFetchedDocuments } = useAppSelector(
    (state) => state.documents
  );

  // Fetch all documents
  const loadDocuments = useCallback(async () => {
    await dispatch(fetchDocuments());
  }, [dispatch]);

  // Toggle document selection
  const toggleSelection = useCallback(
    (documentId: string) => {
      dispatch(toggleDocumentSelection({ id: documentId }));
    },
    [dispatch]
  );

  // Set document selection
  const setSelection = useCallback(
    (documentId: string, isSelected: boolean) => {
      dispatch(setDocumentSelection({ id: documentId, isSelected }));
    },
    [dispatch]
  );

  // Select all documents
  const selectAll = useCallback(() => {
    dispatch(selectAllDocuments());
  }, [dispatch]);

  // Deselect all documents
  const deselectAll = useCallback(() => {
    dispatch(deselectAllDocuments());
  }, [dispatch]);

  // Add a new document
  const createDocument = useCallback(
    (document: Document) => {
      dispatch(addDocument(document));
    },
    [dispatch]
  );

  // Remove a document
  const deleteDocument = useCallback(
    (documentId: string) => {
      dispatch(removeDocument({ id: documentId }));
    },
    [dispatch]
  );

  // Clear all document data
  const clearAll = useCallback(() => {
    dispatch(clearDocumentData());
  }, [dispatch]);

  // Get selected documents
  const getSelectedDocuments = useCallback(() => {
    return documents.filter((doc: Document) => doc.isSelected);
  }, [documents]);

  // Get a specific document
  const getDocument = useCallback(
    (documentId: string) => {
      return documents.find((doc: Document) => doc.id === documentId);
    },
    [documents]
  );

  // Check if a document is selected
  const isDocumentSelected = useCallback(
    (documentId: string) => {
      const document = documents.find((doc: Document) => doc.id === documentId);
      return document?.isSelected ?? false;
    },
    [documents]
  );

  // Get count of selected documents
  const getSelectedCount = useCallback(() => {
    return documents.filter((doc: Document) => doc.isSelected).length;
  }, [documents]);

  return {
    // State
    documents,
    loading,
    hasFetchedDocuments,

    // Actions
    loadDocuments,
    toggleSelection,
    setSelection,
    selectAll,
    deselectAll,
    createDocument,
    deleteDocument,
    clearAll,

    // Utilities
    getSelectedDocuments,
    getDocument,
    isDocumentSelected,
    getSelectedCount,
  };
};
