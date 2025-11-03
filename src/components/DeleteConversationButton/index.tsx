import DeleteIcon from "@mui/icons-material/Delete";
import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  IconButton,
  Tooltip,
} from "@mui/material";
import React, { useState } from "react";
import { useNavigate } from "react-router-dom";

interface DeleteConversationButtonProps {
  onDelete: (conversationId: string) => Promise<void>;
  conversationId: string;
  disabled?: boolean;
}

const DeleteConversationButton: React.FC<DeleteConversationButtonProps> = ({
  onDelete,
  conversationId,
  disabled = false,
}) => {
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();

  const handleOpenDialog = () => {
    setOpen(true);
  };

  const handleCloseDialog = () => {
    setOpen(false);
  };

  const handleConfirmDelete = () => {
    setOpen(false);
    navigate("/");
    onDelete(conversationId);
  };

  return (
    <>
      <Tooltip title="Delete conversation">
        <IconButton
          onClick={handleOpenDialog}
          disabled={disabled}
          size="small"
          sx={{
            color: "text.secondary",
            "&:hover": {
              color: "error.main",
              backgroundColor: "action.hover",
            },
          }}
        >
          <DeleteIcon fontSize="small" />
        </IconButton>
      </Tooltip>

      <Dialog
        open={open}
        onClose={handleCloseDialog}
        aria-labelledby="delete-dialog-title"
        aria-describedby="delete-dialog-description"
      >
        <DialogTitle id="delete-dialog-title">Delete Conversation</DialogTitle>
        <DialogContent>
          <DialogContentText id="delete-dialog-description">
            Are you sure you want to delete this conversation? This action
            cannot be undone.
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseDialog} color="inherit">
            Cancel
          </Button>
          <Button
            onClick={handleConfirmDelete}
            color="error"
            variant="contained"
            autoFocus
          >
            Delete
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
};

export default DeleteConversationButton;
