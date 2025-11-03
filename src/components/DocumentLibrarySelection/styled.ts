import { styled, IconButton } from "@mui/material";

export const LibraryButton = styled(IconButton)(({ theme }) => ({
  border: `1.5px solid ${theme.palette.divider}`,
  background: theme.palette.action.hover,
  color: theme.palette.text.secondary,
  width: 40,
  height: 40,
  marginRight: 8,
  "&:hover": {
    background: theme.palette.action.selected,
    borderColor: theme.palette.action.selected,
  },
}));
