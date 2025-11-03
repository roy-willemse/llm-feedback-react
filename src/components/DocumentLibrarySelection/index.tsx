import LibraryBooksIcon from "@mui/icons-material/LibraryBooks";
import {
  Popover,
  Checkbox,
  FormGroup,
  FormControlLabel,
  Typography,
  Badge,
  Skeleton,
} from "@mui/material";
import React, { useState } from "react";

import { useDocuments } from "../../hooks/useDocuments";

import { LibraryButton } from "./styled";

const DocumentLibrarySelection = () => {
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const { documents, loading, toggleSelection, getSelectedCount } =
    useDocuments();

  const handleLibraryClick = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorEl(event.currentTarget);
  };

  const handleLibraryClose = () => {
    setAnchorEl(null);
  };

  const handleLibraryChange = (documentId: string) => () => {
    toggleSelection(documentId);
  };

  const open = Boolean(anchorEl);
  const selectedCount = getSelectedCount();

  return (
    <>
      <Badge
        color="primary"
        badgeContent={selectedCount > 0 ? selectedCount : undefined}
        invisible={selectedCount === 0}
        overlap="circular"
        anchorOrigin={{ vertical: "top", horizontal: "right" }}
      >
        <LibraryButton onClick={handleLibraryClick}>
          <LibraryBooksIcon />
        </LibraryButton>
      </Badge>
      <Popover
        open={open}
        anchorEl={anchorEl}
        onClose={handleLibraryClose}
        anchorOrigin={{ vertical: "top", horizontal: "left" }}
        transformOrigin={{ vertical: "bottom", horizontal: "left" }}
        slotProps={{ paper: { sx: { p: 2, minWidth: 220 } } }}
      >
        <Typography variant="subtitle2" sx={{ mb: 1 }}>
          Available Libraries
        </Typography>
        <FormGroup>
          {loading
            ? // Skeleton loading state
              Array.from({ length: 3 }).map((_, index) => (
                <div
                  // eslint-disable-next-line react/no-array-index-key
                  key={index}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    marginBottom: 8,
                  }}
                >
                  <Skeleton
                    variant="rectangular"
                    width={20}
                    height={20}
                    sx={{ mr: 1 }}
                  />
                  <Skeleton variant="text" width={150} height={20} />
                </div>
              ))
            : // Actual document list
              documents.map((doc) => (
                <FormControlLabel
                  key={doc.id}
                  control={
                    <Checkbox
                      checked={doc.isSelected}
                      onChange={handleLibraryChange(doc.id)}
                    />
                  }
                  label={doc.name}
                />
              ))}
        </FormGroup>
      </Popover>
    </>
  );
};

export default DocumentLibrarySelection;
