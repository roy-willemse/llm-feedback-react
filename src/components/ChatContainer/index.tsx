import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import { Box, Button, Stack, Grid } from "@mui/material";
import React, { useEffect, useRef, useState } from "react";

import { useChat } from "../../hooks/useChat";
import { useAppSelector } from "../../store/hooks";
import type { ConversationFeedback } from "../../types/chat";
import ChatInput from "../ChatInput";
import ConversationFeedbackModal from "../ConversationFeedbackModal";
import ConversationHeader from "../ConversationHeader";
import FeedbackFAB from "../FeedbackFAB";
import ModelAnswers from "../ModelAnswers";
import Question from "../Question";

import { ScrollableBox } from "./styled";

const ChatContainer = () => {
  const chatContentRef = useRef<HTMLDivElement>(null);
  const [feedbackModalOpen, setFeedbackModalOpen] = useState(false);
  const [closeConversationMode, setCloseConversationMode] = useState(false);
  const {
    submitConversationFeedbackHelper,
    updateConversation,
    deleteConversation,
  } = useChat();

  const conversationTitle = useAppSelector(
    (state) => state.chat.conversation.active?.title
  );
  const conversationQuestions = useAppSelector(
    (state) => state.chat.conversation.active?.questions ?? [],
    (prev, next) => {
      if (prev.length !== next.length) return false;
      return prev.every((question, index) => question.id === next[index]?.id);
    }
  );

  const activeConversationId = useAppSelector(
    (state) => state.chat.conversation.active?.id
  );

  const handleOpenFeedbackModal = (closeConversation: boolean) => {
    setCloseConversationMode(closeConversation);
    setFeedbackModalOpen(true);
  };

  const handleCloseFeedbackModal = () => {
    setFeedbackModalOpen(false);
    setCloseConversationMode(false);
  };

  const handleSubmitFeedback = (feedback: ConversationFeedback) => {
    submitConversationFeedbackHelper(feedback);
  };

  const handleSaveTitle = async (newTitle: string) => {
    if (activeConversationId && newTitle !== conversationTitle) {
      await updateConversation(activeConversationId, newTitle);
    }
  };

  const handleDeleteConversation = async (conversationId: string) => {
    await deleteConversation(conversationId);
  };

  useEffect(() => {
    if (chatContentRef.current) {
      chatContentRef.current.scrollTop = chatContentRef.current.scrollHeight;
    }
  }, [activeConversationId]);

  return (
    <Box
      sx={{
        flex: 1,
        display: "flex",
        flexDirection: "column",
        minWidth: 0,
        bgcolor: "background.default",
        overflow: "hidden",
      }}
    >
      {/* Header */}
      <Box
        sx={{
          p: 2,
          borderBottom: 1,
          borderColor: "divider",
          bgcolor: "background.paper",
        }}
      >
        <Grid container spacing={2} alignItems="center">
          <Grid size={10}>
            <ConversationHeader
              title={conversationTitle ?? "New Conversation"}
              onSaveTitle={handleSaveTitle}
              onDeleteConversation={handleDeleteConversation}
              conversationId={activeConversationId}
              variant="h5"
            />
          </Grid>
          <Grid size={2} sx={{ display: "flex", justifyContent: "flex-end" }}>
            <Button
              startIcon={<CheckCircleIcon />}
              variant="contained"
              color="success"
              sx={{
                borderRadius: 2,
                backgroundColor: "success.light",
                "&:hover": {
                  backgroundColor: "success.main",
                },
                whiteSpace: "nowrap",
                minWidth: "fit-content",
              }}
              onClick={() => handleOpenFeedbackModal(true)}
              disableFocusRipple
            >
              Close conversation
            </Button>
          </Grid>
        </Grid>
      </Box>
      {/* Chat Content */}
      <ScrollableBox
        ref={chatContentRef}
        sx={{
          flex: 1,
          p: 4,
        }}
      >
        <Stack spacing={4}>
          {conversationQuestions.map((question) => (
            <Stack key={question.id} spacing={2}>
              <Box sx={{ display: "flex", justifyContent: "flex-end" }}>
                <Box sx={{ width: "350px" }}>
                  <Question questionId={question.id} />
                </Box>
              </Box>

              <Box>
                <ModelAnswers questionId={question.id} />
              </Box>
            </Stack>
          ))}
        </Stack>
      </ScrollableBox>
      <Box
        sx={{
          p: 2,
        }}
      >
        <ChatInput />
      </Box>

      <ConversationFeedbackModal
        open={feedbackModalOpen}
        onClose={handleCloseFeedbackModal}
        closeConversation={closeConversationMode}
        onSubmit={handleSubmitFeedback}
      />

      <FeedbackFAB onClick={() => handleOpenFeedbackModal(false)} />
    </Box>
  );
};

export default React.memo(ChatContainer);
