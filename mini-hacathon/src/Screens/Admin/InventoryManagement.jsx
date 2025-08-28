import React, { useState, useEffect } from "react";
import {
  Box,
  Drawer,
  List,
  ListItem,
  ListItemText,
  AppBar,
  Toolbar,
  IconButton,
  Typography,
  Button,
  Paper,
  Table,
  TableHead,
  TableRow,
  TableCell,
  TableBody,
  Modal,
  TextField,
} from "@mui/material";
import { Menu as MenuIcon, Edit, Delete, Logout } from "@mui/icons-material";
import { collection, getDocs, addDoc, updateDoc, deleteDoc, doc } from "firebase/firestore";
import { db, auth } from "../../firebase";
import Swal from "sweetalert2";
import { useNavigate } from "react-router-dom";

const drawerWidth = 240;

const InventoryControl = ({ branchId }) => {
  const navigate = useNavigate();
  const [inventory, setInventory] = useState([]);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [openModal, setOpenModal] = useState(false);
  const [productName, setProductName] = useState("");
  const [stock, setStock] = useState("");
  const [editingId, setEditingId] = useState(null);

  const toggleDrawer = () => setMobileOpen(!mobileOpen);

  // fetch inventory for manager's branch
  const fetchInventory = async () => {
    if (!branchId) return;
    const snapshot = await getDocs(collection(db, "branches", branchId, "inventory"));
    const data = snapshot.docs.map((doc, index) => ({
      id: doc.id,
      serial: index + 1,
      ...doc.data(),
    }));
    setInventory(data);
  };

  useEffect(() => {
    fetchInventory();
  }, [branchId]);

  // add / update
  const handleAddOrEditInventory = async () => {
    if (!productName || !stock) {
      Swal.fire("Error", "Please fill all fields", "error");
      return;
    }
    try {
      if (editingId) {
        await updateDoc(doc(db, "branches", branchId, "inventory", editingId), {
          productName,
          stock: Number(stock),
        });
        Swal.fire("Success", "Inventory updated!", "success");
      } else {
        await addDoc(collection(db, "branches", branchId, "inventory"), {
          productName,
          stock: Number(stock),
        });
        Swal.fire("Success", "Inventory added!", "success");
      }
      setOpenModal(false);
      setProductName("");
      setStock("");
      setEditingId(null);
      fetchInventory();
    } catch (error) {
      Swal.fire("Error", error.message, "error");
    }
  };

  const handleEdit = (item) => {
    setProductName(item.productName);
    setStock(item.stock);
    setEditingId(item.id);
    setOpenModal(true);
  };

  const handleDelete = async (id) => {
    const confirm = await Swal.fire({
      title: "Are you sure?",
      text: "You won't be able to revert this!",
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Yes, delete it!",
    });

    if (confirm.isConfirmed) {
      await deleteDoc(doc(db, "branches", branchId, "inventory", id));
      fetchInventory();
      Swal.fire("Deleted!", "Inventory item has been deleted.", "success");
    }
  };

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

  const drawer = (
    <Box sx={{ width: drawerWidth, bgcolor: "#3e1f1f", height: "100vh", color: "#fff" }}>
      <Typography variant="h6" sx={{ p: 2, textAlign: "center" }}>
        Manager Panel
      </Typography>
      <List>
        <ListItem button onClick={() => navigate("/manager/dashboard")}>
          <ListItemText primary="Dashboard" />
        </ListItem>
        <ListItem button onClick={() => navigate("/manager/products")}>
          <ListItemText primary="Products" />
        </ListItem>
        <ListItem button onClick={() => navigate("/manager/inventory")}>
          <ListItemText primary="Inventory" />
        </ListItem>
        <ListItem button onClick={() => navigate("/manager/employees")}>
          <ListItemText primary="Employees" />
        </ListItem>
        <ListItem button onClick={() => navigate("/manager/reviews")}>
          <ListItemText primary="Reviews" />
        </ListItem>
      </List>
    </Box>
  );

  return (
    <Box sx={{ display: "flex" }}>
      <AppBar position="fixed" sx={{ ml: { sm: drawerWidth }, bgcolor: "#5c1a1a" }}>
        <Toolbar>
          <IconButton
            color="inherit"
            edge="start"
            onClick={toggleDrawer}
            sx={{ mr: 2, display: { sm: "none" } }}
          >
            <MenuIcon />
          </IconButton>
          <Typography variant="h6" sx={{ flexGrow: 1 }}>
            Inventory Control
          </Typography>
          <IconButton color="inherit" onClick={handleLogout}>
            <Logout />
          </IconButton>
        </Toolbar>
      </AppBar>

      <Box component="nav" sx={{ width: { sm: drawerWidth }, flexShrink: { sm: 0 } }}>
        <Drawer
          variant="temporary"
          open={mobileOpen}
          onClose={toggleDrawer}
          ModalProps={{ keepMounted: true }}
          sx={{
            display: { xs: "block", sm: "none" },
            "& .MuiDrawer-paper": { width: drawerWidth, bgcolor: "#3e1f1f", color: "#fff" },
          }}
        >
          {drawer}
        </Drawer>
        <Drawer
          variant="permanent"
          sx={{
            display: { xs: "none", sm: "block" },
            "& .MuiDrawer-paper": { width: drawerWidth, bgcolor: "#3e1f1f", color: "#fff" },
          }}
          open
        >
          {drawer}
        </Drawer>
      </Box>

      <Box
        component="main"
        sx={{ flexGrow: 1, p: 3, width: { sm: `calc(100% - ${drawerWidth}px)` }, mt: 8 }}
      >
        <Button
          variant="contained"
          sx={{ mb: 2, bgcolor: "#7a1f1f", "&:hover": { bgcolor: "#5c1a1a" } }}
          onClick={() => setOpenModal(true)}
        >
          {editingId ? "Update Inventory" : "Add Inventory"}
        </Button>

        <Paper sx={{ overflowX: "auto" }}>
          <Typography variant="h6" sx={{ p: 2, bgcolor: "#4b1c1c", color: "#fff" }}>
            Inventory List
          </Typography>
          <Table>
            <TableHead sx={{ bgcolor: "#7a1f1f" }}>
              <TableRow>
                <TableCell sx={{ color: "#fff" }}>ID</TableCell>
                <TableCell sx={{ color: "#fff" }}>Product Name</TableCell>
                <TableCell sx={{ color: "#fff" }}>Stock</TableCell>
                <TableCell sx={{ color: "#fff" }}>Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {inventory.map((item) => (
                <TableRow key={item.id}>
                  <TableCell>{item.serial}</TableCell>
                  <TableCell>{item.productName}</TableCell>
                  <TableCell>{item.stock}</TableCell>
                  <TableCell>
                    <IconButton color="primary" onClick={() => handleEdit(item)}>
                      <Edit />
                    </IconButton>
                    <IconButton color="error" onClick={() => handleDelete(item.id)}>
                      <Delete />
                    </IconButton>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Paper>

        <Modal open={openModal} onClose={() => { setOpenModal(false); setEditingId(null); }}>
          <Box
            sx={{
              position: "absolute",
              top: "50%",
              left: "50%",
              transform: "translate(-50%, -50%)",
              width: 400,
              bgcolor: "#fff",
              borderRadius: 3,
              boxShadow: 24,
              p: 4,
            }}
          >
            <Typography variant="h6" mb={2}>
              {editingId ? "Update Inventory" : "Add Inventory"}
            </Typography>
            <TextField
              fullWidth
              label="Product Name"
              value={productName}
              onChange={(e) => setProductName(e.target.value)}
              margin="normal"
            />
            <TextField
              fullWidth
              label="Stock"
              type="number"
              value={stock}
              onChange={(e) => setStock(e.target.value)}
              margin="normal"
            />
            <Button
              fullWidth
              variant="contained"
              sx={{ mt: 2, bgcolor: "#7a1f1f", "&:hover": { bgcolor: "#5c1a1a" } }}
              onClick={handleAddOrEditInventory}
            >
              {editingId ? "Update Inventory" : "Add Inventory"}
            </Button>
          </Box>
        </Modal>
      </Box>
    </Box>
  );
};

export default InventoryControl;
