import CalendarTodayIcon from "@mui/icons-material/CalendarToday";
import DescriptionIcon from "@mui/icons-material/Description";
import {
  Button,
  Popper,
  Grow,
  Paper,
  ClickAwayListener,
  MenuList,
  MenuItem,
  Typography,
  Box,
} from "@mui/material";
import { useState, useRef } from "react";

import type { RetrievedDocument } from "../../types/chat";
import DocumentModal from "../DocumentModal";

interface SourceListProps {
  documents: RetrievedDocument[];
}

const SourceList = ({ documents }: SourceListProps) => {
  const [open, setOpen] = useState(false);
  const [selectedDocument, setSelectedDocument] =
    useState<RetrievedDocument | null>(null);
  const anchorRef = useRef<HTMLButtonElement>(null);

  const handleToggle = () => {
    setOpen((prevOpen) => !prevOpen);
  };

  const handleClose = (event: Event) => {
    if (anchorRef.current?.contains(event.target as HTMLElement)) {
      return;
    }
    setOpen(false);
  };

  const handleDocumentClick = (document: RetrievedDocument) => {
    setSelectedDocument(document);
    setOpen(false);
  };

  const handleCloseModal = () => {
    setSelectedDocument(null);
  };

  if (documents.length === 0) return null;

  return (
    <>
      <Button
        ref={anchorRef}
        variant="outlined"
        size="small"
        onClick={handleToggle}
        sx={{
          borderRadius: "1rem",
          textTransform: "none",
          borderColor: "divider",
          color: "text.secondary",
          fontSize: "0.75rem",
          px: 1,
          py: 0.75,
          "&:hover": {
            borderColor: "action.selected",
            bgcolor: "action.hover",
          },
        }}
      >
        <DescriptionIcon sx={{ mr: 1, fontSize: "0.85rem" }} />
        <Typography variant="body2" sx={{ fontSize: "inherit" }}>
          Sources ({documents.length})
        </Typography>
      </Button>

      <Popper
        sx={{ zIndex: 1300 }}
        open={open}
        anchorEl={anchorRef.current}
        role={undefined}
        transition
        disablePortal
      >
        {({ TransitionProps, placement }) => (
          <Grow
            {...TransitionProps}
            style={{
              transformOrigin:
                placement === "bottom" ? "center top" : "center bottom",
            }}
          >
            <Paper sx={{ mt: 1, minWidth: 280, boxShadow: 3 }}>
              <ClickAwayListener onClickAway={handleClose}>
                <MenuList autoFocusItem>
                  {documents.map((document) => (
                    <MenuItem
                      key={document.id}
                      onClick={() => handleDocumentClick(document)}
                      sx={{
                        py: 2,
                        px: 3,
                        "&:hover": {
                          bgcolor: "action.hover",
                        },
                      }}
                    >
                      <Box
                        sx={{
                          display: "flex",
                          alignItems: "center",
                          width: "100%",
                        }}
                      >
                        <Box sx={{ flex: 1, minWidth: 0 }}>
                          <Typography
                            variant="subtitle2"
                            sx={{
                              fontWeight: 500,
                              mb: 0.5,
                              color: "text.primary",
                            }}
                          >
                            {document.name}
                          </Typography>
                          <Box sx={{ display: "flex", alignItems: "center" }}>
                            <CalendarTodayIcon
                              sx={{
                                fontSize: "0.85rem",
                                color: "text.secondary",
                                mr: 0.5,
                              }}
                            />
                            <Typography
                              variant="body2"
                              color="text.secondary"
                              sx={{
                                fontSize: "0.75rem",
                              }}
                            >
                              {document.createdAt
                                ? new Date(
                                    document.createdAt
                                  ).toLocaleDateString()
                                : "Unknown date"}
                            </Typography>
                          </Box>
                        </Box>
                      </Box>
                    </MenuItem>
                  ))}
                </MenuList>
              </ClickAwayListener>
            </Paper>
          </Grow>
        )}
      </Popper>

      <DocumentModal
        open={!!selectedDocument}
        onClose={handleCloseModal}
        document={selectedDocument}
      />
    </>
  );
};

export default SourceList;
