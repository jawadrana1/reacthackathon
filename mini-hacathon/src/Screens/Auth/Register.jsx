import React, { useState } from "react";
import { TextField, Button, Typography, Box, Paper, MenuItem } from "@mui/material";
import { createUserWithEmailAndPassword, updateProfile } from "firebase/auth";
import { auth } from "../../firebase";
import Swal from "sweetalert2";
import { useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import { setUser } from "../../store/authSlice";
import "../../styles/auth.css";

const Register = () => {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("user"); 
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const handleRegister = async (e) => {
    e.preventDefault();
    try {
      const userCred = await createUserWithEmailAndPassword(auth, email, password);
      await updateProfile(userCred.user, { displayName: name });

      dispatch(setUser({
        uid: userCred.user.uid,
        email: userCred.user.email,
        displayName: name,
        role: role,
      }));

      Swal.fire({
        icon: "success",
        title: "Account Created 🎉",
        text: `Welcome ${name}!`,
      });

      if (role === "admin") navigate("/admin/dashboard");
      else if (role === "manager") navigate("/manager/dashboard");
      else navigate("/user/dashboard");

    } catch (error) {
      Swal.fire({
        icon: "error",
        title: "Registration Failed",
        text: error.message,
      });
    }
  };

  return (
    <Box sx={{
      minHeight: "100vh",
      display: "flex",
      justifyContent: "center",
      alignItems: "center",
      background: "linear-gradient(135deg, #108fb2ff, #12b3beff)", // Dark red/maroon background
      p: 2,
    }}>
      <Paper elevation={8} sx={{
        p: 4,
        maxWidth: 400,
        width: "100%",
        borderRadius: 3,
        boxShadow: "0 8px 20px rgba(0,0,0,0.5)",
        background: "linear-gradient(to bottom right, #1aaabaff, #13b8caff)", // Slightly lighter gradient box
        color: "#fff"
      }}>
        <Typography variant="h4" align="center" sx={{
          fontWeight: "bold",
          mb: 3,
          color: "#ffd700" // gold-ish title
        }}>
          Create Account
        </Typography>

        <form onSubmit={handleRegister}>
          <TextField
            fullWidth
            label="Full Name"
            margin="normal"
            value={name}
            onChange={(e) => setName(e.target.value)}
            InputLabelProps={{ style: { color: "#fff" } }}
            InputProps={{ style: { color: "#fff" } }}
            sx={{ "& .MuiOutlinedInput-root": { borderRadius: 2, backgroundColor: "rgba(255,255,255,0.1)", color: "#fff" } }}
          />
          <TextField
            fullWidth
            label="Email Address"
            margin="normal"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            InputLabelProps={{ style: { color: "#fff" } }}
            InputProps={{ style: { color: "#fff" } }}
            sx={{ "& .MuiOutlinedInput-root": { borderRadius: 2, backgroundColor: "rgba(255,255,255,0.1)", color: "#fff" } }}
          />
          <TextField
            fullWidth
            type="password"
            label="Password"
            margin="normal"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            InputLabelProps={{ style: { color: "#fff" } }}
            InputProps={{ style: { color: "#fff" } }}
            sx={{ "& .MuiOutlinedInput-root": { borderRadius: 2, backgroundColor: "rgba(255,255,255,0.1)", color: "#fff" } }}
          />
          <TextField
            select
            fullWidth
            label="Select Role"
            margin="normal"
            value={role}
            onChange={(e) => setRole(e.target.value)}
            InputLabelProps={{ style: { color: "#fff" } }}
            SelectProps={{ style: { color: "#fff" } }}
            sx={{ "& .MuiOutlinedInput-root": { borderRadius: 2, backgroundColor: "rgba(255,255,255,0.1)" } }}
          >
            <MenuItem value="user">User</MenuItem>
            <MenuItem value="manager">Manager</MenuItem>
            <MenuItem value="admin">Admin</MenuItem>
          </TextField>

          <Button type="submit" fullWidth variant="contained" sx={{
            mt: 2,
            py: 1.5,
            borderRadius: 3,
            background: "linear-gradient(90deg, #8b0000, #5d1a1a)",
            fontWeight: "bold",
            textTransform: "none",
            color: "#fff",
            "&:hover": { background: "linear-gradient(90deg, #5d1a1a, #8b0000)" },
          }}>
            Register
          </Button>
        </form>

        <Typography align="center" sx={{ mt: 2, color: "#ffd700" }}>
          Already have an account?{" "}
          <span className="auth-link" onClick={() => navigate("/login")} style={{ cursor: "pointer", fontWeight: "bold" }}>
            Login
          </span>
        </Typography>
      </Paper>
    </Box>
  );
};

export default Register;
