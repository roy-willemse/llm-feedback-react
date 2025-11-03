import CalendarTodayIcon from "@mui/icons-material/CalendarToday";
import CloseIcon from "@mui/icons-material/Close";
import FolderIcon from "@mui/icons-material/Folder";
import OpenInNewIcon from "@mui/icons-material/OpenInNew";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Typography,
  Box,
  Button,
  Stack,
  IconButton,
} from "@mui/material";

import type { RetrievedDocument } from "../../types/chat";

interface DocumentModalProps {
  open: boolean;
  onClose: () => void;
  document: RetrievedDocument | null;
}

const DocumentModal = ({ open, onClose, document }: DocumentModalProps) => {
  if (!document) return null;

  const handleOpenFullDocument = () => {
    if (document.url) {
      window.open(document.url, "_blank");
    } else {
      window.open(`/documents/${document.id}`, "_blank");
    }
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="md"
      fullWidth
      slotProps={{
        paper: {
          sx: { borderRadius: 2 },
        },
      }}
    >
      <DialogTitle sx={{ pb: 1 }}>
        <Box
          sx={{
            display: "flex",
            alignItems: "flex-start",
            justifyContent: "space-between",
          }}
        >
          <Box>
            <Typography variant="h5" sx={{ fontWeight: "bold", mb: 1 }}>
              {document.name}
            </Typography>
            <Stack direction="row" spacing={2} mb={2}>
              <Stack direction="row" spacing={1} alignItems="center">
                <CalendarTodayIcon sx={{ fontSize: 14 }} />
                <Typography
                  variant="subtitle2"
                  color="text.secondary"
                  gutterBottom
                >
                  {`Created: ${
                    document.createdAt
                      ? new Date(document.createdAt).toLocaleDateString()
                      : "Unknown"
                  }`}
                </Typography>
              </Stack>
              <Stack direction="row" spacing={1} alignItems="center">
                <FolderIcon sx={{ fontSize: 14 }} />
                <Typography
                  variant="subtitle2"
                  color="text.secondary"
                  gutterBottom
                >
                  {`Size: ${document.size || "Unknown"}`}
                </Typography>
              </Stack>
            </Stack>
          </Box>
          <IconButton onClick={onClose}>
            <CloseIcon />
          </IconButton>
        </Box>
      </DialogTitle>
      <DialogContent sx={{ pt: 2 }}>
        <Typography
          variant="body1"
          sx={{ lineHeight: 1.7, whiteSpace: "pre-line" }}
        >
          {document.content}
        </Typography>
      </DialogContent>
      <DialogActions sx={{ p: 3, pt: 2, justifyContent: "flex-end" }}>
        <Button
          onClick={handleOpenFullDocument}
          variant="contained"
          startIcon={<OpenInNewIcon />}
        >
          Open full document
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default DocumentModal;
