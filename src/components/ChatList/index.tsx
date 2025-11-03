import ClearIcon from "@mui/icons-material/Clear";
import SearchIcon from "@mui/icons-material/Search";
import {
  Box,
  List,
  ListItem,
  ListItemButton,
  ListItemText,
  Typography,
  Skeleton,
  InputAdornment,
  TextField,
  IconButton,
} from "@mui/material";
import moment from "moment";
import { useState, useMemo } from "react";
import { useNavigate, useParams } from "react-router-dom";

import { ROUTES } from "../../constants/routes";
import { useChat } from "../../hooks/useChat";
import EmptyChatState from "../EmptyChatState";

interface ChatListProps {
  onNewChat: () => void;
  isCreatingChat?: boolean;
}

const ChatList = ({ onNewChat, isCreatingChat = false }: ChatListProps) => {
  const { chatId } = useParams();
  const navigate = useNavigate();
  const { conversation } = useChat();
  const [search, setSearch] = useState("");

  const filteredConversations = useMemo(() => {
    if (!search.trim()) {
      return conversation.all;
    }

    return conversation.all.filter((chat) =>
      chat.title.toLowerCase().includes(search.trim().toLowerCase())
    );
  }, [conversation.all, search]);

  if (conversation.loading && !conversation.hasFetched) {
    return (
      <List dense>
        {Array.from({ length: 5 }).map((_, index) => (
          // eslint-disable-next-line react/no-array-index-key
          <ListItem disablePadding key={`skeleton-${index}`}>
            <ListItemButton sx={{ p: 2, py: 2 }} disabled>
              <ListItemText
                primary={
                  <Skeleton
                    variant="text"
                    width="75%"
                    height={24}
                    sx={{ mb: 0.5 }}
                  />
                }
                secondary={<Skeleton variant="text" width="35%" height={20} />}
              />
              <Skeleton
                variant="rectangular"
                width={40}
                height={20}
                sx={{
                  borderRadius: 1,
                  ml: 1,
                  alignSelf: "flex-start",
                }}
              />
            </ListItemButton>
          </ListItem>
        ))}
      </List>
    );
  }

  if (
    !conversation.loading &&
    conversation.hasFetched &&
    conversation.all.length === 0
  ) {
    return <EmptyChatState onNewChat={onNewChat} isLoading={isCreatingChat} />;
  }

  return (
    <>
      <TextField
        size="small"
        placeholder="Search..."
        fullWidth
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        sx={{ mb: 2 }}
        slotProps={{
          input: {
            style: { borderRadius: 8, background: "transparent" },
            startAdornment: (
              <InputAdornment position="start">
                <SearchIcon sx={{ color: "inherit" }} />
              </InputAdornment>
            ),
            endAdornment: search && (
              <InputAdornment position="end">
                <IconButton
                  size="small"
                  onClick={() => setSearch("")}
                  sx={{ p: 0.5 }}
                >
                  <ClearIcon sx={{ fontSize: 18 }} />
                </IconButton>
              </InputAdornment>
            ),
          },
        }}
      />
      <Box
        sx={{
          flex: 1,
          minHeight: 0,
          overflow: "scroll",
          "&::-webkit-scrollbar": {
            width: "0px",
          },
        }}
      >
        <List dense>
          {filteredConversations.map((chat) => (
            <ListItem key={chat.id} sx={{ px: 0 }}>
              <ListItemButton
                selected={chatId === chat.id}
                sx={{ alignItems: "flex-start", p: 2 }}
                onClick={() =>
                  navigate(ROUTES.CHAT.replace(":chatId", chat.id))
                }
              >
                <ListItemText
                  primary={
                    <Typography
                      variant="body1"
                      sx={{
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                        whiteSpace: "nowrap",
                      }}
                    >
                      {chat.title}
                    </Typography>
                  }
                  secondary={
                    <Typography variant="caption">
                      {moment(chat.date).format("DD-MM-YYYY HH:mm")}
                    </Typography>
                  }
                />
              </ListItemButton>
            </ListItem>
          ))}
        </List>
      </Box>
    </>
  );
};

export default ChatList;
