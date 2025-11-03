import { Box, CircularProgress } from "@mui/material";
import { useEffect } from "react";
import { useNavigate } from "react-router-dom";

import { ROUTES } from "../../constants/routes";
import { useAppSelector } from "../../store/hooks";

interface LoginRedirectProps {
  children: React.ReactNode;
}

const LoginRedirect = ({ children }: LoginRedirectProps) => {
  const navigate = useNavigate();
  const { data, loading, hasFetched } = useAppSelector((state) => state.user);

  useEffect(() => {
    if (!loading && hasFetched && data) {
      navigate(ROUTES.HOME);
    }
  }, [data, loading, hasFetched, navigate]);

  if (!hasFetched) {
    return (
      <Box
        display="flex"
        justifyContent="center"
        alignItems="center"
        minHeight="100vh"
      >
        <CircularProgress />
      </Box>
    );
  }

  if (data) {
    return null;
  }

  return children;
};

export default LoginRedirect;
