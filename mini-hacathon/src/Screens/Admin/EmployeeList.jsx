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

const EmployeeList = () => {
  const navigate = useNavigate();
  const [employees, setEmployees] = useState([]);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [openModal, setOpenModal] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [contact, setContact] = useState("");
  const [editingId, setEditingId] = useState(null);

  const toggleDrawer = () => setMobileOpen(!mobileOpen);

  const fetchEmployees = async () => {
    const snapshot = await getDocs(collection(db, "employees"));
    const data = snapshot.docs.map((doc, index) => ({
      id: doc.id,
      serial: index + 1,
      ...doc.data(),
    }));
    setEmployees(data);
  };

  useEffect(() => {
    fetchEmployees();
  }, []);

  const handleAddOrEditEmployee = async () => {
    if (!name || !email || !contact) {
      Swal.fire("Error", "Please fill all fields", "error");
      return;
    }

    try {
      if (editingId) {
        await updateDoc(doc(db, "employees", editingId), { name, email, contact });
        Swal.fire("Success", "Employee updated!", "success");
      } else {
        await addDoc(collection(db, "employees"), { name, email, contact });
        Swal.fire("Success", "Employee added!", "success");
      }
      setOpenModal(false);
      setName("");
      setEmail("");
      setContact("");
      setEditingId(null);
      fetchEmployees();
    } catch (error) {
      Swal.fire("Error", error.message, "error");
    }
  };

  const handleEdit = (emp) => {
    setName(emp.name);
    setEmail(emp.email);
    setContact(emp.contact);
    setEditingId(emp.id);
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
      await deleteDoc(doc(db, "employees", id));
      fetchEmployees();
      Swal.fire("Deleted!", "Employee has been deleted.", "success");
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
            Employee Management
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
          {editingId ? "Update Employee" : "Add Employee"}
        </Button>

        <Paper sx={{ overflowX: "auto" }}>
          <Typography variant="h6" sx={{ p: 2, bgcolor: "#4b1c1c", color: "#fff" }}>
            Employee List
          </Typography>
          <Table>
            <TableHead sx={{ bgcolor: "#7a1f1f" }}>
              <TableRow>
                <TableCell sx={{ color: "#fff" }}>ID</TableCell>
                <TableCell sx={{ color: "#fff" }}>Name</TableCell>
                <TableCell sx={{ color: "#fff" }}>Email</TableCell>
                <TableCell sx={{ color: "#fff" }}>Contact</TableCell>
                <TableCell sx={{ color: "#fff" }}>Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {employees.map((emp) => (
                <TableRow key={emp.id}>
                  <TableCell>{emp.serial}</TableCell>
                  <TableCell>{emp.name}</TableCell>
                  <TableCell>{emp.email}</TableCell>
                  <TableCell>{emp.contact}</TableCell>
                  <TableCell>
                    <IconButton color="primary" onClick={() => handleEdit(emp)}>
                      <Edit />
                    </IconButton>
                    <IconButton color="error" onClick={() => handleDelete(emp.id)}>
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
              {editingId ? "Update Employee" : "Add Employee"}
            </Typography>
            <TextField
              fullWidth
              label="Name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              margin="normal"
            />
            <TextField
              fullWidth
              label="Email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              margin="normal"
            />
            <TextField
              fullWidth
              label="Contact"
              value={contact}
              onChange={(e) => setContact(e.target.value)}
              margin="normal"
            />
            <Button
              fullWidth
              variant="contained"
              sx={{ mt: 2, bgcolor: "#7a1f1f", "&:hover": { bgcolor: "#5c1a1a" } }}
              onClick={handleAddOrEditEmployee}
            >
              {editingId ? "Update Employee" : "Add Employee"}
            </Button>
          </Box>
        </Modal>
      </Box>
    </Box>
  );
};

export default EmployeeList;
