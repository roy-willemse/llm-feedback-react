import {
  Alert,
  AlertTitle,
  Box,
  Button,
  Container,
  Paper,
  TextField,
  Typography,
} from "@mui/material";
import { useState } from "react";
import { useNavigate } from "react-router-dom";

import Header from "../components/Header";
import { ROUTES } from "../constants/routes";
import { useAppDispatch, useAppSelector } from "../store/hooks";
import {
  loginUser,
  clearIntendedDestination,
  clearError,
} from "../store/userSlice";

const Login = () => {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const { loading, intendedDestination, error } = useAppSelector(
    (state) => state.user
  );

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    dispatch(clearError());
    dispatch(loginUser({ username, password })).then((result) => {
      if (result.meta.requestStatus === "fulfilled") {
        const redirectPath = intendedDestination ?? ROUTES.HOME;
        dispatch(clearIntendedDestination());
        navigate(redirectPath);
      }
    });
  };

  return (
    <Box
      sx={{
        bgcolor: "background.default",
        minHeight: "100vh",
        width: "100%",
      }}
    >
      <Container maxWidth="sm">
        <Box
          sx={{
            minHeight: "100vh",
            display: "flex",
            flexDirection: "column",
            justifyContent: "center",
            alignItems: "center",
          }}
        >
          <Paper
            elevation={8}
            sx={{
              padding: 6,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              width: "100%",
              borderRadius: 3,
              boxShadow: "0 8px 32px rgba(0, 0, 0, 0.1)",
            }}
          >
            <Header />
            <Typography
              variant="body1"
              sx={{
                mt: 2,
                mb: 3,
                color: "text.secondary",
              }}
            >
              Please enter your credentials to sign in.
            </Typography>
            <Box
              component="form"
              onSubmit={handleSubmit}
              sx={{ width: "100%" }}
            >
              {error && (
                <Alert
                  severity="error"
                  sx={{
                    mt: 1,
                    mb: 1,
                    width: "100%",
                  }}
                >
                  <AlertTitle>Login Failed</AlertTitle>
                  {error}
                </Alert>
              )}
              <TextField
                margin="normal"
                required
                fullWidth
                id="username"
                label="Username"
                name="username"
                autoFocus
                value={username}
                onChange={(e) => setUsername(e.target.value)}
              />
              <TextField
                margin="normal"
                required
                fullWidth
                name="password"
                label="Password"
                type="password"
                id="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
              <Button
                type="submit"
                fullWidth
                variant="contained"
                loading={loading}
                sx={{ mt: 3, mb: 2 }}
              >
                Sign In
              </Button>
            </Box>
          </Paper>
        </Box>
      </Container>
    </Box>
  );
};

export default Login;
