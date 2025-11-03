import { styled, Paper, InputBase, IconButton } from "@mui/material";

export const StyledPaper = styled(Paper)(({ theme }) => ({
  display: "flex",
  alignItems: "center",
  borderRadius: 32,
  boxShadow: "0 2px 8px rgba(0,0,0,0.04)",
  padding: "6px 16px",
  background: theme.palette.background.paper,
  width: "100%",
  boxSizing: "border-box",
  p: 4,
  minHeight: 56,
}));

export const StyledInput = styled(InputBase)(() => ({
  flex: 1,
  fontSize: 16,
  padding: "8px 12px",
  background: "transparent",
  border: "none",
  outline: "none",
  boxShadow: "none",
  "& input": {
    background: "transparent",
    border: "none",
    outline: "none",
    boxShadow: "none",
    padding: 0,
  },
}));

export const OutlinedIconButton = styled(IconButton)(({ theme }) => ({
  border: `1.5px solid ${theme.palette.divider}`,
  background: theme.palette.action.hover,
  color: theme.palette.text.secondary,
  width: 40,
  height: 40,
  marginRight: 8,
  "&:last-of-type": { marginRight: 0 },
}));

export const SendButton = styled(IconButton)(({ theme }) => ({
  background: theme.palette.primary.main,
  color: theme.palette.primary.contrastText,
  borderRadius: 32,
  paddingLeft: 16,
  paddingRight: 16,
  "&:hover": {
    background: theme.palette.primary.dark,
  },
}));
