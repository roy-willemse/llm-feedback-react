import { GlobalStyles } from "@mui/material";
import CssBaseline from "@mui/material/CssBaseline";
import { ThemeProvider } from "@mui/material/styles";
import { useSelector } from "react-redux";
import { Routes, Route } from "react-router-dom";

import LoginRedirect from "./components/LoginRedirect";
import ProtectedRoute from "./components/ProtectedRoute";
import { useAppInitialization } from "./hooks/useAppInitialization";
import { routes } from "./routes";
import type { RootState } from "./store";
import { lightTheme, darkTheme } from "./theme";

const App = () => {
  const loginRoute = routes.find((r) => r.path === "/login");
  const protectedRoutes = routes.filter((route) => route.path !== "/login");
  const themeMode = useSelector((state: RootState) => state.theme.mode);

  useAppInitialization();

  const currentTheme = themeMode === "light" ? lightTheme : darkTheme;

  return (
    <>
      <CssBaseline />
      <GlobalStyles
        styles={{
          html: {
            height: "100%",
            width: "100%",
            overflow: "hidden",
          },
          body: {
            height: "100%",
            width: "100%",
            overflow: "hidden",
          },
          "#root": {
            height: "100%",
            width: "100%",
          },
        }}
      />
      <ThemeProvider theme={currentTheme}>
        <Routes>
          <Route
            path="/login"
            element={<LoginRedirect>{loginRoute?.element}</LoginRedirect>}
          />
          <Route
            path="/*"
            element={
              <ProtectedRoute>
                <Routes>
                  {protectedRoutes.map((route) => (
                    <Route
                      key={route.path}
                      path={route.path}
                      element={route.element}
                    />
                  ))}
                </Routes>
              </ProtectedRoute>
            }
          />
        </Routes>
      </ThemeProvider>
    </>
  );
};

export default App;
