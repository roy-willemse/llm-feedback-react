import LibraryBooksIcon from "@mui/icons-material/LibraryBooks";
import {
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
} from "@mui/material";
import { useLocation, useNavigate } from "react-router-dom";

import { ROUTES } from "../../constants/routes";

const NavigationMenu = () => {
  const navigate = useNavigate();
  const location = useLocation();

  return (
    <List sx={{ px: 2, py: 1 }}>
      <ListItem disablePadding>
        <ListItemButton
          selected={location.pathname === ROUTES.DOCUMENTS}
          onClick={() => navigate(ROUTES.DOCUMENTS)}
          sx={{ borderRadius: 2, mb: 1 }}
        >
          <ListItemIcon>
            <LibraryBooksIcon />
          </ListItemIcon>
          <ListItemText primary="Manage Document Libraries" />
        </ListItemButton>
      </ListItem>
    </List>
  );
};

export default NavigationMenu;
