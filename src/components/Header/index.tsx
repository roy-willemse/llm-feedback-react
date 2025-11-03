import { Box, Typography, Tooltip, Stack } from "@mui/material";
import { useNavigate } from "react-router-dom";

import ShellChevron from "../../assets/logo.svg";
import { ROUTES } from "../../constants/routes";

const Header = () => {
  const navigate = useNavigate();

  const TooltipContent = (
    <Stack sx={{ textAlign: "center", p: 1 }} direction="column" spacing={1.5}>
      <Typography variant="body2">
        ShellWise is powered by domain-adapted LLMs trained on Shell&apos;s
        technical knowledge
      </Typography>
    </Stack>
  );

  return (
    <Box
      sx={{
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        p: 2,
        cursor: "pointer",
      }}
      onClick={() => {
        navigate(ROUTES.HOME);
      }}
      gap={2}
    >
      <Box component="img" src={ShellChevron} alt="Logo" sx={{ height: 40 }} />
      <Tooltip
        title={TooltipContent}
        arrow
        placement="bottom"
        sx={{
          "& .MuiTooltip-tooltip": {
            backgroundColor: (theme) => theme.palette.background.paper,
            color: (theme) => theme.palette.text.primary,
            fontSize: "0.875rem",
            maxWidth: 300,
            border: (theme) => `1px solid ${theme.palette.divider}`,
          },
        }}
      >
        <Typography
          variant="h5"
          sx={{
            cursor: "help",
            fontWeight: "500",
            letterSpacing: "0.1em",
            lineHeight: "0.8 !important",
            marginTop: "0.5rem",
            "&:hover": {
              opacity: 0.8,
            },
          }}
        >
          ShellWise
        </Typography>
      </Tooltip>
    </Box>
  );
};

export default Header;
