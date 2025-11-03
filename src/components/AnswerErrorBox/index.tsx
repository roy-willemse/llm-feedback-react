import ErrorOutlineIcon from "@mui/icons-material/ErrorOutline";
import { Typography, Box, Stack } from "@mui/material";

const AnswerErrorBox = () => {
  return (
    <Stack
      spacing={3}
      alignItems="center"
      justifyContent="center"
      sx={{
        textAlign: "center",
        p: 4,
        my: 2,
        mx: 1,
      }}
    >
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          borderRadius: "50%",
          bgcolor: "error.main",
          boxShadow: "0 2px 8px rgba(244, 67, 54, 0.25)",
          p: 2,
        }}
      >
        <ErrorOutlineIcon
          sx={{
            fontSize: 32,
            color: "white",
          }}
        />
      </Box>

      <Stack spacing={1} alignItems="center">
        <Typography variant="h6" color="error.main" sx={{ fontWeight: 600 }}>
          Oops! Something went wrong
        </Typography>
        <Typography
          variant="body2"
          color="text.secondary"
          sx={{ maxWidth: 280 }}
        >
          We encountered an issue while generating your answer. Please try
          again.
        </Typography>
      </Stack>
    </Stack>
  );
};

export default AnswerErrorBox;
