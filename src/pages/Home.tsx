import { Box } from "@mui/material";

import CenteredMessage from "../components/CenteredMessage";
import Sidebar from "../components/Sidebar";

const Home = () => {
  return (
    <Box
      sx={{
        display: "flex",
        height: "100vh",
        bgcolor: "background.default",
      }}
    >
      <Sidebar />
      <CenteredMessage>
        Select a conversation or start a new chat
      </CenteredMessage>
    </Box>
  );
};

export default Home;
