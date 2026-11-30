import { useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import {
  Box,
  Typography,
  TextField,
  Button,
  Paper,
  InputAdornment,
  IconButton,
  Snackbar,
  Alert,
} from "@mui/material";
import { motion } from "framer-motion";
import Visibility from "@mui/icons-material/Visibility";
import VisibilityOff from "@mui/icons-material/VisibilityOff";

const TEXT_MAIN = "#0a0a0a";
const TEXT_MUTED = "#6e6e73";

const styles = {
  // 🔥 RICH, PURE WHITE BACKGROUND
  wrapper: {
    minHeight: "100vh",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    position: "relative",
    overflow: "hidden",
    // Starts as blinding pure white at the top, fading to a barely-there grey at the bottom for depth
    backgroundColor: "#111111",
    background: "radial-gradient(circle at 00% 0%,rgb(255, 255, 255) 2000%,rgb(29, 28, 28) 00%)",
  },

  // --- SUBTLE GREY REFRACTION SHADOWS ---
  // Since the background is pure white, these grey orbs provide the contrast
  // needed for the transparent glass to actually look like glass when it blurs them.
  ambientLeft: {
    position: "absolute",
    width: "5000px",
    height: "5000px",
    borderRadius: "500%",
    background: "radial-gradient(circle, rgba(6, 6, 6, 0.25) 0%, transparent 90%)",
    filter: "blur(90px)",
    top: "5%",
    left: "15%",
    pointerEvents: "none",
  },
  ambientRight: {
    position: "absolute",
    width: "600px",
    height: "600px",
    borderRadius: "50%",
    background: "radial-gradient(circle, rgba(180, 190, 205, 0.2) 0%, transparent 70%)",
    filter: "blur(60px)",
    bottom: "0%",
    right: "10%",
    pointerEvents: "none",
  },

  // 🔥 TRUE CLEAR GLASS PANEL
  card: {
    padding: "50px 45px",
    width: "100%",
    maxWidth: "420px",
    borderRadius: "24px",
    position: "relative",
    overflow: "hidden",
    
    // Dropped the white tint drastically. It's now almost completely clear.
    background: "rgba(231, 10, 10, 0.03)", 
    
    // The blur creates the glass distortion over the ambient grey orbs
    backdropFilter: "blur(35px)",
    WebkitBackdropFilter: "blur(35px)",
    
    // The crisp white rim is what defines the physical edge of the clear glass
    border: "2px solid rgba(245, 238, 238, 0.9)",
    
    // A slightly darker, very soft drop shadow to lift the clear glass off the white wall
    boxShadow: "0 90px 70px rgba(78, 76, 76, 0.88), inset 0 0 0 0px rgba(255, 255, 255, 0.3)",
    
    textAlign: "center",
    zIndex: 10,
  },

  // --- HOLLOW / CARVED INPUTS ---
  // Instead of making these white (which looks milky), they are now slightly dark
  // to look like empty space carved into the glass.
  inputField: {
    position: "relative",
    zIndex: 1,
    "& .MuiOutlinedInput-root": {
      borderRadius: "12px",
      background: "rgba(0, 0, 0, 0.02)", // Very faint grey carving
      border: "1px solid rgba(0, 0, 0, 0.08)",
      transition: "all 0.2s ease-in-out",

      "& fieldset": { border: "none" },

      "&:hover": {
        background: "rgba(0, 0, 0, 0.04)",
      },

      "&.Mui-focused": {
        background: "rgba(255, 255, 255, 0.8)", // Fills with light when active
        border: "1px solid rgba(0, 0, 0, 0.15)",
        boxShadow: "0 4px 12px rgba(0, 0, 0, 0.04)",
      },
    },

    "& .MuiInputBase-input": {
      color: TEXT_MAIN,
      padding: "15px 16px",
      fontWeight: 500,
      fontSize: "0.95rem",
      "&::placeholder": {
        color: TEXT_MUTED,
        opacity: 0.8,
      },
    },
  },

  // --- SOLID BLACK ANCHOR BUTTON ---
  actionButton: {
    position: "relative",
    zIndex: 1,
    marginTop: "24px",
    padding: "15px",
    borderRadius: "12px",
    background: "#050505", 
    color: "#ffffff",
    fontWeight: 600,
    fontSize: "1rem",
    textTransform: "none",
    boxShadow: "0 8px 20px rgba(0, 0, 0, 0.15)",
    transition: "all 0.3s ease",
    "&:hover": {
      background: "#1c1c1c",
      transform: "translateY(-2px)",
      boxShadow: "0 12px 25px rgba(0, 0, 0, 0.2)",
    },
    "&:active": {
      transform: "translateY(0)",
      boxShadow: "0 4px 10px rgba(0, 0, 0, 0.1)",
    }
  },
};

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await axios.post("http://localhost:8000/api/login", { email, password });
      localStorage.setItem("token", res.data.access_token);
      localStorage.setItem("role", res.data.role);
      localStorage.setItem("user_name", res.data.first_name);
      navigate("/portal");
    } catch {
      setError("Incorrect credentials. Please try again.");
    }
  };

  return (
    <Box sx={styles.wrapper}>
      {/* Background Ambience (Provides the contrast for the glass blur) */}
      <Box sx={styles.ambientLeft} />
      <Box sx={styles.ambientRight} />

      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: "easeOut" }}
      >
        <Paper elevation={0} sx={styles.card}>
          <Box sx={{ position: "relative", zIndex: 2 }}>
            <Box component="img" src="/zamralogo3.png" sx={{ width: 100, mb: 3 }} />

            <Typography
              variant="h4"
              sx={{
                color: TEXT_MAIN,
                fontWeight: 800,
                mb: 0.5,
                letterSpacing: "-1px",
              }}
            >
              Zamra
            </Typography>

            <Typography
              variant="subtitle2"
              sx={{
                color: TEXT_MUTED,
                fontWeight: 600,
                letterSpacing: "1.5px",
                mb: 4,
                textTransform: "uppercase",
                fontSize: "0.75rem",
              }}
            >
              Secure Portal
            </Typography>

            <form onSubmit={handleLogin}>
              <TextField
                fullWidth
                placeholder="Email address"
                sx={{ ...styles.inputField, mb: 3 }}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                autoComplete="off"
              />

              <TextField
                fullWidth
                type={showPassword ? "text" : "password"}
                placeholder="Password"
                sx={{ ...styles.inputField, mb: 2 }}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                InputProps={{
                  endAdornment: (
                    <InputAdornment position="end">
                      <IconButton
                        onClick={() => setShowPassword(!showPassword)}
                        sx={{ color: TEXT_MUTED, "&:hover": { color: TEXT_MAIN } }}
                        disableRipple
                      >
                        {showPassword ? <VisibilityOff fontSize="small" /> : <Visibility fontSize="small" />}
                      </IconButton>
                    </InputAdornment>
                  ),
                }}
              />

              <Button fullWidth type="submit" sx={styles.actionButton} disableElevation>
                Sign In
              </Button>
            </form>
          </Box>
        </Paper>
      </motion.div>

      <Snackbar open={!!error} autoHideDuration={4000} onClose={() => setError("")}>
        <Alert severity="error" variant="filled" sx={{ borderRadius: "10px" }}>
          {error}
        </Alert>
      </Snackbar>
    </Box>
  );
}