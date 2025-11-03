import { Box } from "@mui/material";
import { styled } from "@mui/material/styles";

export const ScrollableBox = styled(Box)(({ theme }) => ({
  overflow: "auto",
  "&::-webkit-scrollbar": {
    width: "8px",
    background: "transparent",
  },
  "&::-webkit-scrollbar-track": {
    background: theme.palette.background.default,
    borderRadius: "6px",
  },
  "&::-webkit-scrollbar-thumb": {
    background: theme.palette.scrollbar.main,
    borderRadius: "6px",
  },
  "&::-webkit-scrollbar-thumb:hover": {
    background: theme.palette.scrollbar.light,
  },
}));
