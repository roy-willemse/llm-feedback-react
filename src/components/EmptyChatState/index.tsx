import ChatBubbleOutlineIcon from "@mui/icons-material/ChatBubbleOutline";
import { Box, Typography, Button, CircularProgress } from "@mui/material";

interface EmptyChatState {
  onNewChat: () => void;
  isLoading?: boolean;
}

const EmptyChatState = ({ onNewChat, isLoading = false }: EmptyChatState) => {
  return (
    <Box
      sx={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        py: 6,
        px: 3,
        mt: 4,
        textAlign: "center",
      }}
    >
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          width: 80,
          height: 80,
          borderRadius: "50%",
          bgcolor: "primary.light",
          mb: 3,
        }}
      >
        <ChatBubbleOutlineIcon
          sx={{
            fontSize: 40,
            color: "primary.contrastText",
          }}
        />
      </Box>

      <Typography
        variant="h6"
        sx={{
          mb: 1,
          color: "text.primary",
          fontWeight: 600,
        }}
      >
        No conversations yet
      </Typography>

      <Typography
        variant="body2"
        sx={{
          mb: 4,
          color: "text.secondary",
          maxWidth: 280,
          lineHeight: 1.5,
        }}
      >
        Start your first conversation to explore the RAG-powered chat experience
      </Typography>

      <Button
        variant="contained"
        size="large"
        onClick={onNewChat}
        disabled={isLoading}
        sx={{
          borderRadius: 2,
          px: 4,
          py: 1.5,
          textTransform: "none",
          fontWeight: 600,
        }}
      >
        {isLoading ? (
          <>
            <CircularProgress size={20} sx={{ mr: 1, color: "inherit" }} />
            Creating...
          </>
        ) : (
          "Start New Chat"
        )}
      </Button>
    </Box>
  );
};

export default EmptyChatState;
