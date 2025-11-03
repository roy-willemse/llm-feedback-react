import { LightMode, DarkMode } from "@mui/icons-material";
import { Button, Tooltip } from "@mui/material";
import { useDispatch, useSelector } from "react-redux";

import type { RootState } from "../../store";
import { toggleTheme } from "../../store/themeSlice";

const ThemeToggle = () => {
  const dispatch = useDispatch();
  const themeMode = useSelector((state: RootState) => state.theme.mode);

  const handleToggleTheme = () => {
    dispatch(toggleTheme());
  };

  return (
    <Tooltip
      title={`Switch to ${themeMode === "light" ? "dark" : "light"} mode`}
    >
      <Button
        onClick={handleToggleTheme}
        color="inherit"
        variant="outlined"
        sx={{
          minWidth: "auto",
          width: 40,
          height: 40,
          padding: 0,
          borderRadius: "50%",
          borderColor: "divider",
          color: "text.primary",
          "&:hover": {
            borderColor: "text.primary",
            backgroundColor: "action.hover",
          },
        }}
      >
        {themeMode === "light" ? <DarkMode /> : <LightMode />}
      </Button>
    </Tooltip>
  );
};

export default ThemeToggle;
