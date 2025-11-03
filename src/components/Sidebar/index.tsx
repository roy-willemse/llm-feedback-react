import LogoutIcon from "@mui/icons-material/Logout";
import {
  Box,
  Divider,
  Button,
  Avatar,
  Menu,
  MenuItem,
  IconButton,
  Skeleton,
} from "@mui/material";
import { useState } from "react";
import { useNavigate } from "react-router-dom";

import { ROUTES } from "../../constants/routes";
import { useChat } from "../../hooks/useChat";
import { useUser } from "../../hooks/useUser";
import type { ChatConversation } from "../../types/chat";
import ChatList from "../ChatList";
import ErrorDebugPanel from "../ErrorDebugPanel";
import Header from "../Header";
import ThemeToggle from "../ThemeToggle";

const Sidebar = () => {
  const navigate = useNavigate();
  const { userData, loading, logout } = useUser();
  const { createConversation } = useChat();
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [isCreatingChat, setIsCreatingChat] = useState(false);

  const handleAvatarClick = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorEl(event.currentTarget);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
  };

  const handleLogout = () => {
    logout();
    handleMenuClose();
  };

  const handleNewChat = async () => {
    if (isCreatingChat) return;

    setIsCreatingChat(true);
    try {
      const result = await createConversation();
      if (result.type.endsWith("/fulfilled") && result.payload) {
        const newConversation = result.payload as ChatConversation;
        navigate(ROUTES.CHAT.replace(":chatId", newConversation.id));
      }
    } finally {
      setIsCreatingChat(false);
    }
  };

  const open = Boolean(anchorEl);

  return (
    <Box
      sx={{
        width: 350,
        height: "100vh",
        display: "flex",
        flexDirection: "column",
        bgcolor: "background.paper",
        borderRight: 1,
        borderColor: "divider",
      }}
    >
      <Box sx={{ p: 1, flexShrink: 0 }}>
        <Header />
        <Divider />
      </Box>

      <Box
        sx={{
          p: 2,
          pt: 1,
          flex: 1,
          display: "flex",
          flexDirection: "column",
          minHeight: 0,
        }}
      >
        <Button
          variant="contained"
          fullWidth
          sx={{
            mb: 2,
            borderRadius: 2,
            flexShrink: 0,
            "&.Mui-disabled": {
              backgroundColor: "primary.main",
              color: "primary.contrastText",
              opacity: 1,
            },
          }}
          onClick={handleNewChat}
          disabled={isCreatingChat}
          disableFocusRipple
        >
          {isCreatingChat ? "Creating Chat..." : "+ New Chat"}
        </Button>
        <ChatList onNewChat={handleNewChat} isCreatingChat={isCreatingChat} />
      </Box>

      <Box sx={{ p: 2, pb: 1, flexShrink: 0 }}>
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            justifyContent: "end",
            gap: 2,
          }}
        >
          <ErrorDebugPanel />
          <ThemeToggle />
          <IconButton
            onClick={handleAvatarClick}
            sx={{ p: 0 }}
            disabled={loading}
          >
            {loading ? (
              <Skeleton
                variant="circular"
                width={40}
                height={40}
                sx={{
                  bgcolor: "primary.main",
                  opacity: 0.3,
                }}
              />
            ) : (
              <Avatar
                sx={{
                  bgcolor: "primary.main",
                  fontSize: 15,
                  cursor: "pointer",
                }}
              >
                {userData?.initials}
              </Avatar>
            )}
          </IconButton>
          <Menu anchorEl={anchorEl} open={open} onClose={handleMenuClose}>
            <MenuItem onClick={handleLogout}>
              <LogoutIcon sx={{ mr: 1 }} />
              Logout
            </MenuItem>
          </Menu>
        </Box>
      </Box>
    </Box>
  );
};

export default Sidebar;
