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
  Button,
} from "@mui/material";
import MenuIcon from "@mui/icons-material/Menu";
import DashboardIcon from "@mui/icons-material/Dashboard";
import StoreIcon from "@mui/icons-material/Store";
import InventoryIcon from "@mui/icons-material/Inventory";
import PeopleIcon from "@mui/icons-material/People";
import LocalOfferIcon from "@mui/icons-material/LocalOffer";
import ExitToAppIcon from "@mui/icons-material/ExitToApp";
import { useNavigate } from "react-router-dom";
import { auth, db } from "../../firebase";
import Swal from "sweetalert2";
import { collection, getDocs } from "firebase/firestore";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts";

const drawerWidth = 240;

const AdminDashboard = () => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [stats, setStats] = useState({
    branches: 0,
    products: 0,
    orders: 0,
    offers: 0,
  });
  const [chartData, setChartData] = useState([]);
  const navigate = useNavigate();

  const handleDrawerToggle = () => {
    setMobileOpen(!mobileOpen);
  };

  // Fetch counts from Firestore
  const fetchCounts = async () => {
    try {
      const branchesSnap = await getDocs(collection(db, "branches"));
      const productsSnap = await getDocs(collection(db, "products"));
      const offersSnap = await getDocs(collection(db, "offers"));
      // Orders collection example
      const ordersSnap = await getDocs(collection(db, "orders"));

      setStats({
        branches: branchesSnap.size,
        products: productsSnap.size,
        orders: ordersSnap.size,
        offers: offersSnap.size,
      });

      // Prepare chart data
      setChartData([
        { name: "Branches", count: branchesSnap.size },
        { name: "Products", count: productsSnap.size },
        { name: "Orders", count: ordersSnap.size },
        { name: "Offers", count: offersSnap.size },
      ]);
    } catch (err) {
      console.log(err);
    }
  };

  useEffect(() => {
    fetchCounts();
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
    { text: "Dashboard", icon: <DashboardIcon />, path: "/admin/dashboard" },
    { text: "Branches", icon: <StoreIcon />, path: "/admin/branches" },
    { text: "Products", icon: <InventoryIcon />, path: "/admin/products" },
    { text: "Inventory", icon: <InventoryIcon />, path: "/admin/inventory" },
    { text: "Employees", icon: <PeopleIcon />, path: "/admin/employees" },
    { text: "Offers", icon: <LocalOfferIcon />, path: "/admin/offers" },
  ];

  const drawer = (
    <Box sx={{ backgroundColor: "#5D001E", height: "100%", color: "#fff" }}>
      <Toolbar>
        <Typography variant="h6" noWrap>
          Admin Panel
        </Typography>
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
      <Divider />
      <List>
        <ListItem button onClick={handleLogout}>
          <ListItemIcon sx={{ color: "#fff" }}>
            <ExitToAppIcon />
          </ListItemIcon>
          <ListItemText primary="Logout" />
        </ListItem>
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
          <Typography variant="h6" noWrap component="div">
            Admin Dashboard
          </Typography>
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
        <Typography variant="h4" gutterBottom>
          Welcome, Admin!
        </Typography>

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

        <Box sx={{ mt: 4 }}>
          <Typography variant="h6" gutterBottom>
            Overview
          </Typography>
          <Paper sx={{ p: 2, height: 300 }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <XAxis dataKey="name" stroke="#5D001E" />
                <YAxis stroke="#5D001E" />
                <Tooltip />
                <Bar dataKey="count" fill="#8B0000" barSize={40} />
              </BarChart>
            </ResponsiveContainer>
          </Paper>
        </Box>

        <Box sx={{ mt: 4 }}>
          <Typography variant="h6">Quick Actions</Typography>
          <Button
            variant="contained"
            sx={{ mt: 2, mr: 2, backgroundColor: "#5D001E", "&:hover": { backgroundColor: "#8B0000" } }}
            onClick={() => navigate("/admin/branches")}
          >
            Manage Branches
          </Button>
          <Button
            variant="contained"
            sx={{ mt: 2, mr: 2, backgroundColor: "#5D001E", "&:hover": { backgroundColor: "#8B0000" } }}
            onClick={() => navigate("/admin/products")}
          >
            Manage Products
          </Button>
          <Button
            variant="contained"
            sx={{ mt: 2, mr: 2, backgroundColor: "#5D001E", "&:hover": { backgroundColor: "#8B0000" } }}
            onClick={() => navigate("/admin/offers")}
          >
            Manage Offers
          </Button>
        </Box>
      </Box>
    </Box>
  );
};

export default AdminDashboard;
