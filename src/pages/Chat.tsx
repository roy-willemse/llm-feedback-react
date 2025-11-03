import { Box, CircularProgress, Stack, Typography } from "@mui/material";
import { useEffect } from "react";
import { useParams } from "react-router-dom";

import CenteredMessage from "../components/CenteredMessage";
import ChatContainer from "../components/ChatContainer";
import Sidebar from "../components/Sidebar";
import { useChat } from "../hooks/useChat";

const Chat = () => {
  const { chatId } = useParams<{ chatId: string }>();

  const {
    conversation,
    loadConversationDetails,
    isConversationFetched,
    getConversation,
    setActiveConversation,
  } = useChat();

  useEffect(() => {
    if (chatId && conversation.hasFetched && !isConversationFetched(chatId)) {
      loadConversationDetails(chatId);
    } else if (
      chatId &&
      conversation.hasFetched &&
      isConversationFetched(chatId)
    ) {
      const currentConversation = getConversation(chatId);
      setActiveConversation(currentConversation);
    } else if (!chatId) {
      setActiveConversation(null);
    }
  }, [
    conversation.hasFetched,
    chatId,
    isConversationFetched,
    loadConversationDetails,
    getConversation,
    setActiveConversation,
  ]);

  const renderMainContent = () => {
    if (conversation.loading) {
      return (
        <CenteredMessage>
          <Stack direction="column" alignItems="center" gap={2}>
            Loading conversation...
            <CircularProgress size={40} />
          </Stack>
        </CenteredMessage>
      );
    }

    if (chatId && conversation.hasFetched) {
      const currentConversation = getConversation(chatId);
      if (!currentConversation || currentConversation.isError) {
        return (
          <CenteredMessage>
            <Stack direction="column" alignItems="center" gap={3}>
              <Typography
                variant="h5"
                sx={{
                  fontWeight: 500,
                  color: "text.primary",
                  textAlign: "center",
                }}
              >
                Conversation Not Found
              </Typography>
              <Typography
                variant="body1"
                sx={{
                  color: "text.secondary",
                  textAlign: "center",
                  maxWidth: 400,
                  lineHeight: 1.6,
                }}
              >
                The conversation you&apos;re looking for doesn&apos;t exist or
                may have been removed. Select an existing conversation from the
                sidebar or start a new one.
              </Typography>
            </Stack>
          </CenteredMessage>
        );
      }
    }

    return <ChatContainer />;
  };

  return (
    <Box
      sx={{
        display: "flex",
        height: "100vh",
        bgcolor: "background.default",
      }}
    >
      <Sidebar />
      {renderMainContent()}
    </Box>
  );
};

export default Chat;
