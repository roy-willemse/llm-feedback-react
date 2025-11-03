import CancelIcon from "@mui/icons-material/Cancel";
import CheckIcon from "@mui/icons-material/Check";
import EditIcon from "@mui/icons-material/Edit";
import { Box, IconButton, Stack, TextField, Tooltip } from "@mui/material";
import React, { useEffect, useRef, useState } from "react";

import AnimatedTitle from "../AnimatedTitle";
import DeleteConversationButton from "../DeleteConversationButton";

interface ConversationHeaderProps {
  title: string;
  onSaveTitle: (newTitle: string) => void;
  onDeleteConversation: (conversationId: string) => Promise<void>;
  conversationId: string | undefined;
  variant?: "h1" | "h2" | "h3" | "h4" | "h5" | "h6";
  sx?: object;
}

const ConversationHeader: React.FC<ConversationHeaderProps> = ({
  title,
  onSaveTitle,
  onDeleteConversation,
  conversationId,
  variant = "h5",
  sx = {},
}) => {
  const [isEditing, setIsEditing] = useState(false);
  const [editTitle, setEditTitle] = useState(title);
  const [textWidth, setTextWidth] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isEditing && inputRef.current) {
      inputRef.current.focus();
      inputRef.current.select();
    }
  }, [isEditing]);

  useEffect(() => {
    setEditTitle(title);
  }, [title]);

  useEffect(() => {
    if (containerRef.current && !isEditing) {
      const width = containerRef.current.offsetWidth;
      setTextWidth(width);
    }
  }, [editTitle, variant, isEditing]);

  const handleEdit = () => {
    setIsEditing(true);
  };

  const handleSave = () => {
    if (editTitle.trim() && editTitle.trim() !== title) {
      onSaveTitle(editTitle.trim());
    }
    setIsEditing(false);
  };

  const handleCancel = () => {
    setEditTitle(title);
    setIsEditing(false);
  };

  const handleKeyDown = (event: React.KeyboardEvent) => {
    if (event.key === "Enter") {
      event.preventDefault();
      handleSave();
    } else if (event.key === "Escape") {
      event.preventDefault();
      handleCancel();
    }
  };

  const getVariantStyles = () => {
    const variantMap = {
      h1: { fontSize: "2.125rem", fontWeight: 400 },
      h2: { fontSize: "1.5rem", fontWeight: 400 },
      h3: { fontSize: "1.25rem", fontWeight: 400 },
      h4: { fontSize: "1.125rem", fontWeight: 400 },
      h5: { fontSize: "1rem", fontWeight: 400 },
      h6: { fontSize: "0.875rem", fontWeight: 500 },
    };
    return variantMap[variant];
  };

  if (!conversationId) {
    return null;
  }

  return (
    <Stack direction="row" alignItems="center" gap={1} sx={{ ...sx }}>
      <Box
        ref={containerRef}
        sx={{
          width: isEditing ? `${textWidth}px` : "fit-content",
          minWidth: "150px",
        }}
      >
        {isEditing ? (
          <TextField
            inputRef={inputRef}
            value={editTitle}
            onChange={(e) => setEditTitle(e.target.value)}
            onKeyDown={handleKeyDown}
            variant="outlined"
            size="small"
            fullWidth
            sx={{
              "& .MuiOutlinedInput-root": {
                ...getVariantStyles(),
                "& fieldset": {
                  borderColor: "primary.main",
                },
                "&:hover fieldset": {
                  borderColor: "primary.main",
                },
                "&.Mui-focused fieldset": {
                  borderColor: "primary.main",
                },
              },
            }}
          />
        ) : (
          <AnimatedTitle
            title={title}
            variant={variant}
            sx={{
              overflow: "hidden",
              textOverflow: "ellipsis",
              whiteSpace: "nowrap",
            }}
          />
        )}
      </Box>

      {/* Action Buttons - Always in the same position */}
      {isEditing ? (
        <>
          <Tooltip title="Save changes">
            <IconButton
              onClick={handleSave}
              size="small"
              sx={{
                color: "success.main",
                "&:hover": {
                  backgroundColor: "success.light",
                  color: "success.contrastText",
                },
              }}
            >
              <CheckIcon fontSize="small" />
            </IconButton>
          </Tooltip>
          <Tooltip title="Cancel">
            <IconButton
              onClick={handleCancel}
              size="small"
              sx={{
                color: "text.secondary",
                "&:hover": {
                  backgroundColor: "action.hover",
                },
              }}
            >
              <CancelIcon fontSize="small" />
            </IconButton>
          </Tooltip>
        </>
      ) : (
        <>
          <Tooltip title="Edit Title">
            <IconButton
              onClick={handleEdit}
              size="small"
              sx={{
                color: "text.secondary",
                "&:hover": {
                  color: "primary.main",
                  backgroundColor: "action.hover",
                },
              }}
            >
              <EditIcon fontSize="small" />
            </IconButton>
          </Tooltip>
          <DeleteConversationButton
            onDelete={onDeleteConversation}
            conversationId={conversationId}
          />
        </>
      )}
    </Stack>
  );
};

export default ConversationHeader;
