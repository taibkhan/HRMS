import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { 
  Box, Typography, Paper, Avatar, Stack, Button, Grid,
  Dialog, DialogContent, TextField, IconButton, Snackbar, Alert, Divider
} from "@mui/material";
import { motion } from "framer-motion";
import CloseIcon from "@mui/icons-material/Close";
import FingerprintIcon from '@mui/icons-material/Fingerprint';
import DescriptionIcon from '@mui/icons-material/Description';
import SearchIcon from '@mui/icons-material/Search';

const TEXT_MAIN = "#1A1A1A";
const TEXT_MUTED = "#737373";
const BLACK_ACCENT = "#111111";

const portalStyles = {
  // 🔥 SCROLLABLE PREMIUM CREAM BACKGROUND
  wrapper: {
    height: "100vh",       
    overflowY: "auto",     
    overflowX: "hidden",   
    position: "relative",
    backgroundColor: "#FDFBF7",
    background: "radial-gradient(circle at 50% 0%, #FDFBF7 0%, #EBE5DB 100%)",
    p: { xs: 2, md: 6 }
  },

  ambientLeft: {
    position: "fixed", 
    width: "600px",
    height: "600px",
    borderRadius: "50%",
    background: "radial-gradient(circle, rgba(180, 170, 155, 0.25) 0%, transparent 70%)",
    filter: "blur(50px)",
    top: "5%",
    left: "15%",
    pointerEvents: "none",
    zIndex: 0,
  },
  ambientRight: {
    position: "fixed",
    width: "600px",
    height: "600px",
    borderRadius: "50%",
    background: "radial-gradient(circle, rgba(190, 180, 165, 0.2) 0%, transparent 70%)",
    filter: "blur(60px)",
    bottom: "0%",
    right: "10%",
    pointerEvents: "none",
    zIndex: 0,
  },

  glassCard: {
    padding: { xs: "30px 20px", md: "40px 35px" },
    borderRadius: "24px",
    position: "relative",
    overflow: "hidden",
    background: "rgba(255, 255, 255, 0.03)", 
    backdropFilter: "blur(35px)",
    WebkitBackdropFilter: "blur(35px)",
    border: "1px solid rgba(255, 255, 255, 0.9)",
    boxShadow: "0 25px 60px rgba(0, 0, 0, 0.08), inset 0 0 0 1px rgba(255, 255, 255, 0.3)",
    zIndex: 2,
  },

  inputField: {
    position: "relative",
    zIndex: 3,
    "& .MuiOutlinedInput-root": {
      borderRadius: "12px",
      background: "rgba(0, 0, 0, 0.03)",
      border: "1px solid rgba(0, 0, 0, 0.08)",
      transition: "all 0.2s ease-in-out",
      "& fieldset": { border: "none" },
      "&:hover": { background: "rgba(0, 0, 0, 0.05)" },
      "&.Mui-focused": {
        background: "rgba(255, 255, 255, 0.8)",
        border: "1px solid rgba(0, 0, 0, 0.15)",
        boxShadow: "0 4px 12px rgba(0, 0, 0, 0.04)",
      },
    },
    "& .MuiInputBase-input": { 
      color: TEXT_MAIN, 
      padding: "15px 16px", 
      fontWeight: 500, 
      fontSize: "0.95rem", 
      "&::placeholder": { color: TEXT_MUTED, opacity: 0.8 } 
    },
  },

  actionButton: {
    position: "relative",
    zIndex: 3,
    padding: "12px 24px",
    borderRadius: "12px",
    background: BLACK_ACCENT, 
    color: "#ffffff",
    fontWeight: 600,
    fontSize: "0.95rem",
    textTransform: "none",
    boxShadow: "0 8px 20px rgba(0, 0, 0, 0.15)",
    transition: "all 0.3s ease",
    "&:hover": { 
      background: "#222222", 
      transform: "translateY(-2px)", 
      boxShadow: "0 12px 25px rgba(0, 0, 0, 0.2)" 
    },
    "&:active": { 
      transform: "translateY(0)", 
      boxShadow: "0 4px 10px rgba(0, 0, 0, 0.1)" 
    }
  },
};

const MotionBox = motion(Box);
const calculateDays = (start: string, end: string) => {
  const d1 = new Date(start); const d2 = new Date(end);
  return Math.ceil(Math.abs(d2.getTime() - d1.getTime()) / (1000 * 60 * 60 * 24)) + 1; 
};

export default function UnifiedPortal() {
  const navigate = useNavigate();
  const role = localStorage.getItem("role");
  const userName = localStorage.getItem("user_name");

  const [employees, setEmployees] = useState<any[]>([]);
  const [leaves, setLeaves] = useState<any[]>([]);
  const [myId, setMyId] = useState<number | null>(null);
  
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedProfile, setSelectedProfile] = useState<any | null>(null);
  
  const [status, setStatus] = useState<{msg: string, type: 'success' | 'error'} | null>(null);
  const [leaveFormOpen, setLeaveFormOpen] = useState(false);
  const [leaveData, setLeaveData] = useState({ start_date: "", end_date: "", reason: "" });

  const fetchPortalData = async () => {
    const token = localStorage.getItem("token");
    if (!token) return;
    try {
      const payload = JSON.parse(atob(token.split('.')[1]));
      setMyId(parseInt(payload.sub));
      const [empRes, leaveRes] = await Promise.all([
        axios.get("http://localhost:8000/api/employees", { headers: { Authorization: `Bearer ${token}` } }),
        axios.get("http://localhost:8000/api/leaves", { headers: { Authorization: `Bearer ${token}` } })
      ]);
      setEmployees(empRes.data); 
      setLeaves(leaveRes.data);
    } catch (error) { 
      console.error("Error loading portal data", error); 
    }
  };

  useEffect(() => {
    if (!role || !userName) { navigate("/"); return; }
    fetchPortalData();
  }, [navigate, role, userName]);

  const handleLogout = () => { localStorage.clear(); navigate("/"); };

  const myProfile = employees.find(emp => emp.id === myId);
  const myManager = employees.find(emp => emp.id === myProfile?.manager_id);
  const myTeam = employees.filter(emp => emp.manager_id === myId);

  const filteredSearch = employees.filter(emp => {
    const full = `${emp.first_name} ${emp.surname}`.toLowerCase();
    const query = searchQuery.toLowerCase();
    return query && (full.includes(query) || emp.designation?.toLowerCase().includes(query));
  });

  const myLeaves = leaves.filter(l => l.user_id === myId);
  const usedLeaves = myLeaves.filter(l => l.status === "approved").reduce((total, l) => total + calculateDays(l.start_date, l.end_date), 0);
  const leavesLeft = 24 - usedLeaves;
  const pendingRequests = leaves.filter(l => l.manager_id === myId && l.status === "pending");

  const handleLeaveSubmit = async () => {
    if (!leaveData.start_date || !leaveData.end_date || !leaveData.reason) { 
      setStatus({ msg: "Please fill all fields", type: "error" }); 
      return; 
    }
    try {
      const token = localStorage.getItem("token");
      await axios.post("http://localhost:8000/api/leaves", { user_id: myId, ...leaveData }, { headers: { Authorization: `Bearer ${token}` } });
      setStatus({ msg: "Leave submitted!", type: "success" }); 
      setLeaveFormOpen(false); 
      setLeaveData({ start_date: "", end_date: "", reason: "" }); 
      fetchPortalData();
    } catch (err) { 
      setStatus({ msg: "Failed to submit", type: "error" }); 
    }
  };

  const handleLeaveAction = async (leaveId: number, newStatus: string) => {
    try {
      const token = localStorage.getItem("token");
      await axios.put(`http://localhost:8000/api/leaves/${leaveId}`, { status: newStatus }, { headers: { Authorization: `Bearer ${token}` } });
      setStatus({ msg: `Request ${newStatus}`, type: "success" }); 
      fetchPortalData();
    } catch (err) { 
      setStatus({ msg: "Error updating status", type: "error" }); 
    }
  };

  return (
    <Box sx={portalStyles.wrapper}>
      <Box sx={portalStyles.ambientLeft} />
      <Box sx={portalStyles.ambientRight} />

      <Box sx={{ maxWidth: "1200px", mx: "auto", position: 'relative', zIndex: 10 }}>
        
        {/* HEADER */}
        <Box sx={{ mb: 6, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <Box>
            <Typography variant="h3" sx={{ fontWeight: 900, color: TEXT_MAIN, letterSpacing: "-1px" }}>Welcome, {userName}</Typography>
            <Typography variant="subtitle1" sx={{ color: TEXT_MUTED, fontWeight: 700, textTransform: "uppercase", letterSpacing: "1.5px" }}>Zamra {role === 'ic' ? 'Employee' : role} Portal</Typography>
          </Box>
          <Button 
            onClick={handleLogout} 
            sx={{ 
              ...portalStyles.actionButton, 
              background: 'transparent', 
              color: '#D9534F', 
              boxShadow: 'none', 
              border: '1px solid rgba(217,83,79,0.3)', 
              "&:hover": { background: 'rgba(217,83,79,0.05)', transform: 'none' } 
            }}
          >
            Logout
          </Button>
        </Box>

        {/* SEARCH BAR */}
        <Box sx={{ mb: 6, position: 'relative' }}>
          <TextField 
            fullWidth 
            placeholder="Search teammates by name or role..." 
            value={searchQuery} 
            onChange={(e) => setSearchQuery(e.target.value)} 
            sx={portalStyles.inputField} 
            InputProps={{ startAdornment: <SearchIcon sx={{ color: TEXT_MUTED, mr: 1 }} /> }} 
          />
          {searchQuery && (
            <Paper sx={{ ...portalStyles.glassCard, position: 'absolute', top: '105%', left: 0, right: 0, zIndex: 100, p: 1 }}>
              <Stack divider={<Divider sx={{ opacity: 0.2 }} />}>
                {filteredSearch.length > 0 ? filteredSearch.map(emp => (
                  <Box key={emp.id} onClick={() => { setSelectedProfile(emp); setSearchQuery(""); }} sx={{ p: 2, display: 'flex', justifyContent: 'space-between', alignItems: 'center', cursor: 'pointer', borderRadius: '12px', transition: '0.2s', "&:hover": { background: 'rgba(0,0,0,0.03)' } }}>
                    <Stack direction="row" spacing={2} alignItems="center">
                      <Avatar sx={{ bgcolor: BLACK_ACCENT, width: 35, height: 35 }}>{emp.first_name[0]}</Avatar>
                      <Box>
                        <Typography sx={{ fontWeight: 800, fontSize: '0.9rem', color: TEXT_MAIN }}>{emp.first_name} {emp.surname}</Typography>
                        <Typography variant="caption" sx={{ color: TEXT_MUTED }}>{emp.designation}</Typography>
                      </Box>
                    </Stack>
                    <Box sx={{ textAlign: 'right' }}>
                      <Typography variant="caption" sx={{ fontWeight: 800, color: TEXT_MUTED, display: 'block' }}>REPORTS TO</Typography>
                      <Typography variant="body2" sx={{ fontSize: '0.8rem', color: TEXT_MAIN }}>{employees.find(m => m.id === emp.manager_id)?.first_name || "CEO"}</Typography>
                    </Box>
                  </Box>
                )) : <Typography sx={{ p: 2, color: TEXT_MUTED, textAlign: 'center' }}>No crew members found.</Typography>}
              </Stack>
            </Paper>
          )}
        </Box>

        <Grid container spacing={4}>
          {/* ================= ADMIN ================= */}
          {role === "admin" && (
            <MotionBox initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} sx={{ width: '100%' }}>
              <Grid container spacing={3}>
                <Grid size={{ xs: 12, md: 4 }}>
                  <Paper sx={{ ...portalStyles.glassCard, textAlign: "center" }}>
                    <Typography variant="h2" sx={{ color: TEXT_MAIN, fontWeight: 900 }}>{employees.length}</Typography>
                    <Typography variant="body1" sx={{ color: TEXT_MUTED, fontWeight: 600 }}>Total Workforce</Typography>
                  </Paper>
                </Grid>
                <Grid size={{ xs: 12, md: 4 }}>
                  <Paper sx={{ ...portalStyles.glassCard, textAlign: "center", cursor: "pointer", transition: "0.3s", "&:hover": { transform: "translateY(-4px)" } }} onClick={() => navigate("/dashboard")}>
                    <Typography variant="h5" sx={{ color: TEXT_MAIN, fontWeight: 800, mt: 2 }}>Open Dashboard ➔</Typography>
                  </Paper>
                </Grid>
              </Grid>
            </MotionBox>
          )}

          {/* ================= MANAGER ================= */}
          {role === "manager" && (
            <MotionBox initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} sx={{ width: '100%', display: 'flex', gap: 4, flexDirection: { xs: 'column', md: 'row' } }}>
              <Box sx={{ flex: 1 }}>
                <Typography variant="h6" sx={{ fontWeight: 800, mb: 3, color: TEXT_MAIN, letterSpacing: "-0.5px" }}>Team Roster</Typography>
                <Stack spacing={2}>
                  {myTeam.map((emp) => (
                    <Paper key={emp.id} sx={{ ...portalStyles.glassCard, p: 2, display: 'flex', alignItems: 'center', gap: 2 }}>
                      <Avatar sx={{ bgcolor: BLACK_ACCENT, color: "#fff" }}>{emp.first_name?.charAt(0)}</Avatar>
                      <Box>
                        <Typography variant="subtitle2" sx={{ fontWeight: 800, color: TEXT_MAIN }}>{emp.first_name} {emp.surname}</Typography>
                        <Typography variant="caption" sx={{ color: TEXT_MUTED }}>{emp.designation}</Typography>
                      </Box>
                    </Paper>
                  ))}
                </Stack>
              </Box>
              <Box sx={{ flex: 1.5 }}>
                <Typography variant="h6" sx={{ fontWeight: 800, mb: 3, color: TEXT_MAIN, letterSpacing: "-0.5px" }}>Pending Approvals (Direct)</Typography>
                <Stack spacing={2}>
                  {pendingRequests.length === 0 ? (
                    <Paper sx={{ ...portalStyles.glassCard, textAlign: "center", color: TEXT_MUTED }}>No team requests pending.</Paper>
                  ) : (
                    pendingRequests.map(req => { 
                      const requestingEmp = employees.find(e => e.id === req.user_id); 
                      return (
                        <Paper key={req.id} sx={portalStyles.glassCard}>
                          <Typography variant="subtitle1" sx={{ fontWeight: 800, color: TEXT_MAIN }}>
                            {requestingEmp?.first_name} {requestingEmp?.surname}
                          </Typography>
                          <Typography variant="body2" sx={{ color: TEXT_MUTED, mb: 3 }}>
                            {req.start_date} to {req.end_date} • {calculateDays(req.start_date, req.end_date)} Days
                          </Typography>
                          <Stack direction="row" spacing={2}>
                            <Button sx={{ ...portalStyles.actionButton, flex: 1 }} onClick={() => handleLeaveAction(req.id, 'approved')}>Approve</Button>
                            <Button sx={{ ...portalStyles.actionButton, background: 'transparent', color: TEXT_MAIN, border: '1px solid rgba(0,0,0,0.2)', boxShadow: 'none', flex: 1 }} onClick={() => handleLeaveAction(req.id, 'rejected')}>Reject</Button>
                          </Stack>
                        </Paper>
                      )
                    })
                  )}
                </Stack>
              </Box>
            </MotionBox>
          )}

          {/* ================= EMPLOYEE / IC ================= */}
          {role === "ic" && (
            <MotionBox initial={{ opacity: 0, scale: 0.98 }} animate={{ opacity: 1, scale: 1 }} sx={{ width: '100%' }}>
              <Grid container spacing={4}>
                <Grid size={{ xs: 12, md: 4 }}>
                  <Stack spacing={4}>
                    <Paper sx={{ ...portalStyles.glassCard, textAlign: 'center' }}>
                      <Avatar sx={{ width: 90, height: 90, bgcolor: BLACK_ACCENT, mx: 'auto', mb: 2, fontSize: '2rem' }}>{userName?.charAt(0)}</Avatar>
                      <Typography variant="h5" sx={{ fontWeight: 900, color: TEXT_MAIN }}>{userName}</Typography>
                      <Typography variant="caption" sx={{ color: TEXT_MUTED, fontWeight: 800, letterSpacing: 2 }}>{myProfile?.designation?.toUpperCase()}</Typography>
                      <Divider sx={{ my: 3, opacity: 0.2 }} />
                      <DetailRow label="Manager" value={myManager ? `${myManager.first_name} ${myManager.surname}` : "N/A"} />
                      <DetailRow label="Leave Balance" value={`${leavesLeft} / 24 Days`} />
                      <Button fullWidth onClick={() => setLeaveFormOpen(true)} sx={{ ...portalStyles.actionButton, mt: 3 }}>Request leave</Button>
                    </Paper>

                    <Box>
                      <Typography variant="h6" sx={{ fontWeight: 800, mb: 2, px: 1, color: TEXT_MAIN, letterSpacing: "-0.5px" }}>Recent Leaves</Typography>
                      <Stack spacing={2}>
                        {myLeaves.slice(0, 3).map(l => (
                          <Paper key={l.id} sx={{ ...portalStyles.glassCard, p: 2, borderLeft: `4px solid ${l.status === 'approved' ? BLACK_ACCENT : 'rgba(0,0,0,0.2)'}` }}>
                            <Typography variant="caption" sx={{ fontWeight: 800, color: TEXT_MAIN }}>{l.start_date}</Typography>
                            <Typography variant="caption" sx={{ color: TEXT_MUTED, display: 'block' }}>{l.status.toUpperCase()}</Typography>
                          </Paper>
                        ))}
                      </Stack>
                    </Box>
                  </Stack>
                </Grid>

                <Grid size={{ xs: 12, md: 8 }}>
                  <Stack spacing={4}>
                    <Paper sx={portalStyles.glassCard}>
                      <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 4 }}>
                        <FingerprintIcon sx={{ color: TEXT_MAIN }} />
                        <Typography variant="h6" sx={{ fontWeight: 800, color: TEXT_MAIN, letterSpacing: "-0.5px" }}>Personal Vault</Typography>
                      </Stack>
                      <Grid container spacing={4}>
                        <Grid size={{ xs: 12, sm: 6 }}><DetailItem label="Official Email" value={myProfile?.email} /></Grid>
                        <Grid size={{ xs: 12, sm: 6 }}><DetailItem label="Mobile Number" value={myProfile?.mobile_number} /></Grid>
                        <Grid size={{ xs: 12, sm: 6 }}><DetailItem label="Joining Date" value={myProfile?.date_of_joining} /></Grid>
                        <Grid size={{ xs: 12, sm: 6 }}><DetailItem label="Base Location" value={myProfile?.location} /></Grid>
                      </Grid>
                    </Paper>

                    <Paper sx={portalStyles.glassCard}>
                      <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 4 }}>
                        <DescriptionIcon sx={{ color: TEXT_MAIN }} />
                        <Typography variant="h6" sx={{ fontWeight: 800, color: TEXT_MAIN, letterSpacing: "-0.5px" }}>Compliance & Documents</Typography>
                      </Stack>
                      <Grid container spacing={3}>
                        <Grid size={{ xs: 12, sm: 6 }}>
                          <Box sx={{ p: 3, borderRadius: '16px', background: 'rgba(0,0,0,0.02)', border: '1px solid rgba(0,0,0,0.05)' }}>
                            <Typography variant="caption" sx={{ color: TEXT_MUTED, fontWeight: 700 }}>PASSPORT ID</Typography>
                            <Typography variant="body1" sx={{ fontWeight: 800, color: TEXT_MAIN }}>{myProfile?.passport_id}</Typography>
                            <Typography variant="caption" sx={{ color: '#D9534F', fontWeight: 600 }}>Expires: {myProfile?.passport_expiry}</Typography>
                          </Box>
                        </Grid>
                        <Grid size={{ xs: 12, sm: 6 }}>
                          <Box sx={{ p: 3, borderRadius: '16px', background: 'rgba(0,0,0,0.02)', border: '1px solid rgba(0,0,0,0.05)' }}>
                            <Typography variant="caption" sx={{ color: TEXT_MUTED, fontWeight: 700 }}>RESIDENCY VISA ID</Typography>
                            <Typography variant="body1" sx={{ fontWeight: 800, color: TEXT_MAIN }}>{myProfile?.visa_id}</Typography>
                            <Typography variant="caption" sx={{ color: '#D9534F', fontWeight: 600 }}>Expires: {myProfile?.visa_expiry}</Typography>
                          </Box>
                        </Grid>
                      </Grid>
                      <Button sx={{ ...portalStyles.actionButton, mt: 4, background: 'transparent', color: TEXT_MAIN, border: '1px solid rgba(0,0,0,0.2)', boxShadow: 'none' }}>
                        Upload Renewed Document
                      </Button>
                    </Paper>
                  </Stack>
                </Grid>
              </Grid>
            </MotionBox>
          )}
        </Grid>
      </Box>

      {/* --- PROFILE DETAIL MODAL (SEARCH RESULTS) --- */}
      <Dialog open={!!selectedProfile} onClose={() => setSelectedProfile(null)} PaperProps={{ sx: { ...portalStyles.glassCard, p: 1, minWidth: { xs: "90vw", sm: "500px" } } }}>
        {selectedProfile && (
          <>
            <Box sx={{ p: 2, display: "flex", justifyContent: "space-between", alignItems: "flex-start", borderBottom: `1px solid rgba(0,0,0,0.1)` }}>
              <Stack direction="row" spacing={3} alignItems="center">
                <Avatar sx={{ width: 64, height: 64, bgcolor: BLACK_ACCENT, color: "#fff", fontWeight: 800, fontSize: "1.4rem" }}>
                  {selectedProfile.first_name[0]}{(selectedProfile.surname && selectedProfile.surname[0]) || ""}
                </Avatar>
                <Box>
                  <Typography variant="h5" sx={{ fontWeight: 800, color: TEXT_MAIN, letterSpacing: "-0.5px" }}>
                    {selectedProfile.first_name} {selectedProfile.surname}
                  </Typography>
                  <Typography variant="subtitle2" sx={{ color: TEXT_MUTED, fontWeight: 700, mt: 0.5 }}>
                    {selectedProfile.designation}
                  </Typography>
                </Box>
              </Stack>
              <IconButton onClick={() => setSelectedProfile(null)} size="small">
                <CloseIcon fontSize="small" sx={{ color: TEXT_MAIN }} />
              </IconButton>
            </Box>
            <DialogContent sx={{ mt: 2 }}>
              <Grid container spacing={4}>
                <Grid size={{ xs: 12, sm: 6 }}><DetailItem label="Official Email" value={selectedProfile.email} /></Grid>
                <Grid size={{ xs: 12, sm: 6 }}><DetailItem label="Mobile Number" value={selectedProfile.mobile_number} /></Grid>
                <Grid size={{ xs: 12, sm: 6 }}><DetailItem label="Base Location" value={selectedProfile.location} /></Grid>
                <Grid size={{ xs: 12, sm: 6 }}><DetailItem label="Reports To" value={employees.find(m => m.id === selectedProfile.manager_id)?.first_name || "CEO"} /></Grid>
                <Grid size={{ xs: 12, sm: 6 }}><DetailItem label="Member Since" value={selectedProfile.date_of_joining} /></Grid>
              </Grid>
            </DialogContent>
          </>
        )}
      </Dialog>

      {/* --- LEAVE MODAL --- */}
      <Dialog open={leaveFormOpen} onClose={() => setLeaveFormOpen(false)} PaperProps={{ sx: { ...portalStyles.glassCard, p: 2, minWidth: "400px" } }}>
        <Box sx={{ mb: 3, display: "flex", justifyContent: "space-between", alignItems: 'center' }}>
          <Typography variant="h6" sx={{ fontWeight: 800, color: TEXT_MAIN, letterSpacing: "-0.5px" }}>Request Leave</Typography>
          <IconButton onClick={() => setLeaveFormOpen(false)}><CloseIcon sx={{ color: TEXT_MAIN }} /></IconButton>
        </Box>
        <DialogContent sx={{ p: 0 }}>
          <Stack spacing={3}>
            <TextField type="date" label="Start Date" InputLabelProps={{ shrink: true }} fullWidth sx={portalStyles.inputField} onChange={(e) => setLeaveData({...leaveData, start_date: e.target.value})} />
            <TextField type="date" label="End Date" InputLabelProps={{ shrink: true }} fullWidth sx={portalStyles.inputField} onChange={(e) => setLeaveData({...leaveData, end_date: e.target.value})} />
            <TextField label="Reason" multiline rows={3} fullWidth sx={portalStyles.inputField} onChange={(e) => setLeaveData({...leaveData, reason: e.target.value})} />
            <Button onClick={handleLeaveSubmit} sx={{ ...portalStyles.actionButton, mt: 2 }}>Submit Request</Button>
          </Stack>
        </DialogContent>
      </Dialog>
      <Snackbar open={!!status} autoHideDuration={4000} onClose={() => setStatus(null)}>
        <Alert severity={status?.type} variant="filled" sx={{ borderRadius: "10px", fontWeight: 600 }}>{status?.msg}</Alert>
      </Snackbar>
    </Box>
  );
}

// --- FORMATTED DATA BLOCKS FOR HIGH READABILITY ---

const DetailRow = ({ label, value }: any) => (
  <Box sx={{ 
    display: 'flex', 
    justifyContent: 'space-between', 
    alignItems: 'center', 
    py: 1.8, 
    borderBottom: '1px solid rgba(0,0,0,0.06)' 
  }}>
    <Typography variant="body2" sx={{ color: "#5A6A75", fontWeight: 800 }}>
      {label}
    </Typography>
    <Typography variant="body1" sx={{ fontWeight: 800, color: "#0a0a0a" }}>
      {value || "—"}
    </Typography>
  </Box>
);

const DetailItem = ({ label, value }: { label: string, value: any }) => (
  <Box sx={{ 
    p: 2, 
    bgcolor: "rgba(255, 255, 255, 0.6)", 
    borderRadius: "12px", 
    border: "1px solid rgba(0,0,0,0.04)", 
    boxShadow: "0 2px 8px rgba(0,0,0,0.02), inset 0 2px 4px rgba(255,255,255,0.8)", 
    transition: "all 0.2s ease", 
    "&:hover": { bgcolor: "rgba(255, 255, 255, 0.9)" } 
  }}>
    <Typography variant="caption" sx={{ 
      color: "#5A6A75", 
      fontWeight: 800, 
      textTransform: 'uppercase', 
      letterSpacing: '1px', 
      display: "block", 
      mb: 0.5 
    }}>
      {label}
    </Typography>
    <Typography variant="body1" sx={{ 
      fontWeight: 800, 
      color: "#0a0a0a", 
      fontSize: "1.05rem" 
    }}>
      {value || "—"}
    </Typography>
  </Box>
);