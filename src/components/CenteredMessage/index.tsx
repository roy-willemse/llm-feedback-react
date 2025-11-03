import { Box, Typography } from "@mui/material";

interface CenteredMessageProps {
  children: React.ReactNode;
}

const CenteredMessage = ({ children }: CenteredMessageProps) => {
  return (
    <Box
      sx={{
        flex: 1,
        display: "flex",
        flexDirection: "column",
        minWidth: 0,
        bgcolor: "background.default",
      }}
    >
      <Box
        sx={{
          flex: 1,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <Typography
          variant="h6"
          sx={{ textAlign: "center", color: "text.secondary" }}
        >
          {children}
        </Typography>
      </Box>
    </Box>
  );
};

export default CenteredMessage;
