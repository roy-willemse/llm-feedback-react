import { Box, Chip, CircularProgress, Typography } from "@mui/material";

import type { FeedbackStatus } from "../../types/chat";

interface FeedbackChipProps {
  status: FeedbackStatus | undefined;
}

const FeedbackChip = ({ status = "open" }: FeedbackChipProps) => {
  const getChipProps = () => {
    switch (status) {
      case "open":
        return {
          label: "open",
          color: "primary" as const,
          sx: null,
        };
      case "sending":
        return {
          label: (
            <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
              <Typography variant="body2">sending</Typography>
              <CircularProgress size={12} />
            </Box>
          ),
          color: "default" as const,
          sx: null,
        };
      case "completed":
        return {
          label: "completed",
          color: "default" as const,
          sx: {
            backgroundColor: "success.light",
            color: "white",
          },
        };
    }
  };

  const chipProps = getChipProps();

  return (
    <Chip
      label={chipProps.label}
      size="small"
      color={chipProps.color}
      {...(chipProps.sx && { sx: chipProps.sx })}
    />
  );
};

export default FeedbackChip;
