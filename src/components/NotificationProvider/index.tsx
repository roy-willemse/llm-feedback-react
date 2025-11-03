import { Box } from "@mui/material";
import { styled } from "@mui/material/styles";
import { SnackbarProvider } from "notistack";

interface NotificationProviderProps {
  children: React.ReactNode;
}

const StyledBox = styled(Box)(({ theme }) => ({
  "& .notistack-SnackbarContainer": {
    top: `${theme.spacing(10)} !important`,
  },
  "& .notistack-MuiContent-success": {
    backgroundColor: theme.palette.success.light,
    color: theme.palette.success.contrastText,
    "& .notistack-MuiContent-message": {
      color: theme.palette.success.contrastText,
    },
    "& .notistack-MuiContent-action": {
      color: theme.palette.success.contrastText,
    },
  },
}));

export const NotificationProvider = ({
  children,
}: NotificationProviderProps) => {
  return (
    <StyledBox>
      <SnackbarProvider
        maxSnack={5}
        anchorOrigin={{
          vertical: "top",
          horizontal: "right",
        }}
        autoHideDuration={10000}
      >
        {children}
      </SnackbarProvider>
    </StyledBox>
  );
};
