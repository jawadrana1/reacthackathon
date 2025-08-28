import React, { useState, useEffect } from "react";
import {
  Box,
  Button,
  Container,
  Typography,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  TextField,
} from "@mui/material";
import { collection, getDocs, addDoc, updateDoc, deleteDoc, doc } from "firebase/firestore";
import { db, auth } from "../../firebase";


const InventoryControl = ({ branchId }) => {
  const [inventory, setInventory] = useState([]);
  const [open, setOpen] = useState(false);
  const [currentItem, setCurrentItem] = useState(null);
  const [form, setForm] = useState({ product: "", quantity: "" });

  // Fetch inventory for this branch
  const fetchInventory = async () => {
    try {
      const snap = await getDocs(collection(db, "branches", branchId, "inventory"));
      const items = snap.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
      setInventory(items);
    } catch (err) {
      console.error("Error fetching inventory:", err);
    }
  };

  useEffect(() => {
    if (branchId) fetchInventory();
  }, [branchId]);

  // Handle open modal
  const handleOpen = (item = null) => {
    if (item) {
      setCurrentItem(item);
      setForm({ product: item.product, quantity: item.quantity });
    } else {
      setCurrentItem(null);
      setForm({ product: "", quantity: "" });
    }
    setOpen(true);
  };

  const handleClose = () => setOpen(false);

  // Save new / update existing
  const handleSave = async () => {
    try {
      if (currentItem) {
        const ref = doc(db, "branches", branchId, "inventory", currentItem.id);
        await updateDoc(ref, { product: form.product, quantity: Number(form.quantity) });
      } else {
        await addDoc(collection(db, "branches", branchId, "inventory"), {
          product: form.product,
          quantity: Number(form.quantity),
        });
      }
      fetchInventory();
      handleClose();
    } catch (err) {
      console.error("Error saving inventory:", err);
    }
  };

  // Delete item
  const handleDelete = async (id) => {
    try {
      await deleteDoc(doc(db, "branches", branchId, "inventory", id));
      fetchInventory();
    } catch (err) {
      console.error("Error deleting inventory:", err);
    }
  };

  return (
    <Container maxWidth="lg">
      <Box sx={{ mt: 4, mb: 2, display: "flex", justifyContent: "space-between" }}>
        <Typography variant="h4" sx={{ color: "#3e1f1f" }}>
          Branch Inventory
        </Typography>
        <Button
          variant="contained"
          onClick={() => handleOpen()}
          sx={{ bgcolor: "#7a1f1f", "&:hover": { bgcolor: "#5c1a1a" } }}
        >
          Add Item
        </Button>
      </Box>

      <TableContainer component={Paper}>
        <Table>
          <TableHead sx={{ bgcolor: "#f3f3f3" }}>
            <TableRow>
              <TableCell>Product</TableCell>
              <TableCell>Quantity</TableCell>
              <TableCell align="right">Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {inventory.map((item) => (
              <TableRow key={item.id}>
                <TableCell>{item.product}</TableCell>
                <TableCell>{item.quantity}</TableCell>
                <TableCell align="right">
                  <Button
                    size="small"
                    onClick={() => handleOpen(item)}
                    sx={{ mr: 1, color: "#7a1f1f" }}
                  >
                    Edit
                  </Button>
                  <Button
                    size="small"
                    color="error"
                    onClick={() => handleDelete(item.id)}
                  >
                    Delete
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>

      {/* Modal */}
      <Dialog open={open} onClose={handleClose}>
        <DialogTitle>{currentItem ? "Edit Item" : "Add Item"}</DialogTitle>
        <DialogContent>
          <TextField
            margin="dense"
            label="Product Name"
            fullWidth
            value={form.product}
            onChange={(e) => setForm({ ...form, product: e.target.value })}
          />
          <TextField
            margin="dense"
            label="Quantity"
            type="number"
            fullWidth
            value={form.quantity}
            onChange={(e) => setForm({ ...form, quantity: e.target.value })}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={handleClose}>Cancel</Button>
          <Button
            onClick={handleSave}
            sx={{ bgcolor: "#7a1f1f", color: "white", "&:hover": { bgcolor: "#5c1a1a" } }}
          >
            {currentItem ? "Update" : "Save"}
          </Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
};

export default InventoryControl;
