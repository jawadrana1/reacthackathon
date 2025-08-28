// src/Screens/User/UserDashboard.jsx
import React, { useState } from "react";
import {
  AppBar,
  Toolbar,
  Typography,
  IconButton,
  Drawer,
  List,
  ListItem,
  ListItemText,
  Box,
  CssBaseline,
  Divider,
} from "@mui/material";
import MenuIcon from "@mui/icons-material/Menu";
import { useNavigate } from "react-router-dom";
import { signOut } from "firebase/auth";
import { auth } from "../../firebase";

const drawerWidth = 240;

const UserDashboard = () => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const navigate = useNavigate();

  const handleDrawerToggle = () => {
    setMobileOpen(!mobileOpen);
  };

  const handleLogout = async () => {
    await signOut(auth);
    navigate("/login");
  };

  const drawer = (
    <div style={{ backgroundColor: "#2B2B2B", height: "100%", color: "#F5E6C4" }}>
      <Toolbar>
        <Typography variant="h6" sx={{ color: "#F5E6C4" }}>
          User Menu
        </Typography>
      </Toolbar>
      <Divider sx={{ backgroundColor: "#7B1E21" }} />
      <List>
        <ListItem button onClick={() => navigate("/user/products")}>
          <ListItemText primary="Products" />
        </ListItem>
        <ListItem button onClick={() => navigate("/user/order")}>
          <ListItemText primary="Place Order" />
        </ListItem>
        <ListItem button onClick={() => navigate("/user/review")}>
          <ListItemText primary="Reviews" />
        </ListItem>
      </List>
    </div>
  );

  return (
    <Box sx={{ display: "flex" }}>
      <CssBaseline />
      <AppBar
        position="fixed"
        sx={{
          width: { sm: `calc(100% - ${drawerWidth}px)` },
          ml: { sm: `${drawerWidth}px` },
          backgroundColor: "#7B1E21",
        }}
      >
        <Toolbar>
          <IconButton
            color="inherit"
            edge="start"
            onClick={handleDrawerToggle}
            sx={{ mr: 2, display: { sm: "none" } }}
          >
            <MenuIcon />
          </IconButton>
          <Typography variant="h6" sx={{ flexGrow: 1 }}>
            Welcome, User
          </Typography>
          <Typography
            variant="button"
            onClick={handleLogout}
            sx={{ cursor: "pointer" }}
          >
            Logout
          </Typography>
        </Toolbar>
      </AppBar>

      <Box
        component="nav"
        sx={{ width: { sm: drawerWidth }, flexShrink: { sm: 0 } }}
      >
        <Drawer
          variant="temporary"
          open={mobileOpen}
          onClose={handleDrawerToggle}
          ModalProps={{ keepMounted: true }}
          sx={{
            display: { xs: "block", sm: "none" },
            "& .MuiDrawer-paper": {
              boxSizing: "border-box",
              width: drawerWidth,
            },
          }}
        >
          {drawer}
        </Drawer>
        <Drawer
          variant="permanent"
          sx={{
            display: { xs: "none", sm: "block" },
            "& .MuiDrawer-paper": {
              boxSizing: "border-box",
              width: drawerWidth,
            },
          }}
          open
        >
          {drawer}
        </Drawer>
      </Box>

      <Box
        component="main"
        sx={{
          flexGrow: 1,
          p: 3,
          backgroundColor: "#1C1C1C",
          minHeight: "100vh",
        }}
      >
        <Toolbar />
        <Typography
          variant="h4"
          sx={{ color: "#F5E6C4", mb: 2, fontWeight: "bold" }}
        >
          Dashboard
        </Typography>
        <Box
          sx={{
            display: "flex",
            flexWrap: "wrap",
            gap: 2,
          }}
        >
          {/* Example Card */}
          <Box
            sx={{
              flex: "1 1 250px",
              p: 2,
              borderRadius: 2,
              backgroundColor: "#7B1E21",
              color: "#F5E6C4",
            }}
          >
            <Typography variant="h6">Total Orders</Typography>
            <Typography variant="h4">25</Typography>
          </Box>
          <Box
            sx={{
              flex: "1 1 250px",
              p: 2,
              borderRadius: 2,
              backgroundColor: "#7B1E21",
              color: "#F5E6C4",
            }}
          >
            <Typography variant="h6">Pending Reviews</Typography>
            <Typography variant="h4">5</Typography>
          </Box>
        </Box>
      </Box>
    </Box>
  );
};

export default UserDashboard;
