import SendIcon from "@mui/icons-material/Send";
import { CircularProgress, Stack } from "@mui/material";
import { useEffect, useState } from "react";

import { useChat } from "../../hooks/useChat";
import { useAppSelector } from "../../store/hooks";
import type { Question } from "../../types/chat";

import { StyledPaper, StyledInput, SendButton } from "./styled";

const ChatInput = () => {
  const [question, setQuestion] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { askMultiple, updateConversation, createQuestion } = useChat();
  const activeConversationId = useAppSelector(
    (state) => state.chat.conversation.active?.id
  );
  const activeConversationTitle = useAppSelector(
    (state) => state.chat.conversation.active?.title
  );

  useEffect(() => {
    setQuestion("");
  }, [activeConversationId]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (question.trim() && activeConversationId && !isSubmitting) {
      setIsSubmitting(true);

      const result = (await createQuestion(activeConversationId, question)) as {
        type: string;
        payload: Question;
      };
      if (result.type.endsWith("/fulfilled")) {
        askMultiple(
          activeConversationId,
          question,
          result.payload.id,
          result.payload.timestamp
        );
        if (activeConversationTitle === "New Conversation") {
          updateConversation(activeConversationId, question);
        }
        setQuestion("");
      }
      setIsSubmitting(false);
    }
  };

  return (
    <StyledPaper elevation={2}>
      <form
        onSubmit={handleSubmit}
        style={{ display: "flex", flex: 1, alignItems: "center" }}
      >
        <StyledInput
          placeholder="Type your question here..."
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          disabled={isSubmitting}
        />
        <Stack direction="row" alignItems="center" gap={1}>
          <SendButton
            type="submit"
            disabled={isSubmitting}
            sx={{
              "&.Mui-disabled": {
                backgroundColor: "primary.main",
                color: "primary.contrastText",
                opacity: 1,
              },
            }}
          >
            {isSubmitting ? (
              <CircularProgress size={20} sx={{ color: "white" }} />
            ) : (
              <SendIcon sx={{ color: "white" }} />
            )}
          </SendButton>
        </Stack>
      </form>
    </StyledPaper>
  );
};

export default ChatInput;
