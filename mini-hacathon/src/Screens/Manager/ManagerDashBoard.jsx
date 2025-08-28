// src/Screens/Manager/ManagerDashboard.jsx
import React, { useState, useEffect } from "react";
import {
  Box,
  AppBar,
  Toolbar,
  Typography,
  IconButton,
  Drawer,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  CssBaseline,
  Divider,
  Grid,
  Paper,
  Button
} from "@mui/material";
import MenuIcon from "@mui/icons-material/Menu";
import DashboardIcon from "@mui/icons-material/Dashboard";
import InventoryIcon from "@mui/icons-material/Inventory";
import PeopleIcon from "@mui/icons-material/People";
import RateReviewIcon from "@mui/icons-material/RateReview";
import StoreIcon from "@mui/icons-material/Store";
import ExitToAppIcon from "@mui/icons-material/ExitToApp";
import { useNavigate, Outlet } from "react-router-dom";   // ✅ Outlet import kiya
import { auth, db } from "../../firebase";
import Swal from "sweetalert2";
import { collection, getDocs } from "firebase/firestore";

const drawerWidth = 240;

const ManagerDashboard = () => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [stats, setStats] = useState({
    products: 0,
    inventory: 0,
    employees: 0,
    reviews: 0,
  });

  const navigate = useNavigate();

  const handleDrawerToggle = () => setMobileOpen(!mobileOpen);

  const fetchStats = async () => {
    try {
      const productsSnap = await getDocs(collection(db, "products"));
      const inventorySnap = await getDocs(collection(db, "branches"));
      const employeesSnap = await getDocs(collection(db, "employees"));
      const reviewsSnap = await getDocs(collection(db, "reviews"));

      setStats({
        products: productsSnap.size,
        inventory: inventorySnap.size,
        employees: employeesSnap.size,
        reviews: reviewsSnap.size,
      });
    } catch (err) {
      console.log(err);
    }
  };

  useEffect(() => {
    fetchStats();
  }, []);

  const handleLogout = async () => {
    const result = await Swal.fire({
      title: "Are you sure?",
      text: "Do you want to logout?",
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Yes, logout",
    });
    if (result.isConfirmed) {
      await auth.signOut();
      navigate("/login");
    }
  };

  const menuItems = [
    { text: "Global Products", icon: <StoreIcon />, path: "/manager/products" },
    { text: "Inventory", icon: <InventoryIcon />, path: "/manager/inventory" },
    { text: "Employees", icon: <PeopleIcon />, path: "/manager/employees" },
    { text: "Reviews", icon: <RateReviewIcon />, path: "/manager/reviews" },
  ];

  const drawer = (
    <Box sx={{ backgroundColor: "#5D001E", height: "100%", color: "#fff" }}>
      <Toolbar>
        <Typography variant="h6" noWrap>Manager Panel</Typography>
      </Toolbar>
      <Divider />
      <List>
        {menuItems.map((item) => (
          <ListItem
            button
            key={item.text}
            onClick={() => navigate(item.path)}
            sx={{ "&:hover": { backgroundColor: "#8B0000" } }}
          >
            <ListItemIcon sx={{ color: "#fff" }}>{item.icon}</ListItemIcon>
            <ListItemText primary={item.text} />
          </ListItem>
        ))}
      </List>
    </Box>
  );

  return (
    <Box sx={{ display: "flex" }}>
      <CssBaseline />
      <AppBar
        position="fixed"
        sx={{
          width: { sm: `calc(100% - ${drawerWidth}px)` },
          ml: { sm: `${drawerWidth}px` },
          backgroundColor: "#5D001E",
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
          <Typography variant="h6" sx={{ flexGrow: 1 }}>Manager Dashboard</Typography>
          <Button color="inherit" onClick={handleLogout} startIcon={<ExitToAppIcon />}>
            Logout
          </Button>
        </Toolbar>
      </AppBar>

      <Box component="nav" sx={{ width: { sm: drawerWidth }, flexShrink: { sm: 0 } }}>
        <Drawer
          variant="temporary"
          open={mobileOpen}
          onClose={handleDrawerToggle}
          ModalProps={{ keepMounted: true }}
          sx={{
            display: { xs: "block", sm: "none" },
            "& .MuiDrawer-paper": { width: drawerWidth, boxSizing: "border-box" },
          }}
        >
          {drawer}
        </Drawer>
        <Drawer
          variant="permanent"
          sx={{
            display: { xs: "none", sm: "block" },
            "& .MuiDrawer-paper": { width: drawerWidth, boxSizing: "border-box" },
          }}
          open
        >
          {drawer}
        </Drawer>
      </Box>

      <Box
        component="main"
        sx={{ flexGrow: 1, p: 3, width: { sm: `calc(100% - ${drawerWidth}px)` } }}
      >
        <Toolbar />
        
        {/* ✅ Default Stats */}
        <Typography variant="h4" gutterBottom>Welcome, Manager!</Typography>
        <Grid container spacing={3}>
          {Object.keys(stats).map((key, index) => (
            <Grid item xs={12} sm={6} md={3} key={key}>
              <Paper
                sx={{
                  p: 2,
                  backgroundColor: ["#8B0000", "#A0002C", "#B22222", "#C04040"][index],
                  color: "#fff",
                  textAlign: "center",
                }}
              >
                <Typography variant="h6" sx={{ textTransform: "capitalize" }}>
                  {key}
                </Typography>
                <Typography variant="h4">{stats[key]}</Typography>
              </Paper>
            </Grid>
          ))}
        </Grid>

        {/* ✅ Nested pages render honge yahan */}
        <Outlet />
      </Box>
    </Box>
  );
};

export default ManagerDashboard;
