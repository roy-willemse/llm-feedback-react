import { Box, Typography } from "@mui/material";

import Sidebar from "../components/Sidebar";

const Documents = () => {
  return (
    <Box
      sx={{
        display: "flex",
        height: "100vh",
        bgcolor: "background.default",
      }}
    >
      <Sidebar />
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
            Select a conversation or start a new chat
          </Typography>
        </Box>
      </Box>
    </Box>
  );
};

export default Documents;
