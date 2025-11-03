import ChatIcon from "@mui/icons-material/Chat";
import { Fab, Badge } from "@mui/material";
import { styled } from "@mui/material/styles";

interface FeedbackFABProps {
  onClick: () => void;
  notificationCount?: number;
}

const StyledFab = styled(Fab)(({ theme }) => ({
  position: "fixed",
  bottom: theme.spacing(12),
  right: theme.spacing(3),
  backgroundColor: theme.palette.success.light,
  color: "white",
  "&:hover": {
    backgroundColor: theme.palette.success.main,
  },
  zIndex: 1000,
}));

const FeedbackFAB = ({ onClick, notificationCount = 0 }: FeedbackFABProps) => {
  return (
    <Badge badgeContent={notificationCount} color="warning">
      <StyledFab onClick={onClick} size="medium" disableFocusRipple>
        <ChatIcon />
      </StyledFab>
    </Badge>
  );
};

export default FeedbackFAB;
