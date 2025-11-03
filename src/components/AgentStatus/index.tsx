import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import { Box, Typography, keyframes } from "@mui/material";
import { useMemo } from "react";

const pulse = keyframes`
  0%, 100% {
    opacity: 0.6;
    transform: scale(1);
  }
  50% {
    opacity: 1;
    transform: scale(1.1);
  }
`;

const fadeIn = keyframes`
  from {
    opacity: 0;
    transform: translateY(-4px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
`;

const checkComplete = keyframes`
  0% {
    opacity: 0;
    transform: scale(0) rotate(-180deg);
  }
  50% {
    transform: scale(1.2) rotate(0deg);
  }
  100% {
    opacity: 1;
    transform: scale(1) rotate(0deg);
  }
`;

const DEFAULT_STATUS_MESSAGE = "Processing your question...";

interface AgentStatusProps {
  statusMessages: string[];
}

const AgentStatus = ({ statusMessages = [] }: AgentStatusProps) => {
  const messagesWithMetadata = useMemo(() => {
    const messages =
      statusMessages.length > 0 ? statusMessages : [DEFAULT_STATUS_MESSAGE];
    return messages.map((message, idx) => ({
      message,
      key: `status-${idx}-${message.substring(0, 30)}`,
      isCurrentStatus: idx === messages.length - 1,
    }));
  }, [statusMessages]);

  return (
    <Box sx={{ display: "flex", flexDirection: "column", gap: 0.5 }}>
      {messagesWithMetadata.map(({ message, key, isCurrentStatus }) => (
        <Box
          key={key}
          sx={{
            display: "flex",
            alignItems: "center",
            gap: 1,
            animation: `${fadeIn} 0.3s ease-out`,
          }}
        >
          {isCurrentStatus ? (
            <Box
              sx={{
                width: "0.75rem",
                height: "0.75rem",
                backgroundColor: "primary.main",
                borderRadius: "50%",
                animation: `${pulse} 1.5s infinite ease-in-out`,
                flexShrink: 0,
              }}
            />
          ) : (
            <CheckCircleIcon
              sx={{
                width: "0.875rem",
                height: "0.875rem",
                color: "success.main",
                flexShrink: 0,
                animation: `${checkComplete} 0.5s cubic-bezier(0.34, 1.56, 0.64, 1)`,
              }}
            />
          )}
          <Typography
            variant="body2"
            color={isCurrentStatus ? "text.secondary" : "text.disabled"}
            sx={{
              fontWeight: isCurrentStatus ? 500 : 400,
            }}
          >
            {message}
          </Typography>
        </Box>
      ))}
    </Box>
  );
};

export default AgentStatus;
