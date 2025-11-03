import { Box, CircularProgress } from "@mui/material";
import { useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";

import { ROUTES } from "../../constants/routes";
import { useAppDispatch, useAppSelector } from "../../store/hooks";
import { setIntendedDestination } from "../../store/userSlice";

interface ProtectedRouteProps {
  children: React.ReactNode;
}

const ProtectedRoute = ({ children }: ProtectedRouteProps) => {
  const navigate = useNavigate();
  const location = useLocation();
  const dispatch = useAppDispatch();
  const { data, loading, hasFetched } = useAppSelector((state) => state.user);

  useEffect(() => {
    if (!loading && hasFetched && !data) {
      dispatch(setIntendedDestination(location.pathname));
      navigate(ROUTES.LOGIN);
    }
  }, [data, loading, hasFetched, navigate, location.pathname, dispatch]);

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

  if (!data) {
    return null;
  }

  return children;
};

export default ProtectedRoute;
