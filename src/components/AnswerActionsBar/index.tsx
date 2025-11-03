import CloseFullscreenIcon from "@mui/icons-material/CloseFullscreen";
import OpenInFullIcon from "@mui/icons-material/OpenInFull";
import { Box, IconButton, Stack, Tooltip } from "@mui/material";
import { useState } from "react";
import { useParams } from "react-router-dom";

import { toggleAnswerMaximize } from "../../store/chatSlice";
import { useAppDispatch } from "../../store/hooks";

interface AnswerActionsBarProps {
  answerId: string;
  questionId: string;
  isMaximized: boolean;
  isVisible: boolean;
  position: "left" | "middle" | "right" | null;
}

const AnswerActionsBar = ({
  answerId,
  questionId,
  isMaximized,
  isVisible,
  position,
}: AnswerActionsBarProps) => {
  const dispatch = useAppDispatch();
  const { chatId } = useParams<{ chatId: string }>();
  const [tooltipOpen, setTooltipOpen] = useState(false);

  if (!chatId) return null;

  const handleToggleMaximize = () => {
    setTooltipOpen(false);
    dispatch(
      toggleAnswerMaximize({
        conversationId: chatId,
        answerId,
        questionId,
      })
    );
  };

  const getTransformValue = () => {
    if (!isVisible) {
      if (!position) return "translateX(0)";
      if (position === "left") return "translateX(20px)";
      if (position === "right") return "translateX(-20px)";
      return "translateX(0)";
    }
    return "translateX(0)";
  };

  return (
    <Box
      sx={{
        display: "flex",
        justifyContent: "flex-end",
        mb: 1,
        opacity: isVisible ? 1 : 0,
        transform: getTransformValue(),
        transition: "opacity 0.25s ease-in-out, transform 0.25s ease-in-out",
      }}
    >
      <Stack>
        <Tooltip
          placement="top"
          title={isMaximized ? "Minimize answer" : "Maximize answer"}
          open={tooltipOpen && isVisible}
          onOpen={() => setTooltipOpen(true)}
          onClose={() => setTooltipOpen(false)}
        >
          <IconButton
            size="small"
            onClick={handleToggleMaximize}
            aria-label={isMaximized ? "Minimize answer" : "Maximize answer"}
            sx={{
              borderRadius: "50%",
              border: 1,
              borderColor: "divider",
              "& svg": {
                fontSize: "1.2rem",
              },
            }}
          >
            {isMaximized ? <CloseFullscreenIcon /> : <OpenInFullIcon />}
          </IconButton>
        </Tooltip>
      </Stack>
    </Box>
  );
};

export default AnswerActionsBar;
