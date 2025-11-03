import { Box, type BoxProps } from "@mui/material";
import { styled, type Theme } from "@mui/material/styles";

interface RankButtonProps extends BoxProps {
  isSelected: boolean;
  hasError: boolean;
}

const getBorderColor = (
  theme: Theme,
  isSelected: boolean,
  hasError: boolean
) => {
  if (isSelected) return theme.palette.primary.main;
  if (hasError) return theme.palette.error.main;
  return theme.palette.action.disabled;
};

const getHoverBorderColor = (
  theme: Theme,
  isSelected: boolean,
  hasError: boolean
) => {
  if (isSelected) return theme.palette.primary.main;
  if (hasError) return theme.palette.error.main;
  return theme.palette.primary.light;
};

export const RankButton = styled(Box, {
  shouldForwardProp: (prop) =>
    typeof prop === "string" && !["isSelected", "hasError"].includes(prop),
})<RankButtonProps>(({ theme, isSelected, hasError }) => ({
  width: 28,
  height: 28,
  borderRadius: "50%",
  border: `2px solid`,
  borderColor: getBorderColor(theme, isSelected, hasError),
  backgroundColor: isSelected
    ? theme.palette.primary.main
    : theme.palette.background.paper,
  color: isSelected
    ? theme.palette.primary.contrastText
    : theme.palette.text.primary,
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  fontSize: "0.75rem",
  fontWeight: 500,
  cursor: "pointer",
  "&:hover": {
    borderColor: getHoverBorderColor(theme, isSelected, hasError),
    backgroundColor: isSelected
      ? theme.palette.primary.main
      : theme.palette.action.hover,
  },
}));
