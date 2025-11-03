// Helper function to build API URLs
export const buildApiUrl = (endpoint: string): string => {
  // Ensure endpoint starts with /
  const normalizedEndpoint = endpoint.startsWith("/")
    ? endpoint
    : `/${endpoint}`;
  return `${normalizedEndpoint}`;
};

// Export common API endpoints
export const API_ENDPOINTS = {
  // Auth endpoints
  AUTH_LOGIN: "/auth",
  AUTH_REFRESH: "/auth/refresh",

  // Chat endpoints
  CHAT_MODELS: "/v1/models",
  MODEL_CHAT_COMPLETIONS: (modelName: string) =>
    `/v1/models/${modelName}/chat/completions`,

  // Conversation management
  CONVERSATIONS: "/api/conversations",
  CONVERSATION_DETAILS: (id: string) => `/api/conversations/${id}`,
  CREATE_CONVERSATION: "/api/conversations",
  UPDATE_CONVERSATION: (id: string) => `/api/conversations/${id}`,
  ADD_QUESTION: (conversationId: string) =>
    `/api/conversations/${conversationId}/questions`,
  UPDATE_FEEDBACK: (conversationId: string, questionId: string) =>
    `/api/conversations/${conversationId}/questions/${questionId}/feedback`,
  SUBMIT_QUESTION_FEEDBACK: (questionId: string) =>
    `/api/questions/${questionId}/feedback`,
  SUBMIT_CONVERSATION_FEEDBACK: (conversationId: string) =>
    `/api/conversations/${conversationId}/feedback`,

  // Document management
  DOCUMENTS: "/api/documents",
  DOCUMENT_SELECTION: (id: string) => `/api/documents/${id}/selection`,
  SELECT_ALL_DOCUMENTS: "/api/documents/select-all",
  DESELECT_ALL_DOCUMENTS: "/api/documents/deselect-all",
} as const;

export const getApiUrl = (endpoint: string): string => {
  return buildApiUrl(endpoint);
};
