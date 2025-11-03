import type { RouteObject } from "react-router-dom";

import { ROUTES } from "./constants/routes";
import Chat from "./pages/Chat";
import Documents from "./pages/Documents";
import Home from "./pages/Home";
import Login from "./pages/Login";
import NotFound from "./pages/NotFound";

// Route definitions
export const routes: RouteObject[] = [
  {
    path: ROUTES.HOME,
    element: <Home />,
  },
  {
    path: ROUTES.CHAT,
    element: <Chat />,
  },
  {
    path: ROUTES.DOCUMENTS,
    element: <Documents />,
  },
  {
    path: ROUTES.LOGIN,
    element: <Login />,
  },
  {
    path: "*",
    element: <NotFound />,
  },
];
