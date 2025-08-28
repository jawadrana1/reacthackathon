import React, { useEffect, useState } from "react";
import {
  Box,
  Drawer,
  IconButton,
  List,
  ListItem,
  ListItemText,
  AppBar,
  Toolbar,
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
import { Menu, Edit, Delete, Logout } from "@mui/icons-material";
import { collection, addDoc, getDocs, deleteDoc, doc, updateDoc } from "firebase/firestore";
import { db, auth } from "../../firebase";
import Swal from "sweetalert2";
import { useNavigate } from "react-router-dom";

const BranchManagement = () => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [branches, setBranches] = useState([]);
  const [openModal, setOpenModal] = useState(false);
  const [branchName, setBranchName] = useState("");
  const [branchLocation, setBranchLocation] = useState("");
  const [managerId, setManagerId] = useState("");
  const [editingId, setEditingId] = useState(null);
  const navigate = useNavigate();

  const drawerWidth = 240;

  const toggleDrawer = () => setMobileOpen(!mobileOpen);

  const fetchBranches = async () => {
    const branchCol = collection(db, "branches");
    const branchSnapshot = await getDocs(branchCol);
    const branchList = branchSnapshot.docs.map((doc, index) => ({
      id: doc.id,
      serial: index + 1,
      ...doc.data(),
    }));
    setBranches(branchList);
  };

  useEffect(() => {
    fetchBranches();
  }, []);

  const handleAddOrEditBranch = async () => {
    if (!branchName || !branchLocation || !managerId) {
      Swal.fire("Error", "Please fill all fields", "error");
      return;
    }

    try {
      if (editingId) {
        const docRef = doc(db, "branches", editingId);
        await updateDoc(docRef, {
          name: branchName,
          location: branchLocation,
          managerId: managerId,
        });
        Swal.fire("Success", "Branch updated!", "success");
      } else {
        await addDoc(collection(db, "branches"), {
          name: branchName,
          location: branchLocation,
          managerId: managerId,
        });
        Swal.fire("Success", "Branch added!", "success");
      }
      setOpenModal(false);
      setBranchName("");
      setBranchLocation("");
      setManagerId("");
      setEditingId(null);
      fetchBranches();
    } catch (error) {
      Swal.fire("Error", error.message, "error");
    }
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
      await deleteDoc(doc(db, "branches", id));
      Swal.fire("Deleted!", "Branch has been deleted.", "success");
      fetchBranches();
    }
  };

  const handleEdit = (branch) => {
    setBranchName(branch.name);
    setBranchLocation(branch.location);
    setManagerId(branch.managerId);
    setEditingId(branch.id);
    setOpenModal(true);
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
    <Box sx={{ bgcolor: "#4b1c1c", height: "100%", color: "#fff" }}>
      <Typography variant="h6" sx={{ p: 2, textAlign: "center" }}>
        Admin Panel
      </Typography>
      <List>
        <ListItem button onClick={() => navigate("/admin/dashboard")}>
          <ListItemText primary="Dashboard" />
        </ListItem>
        <ListItem button onClick={() => navigate("/admin/branches")}>
          <ListItemText primary="Branches" />
        </ListItem>
        <ListItem button onClick={() => navigate("/admin/products")}>
          <ListItemText primary="Products" />
        </ListItem>
        <ListItem button onClick={() => navigate("/admin/inventory")}>
          <ListItemText primary="Inventory" />
        </ListItem>
        <ListItem button onClick={() => navigate("/admin/employees")}>
          <ListItemText primary="Employees" />
        </ListItem>
        <ListItem button onClick={() => navigate("/admin/offers")}>
          <ListItemText primary="Offers" />
        </ListItem>
      </List>
    </Box>
  );

  return (
    <Box sx={{ display: "flex" }}>
      <AppBar position="fixed" sx={{ ml: { sm: `${drawerWidth}px` }, bgcolor: "#7a1f1f" }}>
        <Toolbar>
          <IconButton
            color="inherit"
            edge="start"
            sx={{ mr: 2, display: { sm: "none" } }}
            onClick={toggleDrawer}
          >
            <Menu />
          </IconButton>
          <Typography variant="h6" noWrap component="div" sx={{ flexGrow: 1 }}>
            Branch Management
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
            "& .MuiDrawer-paper": { boxSizing: "border-box", width: drawerWidth },
          }}
        >
          {drawer}
        </Drawer>

        <Drawer
          variant="permanent"
          sx={{
            display: { xs: "none", sm: "block" },
            "& .MuiDrawer-paper": { boxSizing: "border-box", width: drawerWidth },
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
          width: { sm: `calc(100% - ${drawerWidth}px)` },
          mt: 8,
        }}
      >
        <Typography variant="h5" sx={{ mb: 2 }}>
          Branch List
        </Typography>

        <Button
          variant="contained"
          sx={{ mb: 2, bgcolor: "#7a1f1f", "&:hover": { bgcolor: "#5c1a1a" } }}
          onClick={() => setOpenModal(true)}
        >
          {editingId ? "Update Branch" : "Add Branch"}
        </Button>

        <Paper>
          <Table>
            <TableHead sx={{ bgcolor: "#4b1c1c", "& th": { color: "#fff" } }}>
              <TableRow>
                <TableCell>ID</TableCell>
                <TableCell>Name</TableCell>
                <TableCell>Location</TableCell>
                <TableCell>Manager ID</TableCell>
                <TableCell>Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {branches.map((branch) => (
                <TableRow key={branch.id}>
                  <TableCell>{branch.serial}</TableCell>
                  <TableCell>{branch.name}</TableCell>
                  <TableCell>{branch.location}</TableCell>
                  <TableCell>{branch.managerId}</TableCell>
                  <TableCell>
                    <IconButton color="primary" onClick={() => handleEdit(branch)}>
                      <Edit />
                    </IconButton>
                    <IconButton color="error" onClick={() => handleDelete(branch.id)}>
                      <Delete />
                    </IconButton>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Paper>

        <Modal open={openModal} onClose={() => { setOpenModal(false); setEditingId(null); }}>
          <Paper
            sx={{
              position: "absolute",
              top: "50%",
              left: "50%",
              transform: "translate(-50%, -50%)",
              width: 400,
              p: 4,
              borderRadius: 3,
              bgcolor: "#f3e9f0",
            }}
          >
            <Typography variant="h6" sx={{ mb: 2 }}>
              {editingId ? "Update Branch" : "Add Branch"}
            </Typography>
            <TextField
              fullWidth
              label="Branch Name"
              value={branchName}
              onChange={(e) => setBranchName(e.target.value)}
              sx={{ mb: 2 }}
            />
            <TextField
              fullWidth
              label="Location"
              value={branchLocation}
              onChange={(e) => setBranchLocation(e.target.value)}
              sx={{ mb: 2 }}
            />
            <TextField
              fullWidth
              label="Manager ID"
              value={managerId}
              onChange={(e) => setManagerId(e.target.value)}
              sx={{ mb: 2 }}
            />
            <Button
              fullWidth
              variant="contained"
              sx={{ bgcolor: "#7a1f1f", "&:hover": { bgcolor: "#5c1a1a" } }}
              onClick={handleAddOrEditBranch}
            >
              {editingId ? "Update Branch" : "Add Branch"}
            </Button>
          </Paper>
        </Modal>
      </Box>
    </Box>
  );
};

export default BranchManagement;
