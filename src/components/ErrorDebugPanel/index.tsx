import {
  BugReport,
  Close,
  Error,
  Schedule,
  Code,
  Info,
} from "@mui/icons-material";
import {
  Badge,
  Box,
  Button,
  Dialog,
  DialogContent,
  DialogTitle,
  IconButton,
  List,
  Typography,
  Chip,
  Paper,
} from "@mui/material";
import moment from "moment";
import { useState } from "react";
import { useSelector, useDispatch } from "react-redux";

import type { RootState } from "../../store";
import { clearErrors } from "../../store/notificationSlice";

const ErrorDebugPanel = () => {
  const [open, setOpen] = useState(false);
  const dispatch = useDispatch();
  const errors = useSelector((state: RootState) => state.notifications.errors);

  const handleOpen = () => setOpen(true);
  const handleClose = () => setOpen(false);
  const handleClearErrors = () => {
    setOpen(false);
    dispatch(clearErrors());
  };

  if (errors.length === 0) {
    return null;
  }

  return (
    <>
      <Badge badgeContent={errors.length} color="error">
        <IconButton
          onClick={handleOpen}
          sx={{
            bgcolor: "error.main",
            color: "white",
            "&:hover": {
              bgcolor: "error.dark",
            },
          }}
          size="small"
        >
          <BugReport />
        </IconButton>
      </Badge>

      <Dialog open={open} onClose={handleClose} maxWidth="md" fullWidth>
        <DialogTitle
          sx={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            borderBottom: "1px solid",
            borderColor: "divider",
            pb: 2,
          }}
        >
          <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
            <Error color="error" />
            <Typography variant="h6" fontWeight="bold">
              Error Debug Panel
            </Typography>
          </Box>
          <IconButton onClick={handleClose} size="small">
            <Close />
          </IconButton>
        </DialogTitle>
        <DialogContent sx={{ pt: 2 }}>
          <Box
            sx={{
              mb: 2,
              mt: 2,
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
            }}
          >
            <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
              <Typography variant="subtitle1" fontWeight="600">
                Recent Errors
              </Typography>
              <Chip
                label={errors.length}
                color="error"
                size="small"
                sx={{ fontWeight: "bold" }}
              />
            </Box>
            <Button
              onClick={handleClearErrors}
              color="error"
              variant="outlined"
              size="small"
            >
              Clear All
            </Button>
          </Box>

          {errors.length === 0 ? (
            <Box sx={{ textAlign: "center", py: 3 }}>
              <Info sx={{ fontSize: 48, color: "text.secondary", mb: 2 }} />
              <Typography color="text.secondary" variant="h6">
                No errors logged
              </Typography>
            </Box>
          ) : (
            <List sx={{ p: 0 }}>
              {errors.map((error) => (
                <Paper
                  key={error.id}
                  elevation={1}
                  sx={{
                    mb: 1.5,
                    border: "1px solid",
                    borderColor: "error.light",
                    borderRadius: 2,
                    overflow: "hidden",
                  }}
                >
                  <Box sx={{ p: 1.5, bgcolor: "error.50" }}>
                    <Typography
                      variant="subtitle1"
                      color="error.main"
                      fontWeight="600"
                      sx={{ mb: 0.5 }}
                    >
                      {error.title}
                    </Typography>

                    <Box
                      sx={{
                        display: "flex",
                        alignItems: "center",
                        gap: 1,
                        mb: 0.5,
                      }}
                    >
                      <Schedule
                        sx={{ fontSize: 14, color: "text.secondary" }}
                      />
                      <Typography variant="body2" color="text.secondary">
                        {moment(error.timestamp).format("DD-MM-YYYY HH:mm:ss")}
                      </Typography>
                    </Box>

                    {error.context && (
                      <Box
                        sx={{
                          display: "flex",
                          alignItems: "center",
                          gap: 1,
                        }}
                      >
                        <Info sx={{ fontSize: 14, color: "text.secondary" }} />
                        <Typography variant="body2" color="text.secondary">
                          <strong>Context:</strong> {error.context}
                        </Typography>
                      </Box>
                    )}
                  </Box>

                  <Box sx={{ p: 1.5 }}>
                    <Typography
                      variant="body2"
                      sx={{
                        mb: 1.5,
                        p: 1,
                        bgcolor: "background.paper",
                        borderRadius: 1,
                        border: "1px solid",
                        borderColor: "divider",
                        fontFamily: "monospace",
                        fontSize: "0.8rem",
                        wordBreak: "break-word",
                        color: "text.primary",
                      }}
                    >
                      {error.message}
                    </Typography>

                    {error.stack && (
                      <Box>
                        <Box
                          sx={{
                            display: "flex",
                            alignItems: "center",
                            gap: 1,
                            mb: 0.5,
                          }}
                        >
                          <Code
                            sx={{ fontSize: 14, color: "text.secondary" }}
                          />
                          <Typography
                            variant="body2"
                            fontWeight="600"
                            color="text.secondary"
                          >
                            Stack Trace
                          </Typography>
                        </Box>
                        <Paper
                          elevation={0}
                          sx={{
                            p: 1,
                            bgcolor: "action.hover",
                            color: "text.primary",
                            borderRadius: 1,
                            maxHeight: 150,
                            overflow: "auto",
                          }}
                        >
                          <Typography
                            variant="body2"
                            sx={{
                              fontFamily: "monospace",
                              fontSize: "0.7rem",
                              lineHeight: 1.4,
                              whiteSpace: "pre-wrap",
                            }}
                          >
                            {error.stack}
                          </Typography>
                        </Paper>
                      </Box>
                    )}
                  </Box>
                </Paper>
              ))}
            </List>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
};

export default ErrorDebugPanel;
