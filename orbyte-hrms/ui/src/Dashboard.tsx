import { useState, useEffect, useMemo } from "react";
import axios from "axios";
import { 
  Box, Typography, Button, Stack, Dialog, DialogContent, 
  TextField, IconButton, Snackbar, Alert,
  Grid, Paper, Avatar, Chip, Divider, Skeleton, MenuItem 
} from "@mui/material"; 
import { motion } from "framer-motion";
import PersonAddIcon from "@mui/icons-material/PersonAdd";
import LogoutIcon from "@mui/icons-material/Logout";
import CloseIcon from "@mui/icons-material/Close";
import BadgeIcon from '@mui/icons-material/Badge'; 
import RefreshIcon from '@mui/icons-material/Refresh';
import EmailIcon from '@mui/icons-material/Email';
import PhoneIcon from '@mui/icons-material/Phone';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete'; 

import { PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid } from 'recharts';

const MotionBox = motion(Box);
const MotionPaper = motion(Paper); 

const TEXT_MAIN = "#1A1A1A";
const TEXT_MUTED = "#737373";
const BLACK_ACCENT = "#111111";
const CHART_COLORS = ['#111111', '#555555', '#888888', '#bbbbbb', '#e0e0e0'];

const dashStyles = {
  wrapper: {
    height: "100vh",       
    overflowY: "auto",     
    overflowX: "hidden",
    display: "flex",
    flexDirection: "column",
    position: "relative",
    backgroundColor: "#FDFBF7",
    background: "radial-gradient(circle at 50% 0%, #FDFBF7 0%, #EBE5DB 100%)",
    p: { xs: 2, md: 4 }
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
  actionButton: {
    padding: "10px 20px",
    borderRadius: "10px",
    background: BLACK_ACCENT, 
    color: "#ffffff",
    fontWeight: 600,
    fontSize: "0.95rem",
    textTransform: "none",
    boxShadow: "0 8px 20px rgba(0, 0, 0, 0.15)",
    transition: "all 0.3s ease",
    "&:hover": { background: "#222222", transform: "translateY(-2px)", boxShadow: "0 12px 25px rgba(0, 0, 0, 0.2)" },
    "&:active": { transform: "translateY(0)", boxShadow: "0 4px 10px rgba(0, 0, 0, 0.1)" }
  }
};

export default function Dashboard() {
  const [openForm, setOpenForm] = useState(false);
  const [employees, setEmployees] = useState<any[]>([]); 
  const [loading, setLoading] = useState(true);
  const [visibleCount, setVisibleCount] = useState(3);
  const [selectedEmployee, setSelectedEmployee] = useState<any | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [editFormData, setEditFormData] = useState<any>(null);

  const initialFormState = {
    first_name: "", surname: "", email: "", mobile_number: "",
    nationality: "", gender: "", location: "", date_of_birth: "", date_of_joining: "",
    passport_id: "", passport_expiry: "", visa_id: "", visa_expiry: "",
    designation: "", reporting_manager: "", role: "ic", manager_id: "" 
  };
  
  const [formData, setFormData] = useState(initialFormState);
  const [status, setStatus] = useState<{msg: string, type: 'success' | 'error'} | null>(null);

  const fetchEmployees = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem("token");
      const response = await axios.get("http://localhost:8000/api/employees", { headers: { "Authorization": `Bearer ${token}` } });
      setEmployees(response.data);
    } catch (err) { console.error("Fetch error", err); } finally { setLoading(false); }
  };

  useEffect(() => { fetchEmployees(); }, []);

  const availableManagers = useMemo(() => employees.filter(emp => emp.role === 'manager' || emp.role === 'admin'), [employees]);

  const nationalityData = useMemo(() => {
    const counts = employees.reduce((acc: any, emp) => { const nat = emp.nationality ? emp.nationality.trim().toUpperCase() : "UNKNOWN"; acc[nat] = (acc[nat] || 0) + 1; return acc; }, {});
    return Object.keys(counts).map(key => ({ name: key, value: counts[key] }));
  }, [employees]);

  const designationData = useMemo(() => {
    const counts = employees.reduce((acc: any, emp) => { const des = emp.designation ? emp.designation.trim() : "Unassigned"; acc[des] = (acc[des] || 0) + 1; return acc; }, {});
    return Object.keys(counts).map(key => ({ name: key, value: counts[key] }));
  }, [employees]);

  const genderData = useMemo(() => {
    const counts = employees.reduce((acc: any, emp) => { const gen = emp.gender ? emp.gender.trim() : "Unspecified"; acc[gen] = (acc[gen] || 0) + 1; return acc; }, {});
    return Object.keys(counts).map(key => ({ name: key, value: counts[key] }));
  }, [employees]);

  const locationData = useMemo(() => {
    const counts = employees.reduce((acc: any, emp) => { const loc = emp.location ? emp.location.trim() : "Unassigned"; acc[loc] = (acc[loc] || 0) + 1; return acc; }, {});
    return Object.keys(counts).map(key => ({ name: key, value: counts[key] }));
  }, [employees]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => { setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value })); };
  const handleEditInputChange = (e: React.ChangeEvent<HTMLInputElement>) => { setEditFormData((prev: any) => ({ ...prev, [e.target.name]: e.target.value })); };

  const handleRegister = async () => {
    const { email, first_name, passport_id, visa_id, mobile_number, role } = formData;
    if (!first_name || !email || !passport_id || !visa_id || !mobile_number || !role) { setStatus({ msg: "Please fill in all required fields marked with *", type: "error" }); return; }
    try {
      setStatus(null); const token = localStorage.getItem("token");
      const payload = { ...formData, manager_id: formData.manager_id === "" ? null : parseInt(formData.manager_id as string) };
      const response = await axios.post("http://localhost:8000/api/employees", payload, { headers: { "Content-Type": "application/json", "Authorization": `Bearer ${token}` } });
      if (response.status === 201 || response.status === 200) { setStatus({ msg: "Employee registered successfully", type: "success" }); setOpenForm(false); setFormData(initialFormState); fetchEmployees(); }
    } catch (err: any) { setStatus({ msg: err.response?.data?.detail || "System Error: Data Rejected", type: "error" }); }
  };

  const handleUpdate = async () => {
    const { email, first_name, passport_id, visa_id, mobile_number, role } = editFormData;
    if (!first_name || !email || !passport_id || !visa_id || !mobile_number || !role) { setStatus({ msg: "Please fill in all required fields", type: "error" }); return; }
    try {
      setStatus(null); const token = localStorage.getItem("token");
      const payload = { ...editFormData, manager_id: editFormData.manager_id === "" ? null : parseInt(editFormData.manager_id as string) };
      const response = await axios.put(`http://localhost:8000/api/employees/${editFormData.id}`, payload, { headers: { "Content-Type": "application/json", "Authorization": `Bearer ${token}` } });
      if (response.status === 200) { setStatus({ msg: "Employee updated successfully", type: "success" }); setIsEditing(false); setSelectedEmployee(response.data); fetchEmployees(); }
    } catch (err: any) { setStatus({ msg: err.response?.data?.detail || "System Error: Update Failed", type: "error" }); }
  };

  const handleDelete = async (id: number) => {
    if (!window.confirm("Are you sure you want to permanently delete this employee record?")) return;
    try {
      const token = localStorage.getItem("token");
      await axios.delete(`http://localhost:8000/api/employees/${id}`, { headers: { "Authorization": `Bearer ${token}` } });
      setStatus({ msg: "Employee record deleted", type: "success" }); setSelectedEmployee(null); fetchEmployees(); 
    } catch (err: any) { setStatus({ msg: "System Error: Could not delete employee", type: "error" }); }
  };

  const logout = () => { localStorage.removeItem("token"); window.location.href = "/"; };
  const getInitials = (first: string, last: string) => `${first?.charAt(0) || ""}${last?.charAt(0) || ""}`.toUpperCase();

  const tooltipStyle: React.CSSProperties = {
    background: "rgba(255, 255, 255, 0.6)", backdropFilter: "blur(35px)", WebkitBackdropFilter: "blur(35px)",
    borderRadius: "12px", color: TEXT_MAIN, fontWeight: 600, border: "1px solid rgba(255, 255, 255, 0.9)", boxShadow: "0 15px 35px rgba(0, 0, 0, 0.05)"
  };

  return (
    <Box sx={dashStyles.wrapper}>
      <Box sx={dashStyles.ambientLeft} />
      <Box sx={dashStyles.ambientRight} />

      <MotionBox initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ duration: 0.6 }} sx={{ width: "100%", maxWidth: "1400px", mx: "auto", display: "flex", flexDirection: "column", zIndex: 10, position: "relative" }}>
        
        <Box sx={{ pb: 4, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <Stack direction="row" spacing={3} alignItems="center">
            <Box component="img" src="/zamralogo3.png" alt="Zamra" sx={{ width: "90px" }} />
            <Box>
              <Typography variant="h5" sx={{ fontWeight: 900, color: TEXT_MAIN, letterSpacing: "-1px" }}>ADMIN CONTROL</Typography>
              <Typography variant="caption" sx={{ color: TEXT_MUTED, fontWeight: 700, letterSpacing: "2px" }}>SYSTEM DASHBOARD</Typography>
            </Box>
          </Stack>
          <Stack direction="row" spacing={2}>
            <Button onClick={() => window.location.href='/portal'} sx={{ color: TEXT_MUTED, fontWeight: 600, "&:hover": { color: TEXT_MAIN } }}>Portal</Button>
            <IconButton onClick={fetchEmployees} sx={{ color: TEXT_MUTED, "&:hover": { color: TEXT_MAIN } }}><RefreshIcon /></IconButton>
            <Button variant="contained" startIcon={<PersonAddIcon />} onClick={() => setOpenForm(true)} sx={dashStyles.actionButton}>Create Employee</Button>
            <IconButton onClick={logout} sx={{ color: "#D9534F" }}><LogoutIcon /></IconButton>
          </Stack>
        </Box>

        <Box sx={{ flex: 1 }}>
            <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 4 }}>
                <Typography variant="h5" sx={{ fontWeight: 800, color: TEXT_MAIN, letterSpacing: "-0.5px" }}>Current Personnel</Typography>
                <Typography variant="body2" sx={{ color: TEXT_MUTED, fontWeight: 700 }}>{loading ? "SYNCING..." : `TOTAL RECORDS: ${employees.length}`}</Typography>
            </Box>

            {loading ? (
               <Grid container spacing={3}>
                 {[1, 2, 3].map((n) => (<Grid size={{ xs: 12, sm: 6, md: 4 }} key={n}><Skeleton variant="rectangular" height={220} sx={{ ...dashStyles.glassCard }} /></Grid>))}
               </Grid>
            ) : employees.length === 0 ? (
               <Box sx={{ textAlign: "center", mt: 4, color: TEXT_MUTED }}><Typography>No employees found.</Typography></Box>
            ) : (
              <>
                <Grid container spacing={3}>
                  {employees.slice(0, visibleCount).map((emp) => (
                    <Grid size={{ xs: 12, sm: 6, md: 4 }} key={emp.id || emp.email}>
                      <MotionPaper onClick={() => { setSelectedEmployee(emp); setEditFormData(emp); setIsEditing(false); }} whileHover={{ y: -4, boxShadow: `0px 30px 60px rgba(0,0,0,0.1)` }} sx={{ ...dashStyles.glassCard, p: 3, cursor: "pointer", display: "flex", flexDirection: "column", alignItems: "center", textAlign: "center", transition: "all 0.2s ease" }}>
                        <Avatar sx={{ width: 64, height: 64, bgcolor: BLACK_ACCENT, color: "#fff", fontWeight: 800, mb: 2, fontSize: "1.2rem" }}>{getInitials(emp.first_name, emp.surname)}</Avatar>
                        <Typography variant="subtitle1" sx={{ fontWeight: 800, color: TEXT_MAIN, mb: 0.5 }}>{emp.first_name} {emp.surname}</Typography>
                        <Chip label={emp.role === 'admin' ? 'SYSTEM ADMIN' : emp.designation || "No Role"} size="small" sx={{ bgcolor: emp.role === 'admin' ? '#D9534F' : "rgba(0,0,0,0.05)", color: emp.role === 'admin' ? '#FFF' : TEXT_MUTED, fontWeight: 700, borderRadius: "6px", mb: 2, fontSize: "0.7rem", height: "24px", border: "1px solid rgba(0,0,0,0.05)" }} />
                        <Stack spacing={1.5} sx={{ width: "100%", mt: 1 }}>
                          <Box sx={{ display: "flex", alignItems: "center", gap: 1.5, color: TEXT_MUTED, fontSize: "0.85rem", bgcolor: "rgba(0,0,0,0.02)", p: 1.2, borderRadius: "10px", border: "1px solid rgba(0,0,0,0.05)" }}><EmailIcon sx={{ fontSize: "1rem", color: TEXT_MAIN }} /><Typography noWrap variant="caption" sx={{ fontWeight: 600 }}>{emp.email}</Typography></Box>
                          <Box sx={{ display: "flex", alignItems: "center", gap: 1.5, color: TEXT_MUTED, fontSize: "0.85rem", bgcolor: "rgba(0,0,0,0.02)", p: 1.2, borderRadius: "10px", border: "1px solid rgba(0,0,0,0.05)" }}><PhoneIcon sx={{ fontSize: "1rem", color: TEXT_MAIN }} /><Typography variant="caption" sx={{ fontWeight: 600 }}>{emp.mobile_number}</Typography></Box>
                        </Stack>
                      </MotionPaper>
                    </Grid>
                  ))}
                </Grid>

                <Stack direction="row" spacing={3} justifyContent="center" mt={5}>
                  {visibleCount > 3 && (
                    <Button variant="outlined" onClick={() => setVisibleCount((prev) => Math.max(3, prev - 3))} sx={{ ...dashStyles.glassCard, color: TEXT_MUTED, borderRadius: "12px", px: 4, py: 1.5, fontWeight: 700, textTransform: "none", border: "1px solid rgba(0,0,0,0.1)", boxShadow: "none", "&:hover": { color: TEXT_MAIN, background: "rgba(0,0,0,0.03)" } }}>Collapse List</Button>
                  )}
                  {employees.length > visibleCount && (
                    <Button variant="contained" onClick={() => setVisibleCount((prev) => prev + 3)} sx={{ ...dashStyles.actionButton, px: 4, py: 1.5 }}>Load More Personnel</Button>
                  )}
                </Stack>
              </>
            )}

            {employees.length > 0 && (
              <>
                <Divider sx={{ my: 6, borderColor: "rgba(0,0,0,0.1)" }} />
                <Typography variant="h5" sx={{ fontWeight: 800, color: TEXT_MAIN, mb: 3, letterSpacing: "-0.5px" }}>Demographics & Data</Typography>
                
                <Grid container spacing={4}>
                  <Grid size={{ xs: 12, md: 6 }}>
                    <Paper sx={{ ...dashStyles.glassCard, p: 4, textAlign: "center", height: "350px", display: "flex", flexDirection: "column" }}>
                      <Typography variant="subtitle2" sx={{ fontWeight: 800, color: TEXT_MUTED, letterSpacing: "2px", mb: 1 }}>WORKFORCE BY COUNTRY</Typography>
                      <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                          <Pie data={nationalityData} cx="50%" cy="80%" startAngle={180} endAngle={0} innerRadius={105} outerRadius={115} paddingAngle={4} dataKey="value" stroke="none">
                            {nationalityData.map((_entry, index) => ( <Cell key={`cell-${index}`} fill={CHART_COLORS[index % CHART_COLORS.length]} /> ))}
                          </Pie>
                          <Tooltip contentStyle={tooltipStyle} cursor={{fill: 'transparent'}} />
                          <Legend verticalAlign="bottom" wrapperStyle={{ paddingTop: "20px", color: TEXT_MAIN, fontWeight: 600 }} iconType="circle" />
                        </PieChart>
                      </ResponsiveContainer>
                    </Paper>
                  </Grid>

                  <Grid size={{ xs: 12, md: 6 }}>
                    <Paper sx={{ ...dashStyles.glassCard, p: 4, height: "350px", display: "flex", flexDirection: "column" }}>
                      <Typography variant="subtitle2" sx={{ fontWeight: 800, color: TEXT_MUTED, letterSpacing: "2px", mb: 3, textAlign: "center" }}>EMPLOYEES BY DESIGNATION</Typography>
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={designationData} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
                          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(0,0,0,0.05)" />
                          <XAxis dataKey="name" tick={{ fontSize: 12, fill: TEXT_MUTED }} axisLine={false} tickLine={false} />
                          <YAxis tick={{ fontSize: 12, fill: TEXT_MUTED }} axisLine={false} tickLine={false} allowDecimals={false} />
                          <Tooltip cursor={{ fill: "rgba(0,0,0,0.03)" }} contentStyle={tooltipStyle} />
                          <Bar dataKey="value" fill={BLACK_ACCENT} radius={[4, 4, 0, 0]} maxBarSize={20} />
                        </BarChart>
                      </ResponsiveContainer>
                    </Paper>
                  </Grid>

                  <Grid size={{ xs: 12, md: 6 }}>
                    <Paper sx={{ ...dashStyles.glassCard, p: 4, textAlign: "center", height: "350px", display: "flex", flexDirection: "column" }}>
                      <Typography variant="subtitle2" sx={{ fontWeight: 800, color: TEXT_MUTED, letterSpacing: "2px", mb: 1 }}>WORKFORCE BY GENDER</Typography>
                      <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                          <Pie data={genderData} cx="50%" cy="50%" innerRadius={70} outerRadius={110} paddingAngle={5} dataKey="value" stroke="none">
                            {genderData.map((_entry, index) => ( <Cell key={`cell-${index}`} fill={CHART_COLORS[(index + 1) % CHART_COLORS.length]} /> ))}
                          </Pie>
                          <Tooltip contentStyle={tooltipStyle} cursor={{fill: 'transparent'}} />
                          <Legend verticalAlign="bottom" wrapperStyle={{ paddingTop: "10px", color: TEXT_MAIN, fontWeight: 600 }} iconType="circle" />
                        </PieChart>
                      </ResponsiveContainer>
                    </Paper>
                  </Grid>

                  <Grid size={{ xs: 12, md: 6 }}>
                    <Paper sx={{ ...dashStyles.glassCard, p: 4, height: "350px", display: "flex", flexDirection: "column" }}>
                      <Typography variant="subtitle2" sx={{ fontWeight: 800, color: TEXT_MUTED, letterSpacing: "2px", mb: 3, textAlign: "center" }}>EMPLOYEES BY LOCATION</Typography>
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={locationData} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
                          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(0,0,0,0.05)" />
                          <XAxis dataKey="name" tick={{ fontSize: 12, fill: TEXT_MUTED }} axisLine={false} tickLine={false} />
                          <YAxis tick={{ fontSize: 12, fill: TEXT_MUTED }} axisLine={false} tickLine={false} allowDecimals={false} />
                          <Tooltip cursor={{ fill: "rgba(0,0,0,0.03)" }} contentStyle={tooltipStyle} />
                          <Bar dataKey="value" fill={CHART_COLORS[2]} radius={[4, 4, 0, 0]} maxBarSize={30} />
                        </BarChart>
                      </ResponsiveContainer>
                    </Paper>
                  </Grid>
                </Grid>
              </>
            )}
        </Box>
      </MotionBox>

      {/* --- CREATE MODAL --- */}
      <Dialog open={openForm} onClose={() => setOpenForm(false)} maxWidth="md" fullWidth PaperProps={{ sx: { ...dashStyles.glassCard, p: 1 } }}>
        <Box sx={{ p: 3, display: "flex", justifyContent: "space-between", alignItems: "center", borderBottom: `1px solid rgba(0,0,0,0.1)` }}>
          <Stack direction="row" spacing={2} alignItems="center">
            <Box sx={{ bgcolor: "rgba(0,0,0,0.05)", p: 1, borderRadius: "10px" }}><BadgeIcon sx={{ color: TEXT_MAIN }} /></Box>
            <Box><Typography variant="h6" sx={{ fontWeight: 800, color: TEXT_MAIN, letterSpacing: "-0.5px" }}>New Crew Registration</Typography><Typography variant="caption" sx={{ color: TEXT_MUTED }}>Fields marked with * are mandatory</Typography></Box>
          </Stack>
          <IconButton onClick={() => setOpenForm(false)} size="small"><CloseIcon fontSize="small" /></IconButton>
        </Box>
        <DialogContent sx={{ mt: 2 }}>
          <Grid container spacing={3}>
            <Grid size={12}><Typography variant="subtitle2" sx={{ color: TEXT_MAIN, fontWeight: 800, letterSpacing: "1px" }}>PERSONAL INFORMATION</Typography></Grid>
            <Grid size={{ xs: 12, md: 6 }}><StyledTextField label="First Name" name="first_name" required value={formData.first_name} onChange={handleInputChange} /></Grid>
            <Grid size={{ xs: 12, md: 6 }}><StyledTextField label="Surname" name="surname" value={formData.surname} onChange={handleInputChange} /></Grid>
            <Grid size={{ xs: 12, md: 6 }}><StyledTextField label="Email Address" name="email" required value={formData.email} onChange={handleInputChange} /></Grid>
            <Grid size={{ xs: 12, md: 6 }}><StyledTextField label="Mobile Number" name="mobile_number" required value={formData.mobile_number} onChange={handleInputChange} /></Grid>
            <Grid size={{ xs: 12, md: 4 }}><StyledTextField label="Nationality" name="nationality" value={formData.nationality} onChange={handleInputChange} /></Grid>
            <Grid size={{ xs: 12, md: 4 }}><StyledTextField label="Gender" name="gender" value={formData.gender} onChange={handleInputChange} /></Grid>
            <Grid size={{ xs: 12, md: 4 }}><StyledTextField label="Location" name="location" value={formData.location} onChange={handleInputChange} /></Grid>
            <Grid size={{ xs: 12, md: 6 }}><StyledTextField label="Date of Birth" name="date_of_birth" type="date" value={formData.date_of_birth} onChange={handleInputChange} shrink /></Grid>
            <Grid size={{ xs: 12, md: 6 }}><StyledTextField label="Joining Date" name="date_of_joining" type="date" value={formData.date_of_joining} onChange={handleInputChange} shrink /></Grid>
            <Grid size={12} sx={{ mt: 2 }}><Typography variant="subtitle2" sx={{ color: TEXT_MAIN, fontWeight: 800, letterSpacing: "1px" }}>OFFICIAL DOCUMENTS</Typography></Grid>
            <Grid size={{ xs: 12, md: 6 }}><StyledTextField label="Passport ID" name="passport_id" required value={formData.passport_id} onChange={handleInputChange} /></Grid>
            <Grid size={{ xs: 12, md: 6 }}><StyledTextField label="Passport Expiry" name="passport_expiry" type="date" value={formData.passport_expiry} onChange={handleInputChange} shrink /></Grid>
            <Grid size={{ xs: 12, md: 6 }}><StyledTextField label="Visa ID" name="visa_id" required value={formData.visa_id} onChange={handleInputChange} /></Grid>
            <Grid size={{ xs: 12, md: 6 }}><StyledTextField label="Visa Expiry" name="visa_expiry" type="date" value={formData.visa_expiry} onChange={handleInputChange} shrink /></Grid>
            <Grid size={12} sx={{ mt: 2 }}><Typography variant="subtitle2" sx={{ color: TEXT_MAIN, fontWeight: 800, letterSpacing: "1px" }}>ROLE & SYSTEM ACCESS</Typography></Grid>
            <Grid size={{ xs: 12, md: 6 }}><StyledTextField label="Designation" name="designation" value={formData.designation} onChange={handleInputChange} /></Grid>
            <Grid size={{ xs: 12, md: 6 }}>
              <StyledTextField select label="System Access Role" name="role" required value={formData.role} onChange={handleInputChange}>
                <MenuItem value="admin">System Admin</MenuItem><MenuItem value="manager">Manager / Team Lead</MenuItem><MenuItem value="ic">Individual Contributor (IC)</MenuItem>
              </StyledTextField>
            </Grid>
            <Grid size={{ xs: 12, md: 6 }}>
              <StyledTextField select label="Link to System Manager" name="manager_id" value={formData.manager_id || ""} onChange={handleInputChange}>
                <MenuItem value=""><em>No System Manager</em></MenuItem>
                {availableManagers.map(mgr => (<MenuItem key={mgr.id} value={mgr.id}>{mgr.first_name} {mgr.surname} ({mgr.role})</MenuItem>))}
              </StyledTextField>
            </Grid>
            <Grid size={{ xs: 12, md: 6 }}><StyledTextField label="Reporting Manager (Text)" name="reporting_manager" value={formData.reporting_manager || ""} onChange={handleInputChange} placeholder="Type name here (optional)" /></Grid>
            <Grid size={12} sx={{ mt: 4, display: "flex", justifyContent: "flex-end", gap: 2 }}>
              <Button onClick={() => setOpenForm(false)} sx={{ color: TEXT_MUTED, fontWeight: 600 }}>Cancel</Button>
              <Button onClick={handleRegister} sx={dashStyles.actionButton}>Register Employee</Button>
            </Grid>
          </Grid>
        </DialogContent>
      </Dialog>

      {/* --- EDIT / VIEW MODAL --- */}
      <Dialog open={!!selectedEmployee} onClose={() => { setSelectedEmployee(null); setIsEditing(false); }} maxWidth="md" fullWidth PaperProps={{ sx: { ...dashStyles.glassCard, p: 1 } }}>
        {selectedEmployee && (
          <>
            <Box sx={{ p: 3, display: "flex", justifyContent: "space-between", alignItems: "flex-start", borderBottom: `1px solid rgba(0,0,0,0.1)` }}>
              <Stack direction="row" spacing={3} alignItems="center">
                <Avatar sx={{ width: 64, height: 64, bgcolor: BLACK_ACCENT, color: "#fff", fontWeight: 800, fontSize: "1.4rem" }}>{getInitials(selectedEmployee.first_name, selectedEmployee.surname)}</Avatar>
                <Box>
                  <Typography variant="h5" sx={{ fontWeight: 800, color: TEXT_MAIN, letterSpacing: "-0.5px" }}>{isEditing ? "Editing Profile" : `${selectedEmployee.first_name} ${selectedEmployee.surname}`}</Typography>
                  {!isEditing && <Chip label={selectedEmployee.role === 'admin' ? "SYSTEM ADMIN" : selectedEmployee.designation || "No Role"} size="small" sx={{ bgcolor: selectedEmployee.role === 'admin' ? "#FCE8E8" : "rgba(0,0,0,0.05)", color: selectedEmployee.role === 'admin' ? "#D9534F" : TEXT_MAIN, fontWeight: 700, borderRadius: "6px", mt: 1 }} />}
                </Box>
              </Stack>
              <Stack direction="row" spacing={1}>
                {!isEditing && (
                  <>
                    <Button startIcon={<EditIcon />} variant="outlined" size="small" onClick={() => setIsEditing(true)} sx={{ borderRadius: "8px", color: TEXT_MAIN, borderColor: "rgba(0,0,0,0.2)", "&:hover": { borderColor: TEXT_MAIN, bgcolor: "rgba(0,0,0,0.05)" } }}>Edit Info</Button>
                    <IconButton onClick={() => handleDelete(selectedEmployee.id)} size="small" sx={{ color: "#D9534F", bgcolor: "#FDF4F4", borderRadius: "8px", "&:hover": { bgcolor: "#FCE8E8" } }}><DeleteIcon fontSize="small" /></IconButton>
                  </>
                )}
                <IconButton onClick={() => { setSelectedEmployee(null); setIsEditing(false); }} size="small"><CloseIcon fontSize="small" /></IconButton>
              </Stack>
            </Box>
            <DialogContent sx={{ mt: 2 }}>
              {isEditing ? (
                <Grid container spacing={3}>
                  <Grid size={12}><Typography variant="subtitle2" sx={{ color: TEXT_MAIN, fontWeight: 800, letterSpacing: "1px" }}>PERSONAL INFORMATION</Typography></Grid>
                  <Grid size={{ xs: 12, md: 6 }}><StyledTextField label="First Name" name="first_name" required value={editFormData.first_name} onChange={handleEditInputChange} /></Grid>
                  <Grid size={{ xs: 12, md: 6 }}><StyledTextField label="Surname" name="surname" value={editFormData.surname} onChange={handleEditInputChange} /></Grid>
                  <Grid size={{ xs: 12, md: 6 }}><StyledTextField label="Email Address" name="email" required value={editFormData.email} onChange={handleEditInputChange} /></Grid>
                  <Grid size={{ xs: 12, md: 6 }}><StyledTextField label="Mobile Number" name="mobile_number" required value={editFormData.mobile_number} onChange={handleEditInputChange} /></Grid>
                  <Grid size={{ xs: 12, md: 4 }}><StyledTextField label="Nationality" name="nationality" value={editFormData.nationality} onChange={handleEditInputChange} /></Grid>
                  <Grid size={{ xs: 12, md: 4 }}><StyledTextField label="Gender" name="gender" value={editFormData.gender} onChange={handleEditInputChange} /></Grid>
                  <Grid size={{ xs: 12, md: 4 }}><StyledTextField label="Location" name="location" value={editFormData.location} onChange={handleEditInputChange} /></Grid>
                  <Grid size={{ xs: 12, md: 6 }}><StyledTextField label="Date of Birth" name="date_of_birth" type="date" value={editFormData.date_of_birth} onChange={handleEditInputChange} shrink /></Grid>
                  <Grid size={{ xs: 12, md: 6 }}><StyledTextField label="Joining Date" name="date_of_joining" type="date" value={editFormData.date_of_joining} onChange={handleEditInputChange} shrink /></Grid>
                  <Grid size={12} sx={{ mt: 2 }}><Typography variant="subtitle2" sx={{ color: TEXT_MAIN, fontWeight: 800, letterSpacing: "1px" }}>OFFICIAL DOCUMENTS</Typography></Grid>
                  <Grid size={{ xs: 12, md: 6 }}><StyledTextField label="Passport ID" name="passport_id" required value={editFormData.passport_id} onChange={handleEditInputChange} /></Grid>
                  <Grid size={{ xs: 12, md: 6 }}><StyledTextField label="Passport Expiry" name="passport_expiry" type="date" value={editFormData.passport_expiry} onChange={handleEditInputChange} shrink /></Grid>
                  <Grid size={{ xs: 12, md: 6 }}><StyledTextField label="Visa ID" name="visa_id" required value={editFormData.visa_id} onChange={handleEditInputChange} /></Grid>
                  <Grid size={{ xs: 12, md: 6 }}><StyledTextField label="Visa Expiry" name="visa_expiry" type="date" value={editFormData.visa_expiry} onChange={handleEditInputChange} shrink /></Grid>
                  <Grid size={12} sx={{ mt: 2 }}><Typography variant="subtitle2" sx={{ color: TEXT_MAIN, fontWeight: 800, letterSpacing: "1px" }}>ROLE & SYSTEM ACCESS</Typography></Grid>
                  <Grid size={{ xs: 12, md: 6 }}><StyledTextField label="Designation" name="designation" value={editFormData.designation} onChange={handleEditInputChange} /></Grid>
                  <Grid size={{ xs: 12, md: 6 }}>
                    <StyledTextField select label="System Access Role" name="role" required value={editFormData.role || "ic"} onChange={handleEditInputChange}>
                      <MenuItem value="admin">System Admin</MenuItem><MenuItem value="manager">Manager / Team Lead</MenuItem><MenuItem value="ic">Individual Contributor (IC)</MenuItem>
                    </StyledTextField>
                  </Grid>
                  <Grid size={{ xs: 12, md: 6 }}>
                    <StyledTextField select label="Link to System Manager" name="manager_id" value={editFormData.manager_id || ""} onChange={handleEditInputChange}>
                      <MenuItem value=""><em>No System Manager</em></MenuItem>
                      {availableManagers.map(mgr => (<MenuItem key={mgr.id} value={mgr.id}>{mgr.first_name} {mgr.surname} ({mgr.role})</MenuItem>))}
                    </StyledTextField>
                  </Grid>
                  <Grid size={{ xs: 12, md: 6 }}><StyledTextField label="Reporting Manager (Text)" name="reporting_manager" value={editFormData.reporting_manager || ""} onChange={handleEditInputChange} /></Grid>
                  <Grid size={12} sx={{ mt: 2, display: "flex", justifyContent: "flex-end", gap: 2 }}>
                    <Button onClick={() => setIsEditing(false)} sx={{ color: TEXT_MUTED, fontWeight: 600 }}>Cancel</Button>
                    <Button onClick={handleUpdate} sx={dashStyles.actionButton}>Save Changes</Button>
                  </Grid>
                </Grid>
              ) : (
                <Grid container spacing={4}>
                  <Grid size={12}><Typography variant="subtitle2" sx={{ color: TEXT_MAIN, fontWeight: 800, letterSpacing: "1px", borderBottom: `1px solid rgba(0,0,0,0.1)`, pb: 1 }}>PERSONAL INFORMATION</Typography></Grid>
                  <Grid size={{ xs: 12, md: 6 }}><DetailItem label="First Name" value={selectedEmployee.first_name} /></Grid>
                  <Grid size={{ xs: 12, md: 6 }}><DetailItem label="Surname" value={selectedEmployee.surname} /></Grid>
                  <Grid size={{ xs: 12, md: 6 }}><DetailItem label="Email Address" value={selectedEmployee.email} /></Grid>
                  <Grid size={{ xs: 12, md: 6 }}><DetailItem label="Mobile Number" value={selectedEmployee.mobile_number} /></Grid>
                  <Grid size={{ xs: 12, md: 4 }}><DetailItem label="Nationality" value={selectedEmployee.nationality} /></Grid>
                  <Grid size={{ xs: 12, md: 4 }}><DetailItem label="Gender" value={selectedEmployee.gender} /></Grid>
                  <Grid size={{ xs: 12, md: 4 }}><DetailItem label="Location" value={selectedEmployee.location} /></Grid>
                  <Grid size={{ xs: 12, md: 6 }}><DetailItem label="Date of Birth" value={selectedEmployee.date_of_birth} /></Grid>
                  <Grid size={{ xs: 12, md: 6 }}><DetailItem label="Joining Date" value={selectedEmployee.date_of_joining} /></Grid>
                  <Grid size={12} sx={{ mt: 2 }}><Typography variant="subtitle2" sx={{ color: TEXT_MAIN, fontWeight: 800, letterSpacing: "1px", borderBottom: `1px solid rgba(0,0,0,0.1)`, pb: 1 }}>OFFICIAL DOCUMENTS</Typography></Grid>
                  <Grid size={{ xs: 12, md: 6 }}><DetailItem label="Passport ID" value={selectedEmployee.passport_id} /></Grid>
                  <Grid size={{ xs: 12, md: 6 }}><DetailItem label="Passport Expiry" value={selectedEmployee.passport_expiry} /></Grid>
                  <Grid size={{ xs: 12, md: 6 }}><DetailItem label="Visa ID" value={selectedEmployee.visa_id} /></Grid>
                  <Grid size={{ xs: 12, md: 6 }}><DetailItem label="Visa Expiry" value={selectedEmployee.visa_expiry} /></Grid>
                  <Grid size={12} sx={{ mt: 2 }}><Typography variant="subtitle2" sx={{ color: TEXT_MAIN, fontWeight: 800, letterSpacing: "1px", borderBottom: `1px solid rgba(0,0,0,0.1)`, pb: 1 }}>ROLE ASSIGNMENT</Typography></Grid>
                  <Grid size={{ xs: 12, md: 6 }}><DetailItem label="Designation" value={selectedEmployee.designation} /></Grid>
                  <Grid size={{ xs: 12, md: 6 }}><DetailItem label="System Role" value={selectedEmployee.role?.toUpperCase() || "IC"} /></Grid>
                  <Grid size={{ xs: 12, md: 6 }}><DetailItem label="Reporting Manager (Text)" value={selectedEmployee.reporting_manager} /></Grid>
                  <Grid size={{ xs: 12, md: 6 }}><DetailItem label="System Manager Link" value={selectedEmployee.manager_id ? `Linked to ID: ${selectedEmployee.manager_id}` : "No System Link"} /></Grid>
                </Grid>
              )}
            </DialogContent>
          </>
        )}
      </Dialog>

      <Snackbar open={!!status} autoHideDuration={6000} onClose={() => setStatus(null)} anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}>
        <Alert severity={status?.type} variant="filled" sx={{ width: '100%', borderRadius: "12px", bgcolor: status?.type === 'success' ? '#10B981' : '#EF4444', color: "#fff", fontWeight: 600 }}>{status?.msg}</Alert>
      </Snackbar>
    </Box>
  );
}

const StyledTextField = ({ label, required, shrink, ...props }: any) => (
  <TextField fullWidth label={required ? `${label} *` : label} variant="outlined" InputLabelProps={{ shrink: shrink, sx: { color: TEXT_MUTED } }} 
    sx={{ 
      "& .MuiOutlinedInput-root": { 
        borderRadius: "12px", background: "rgba(0, 0, 0, 0.03)", color: TEXT_MAIN, transition: "all 0.2s ease-in-out", "& fieldset": { border: "none" },
        border: "1px solid rgba(0, 0, 0, 0.08)", "&:hover": { background: "rgba(0, 0, 0, 0.05)" }, 
        "&.Mui-focused": { background: "rgba(255, 255, 255, 0.8)", border: "1px solid rgba(0, 0, 0, 0.15)", boxShadow: "0 4px 12px rgba(0, 0, 0, 0.04)" } 
      }, 
      "& .MuiInputLabel-root.Mui-focused": { color: TEXT_MAIN } 
    }} {...props} 
  />
);

const DetailItem = ({ label, value }: { label: string, value: any }) => (
  <Box sx={{ p: 2, bgcolor: "rgba(255, 255, 255, 0.6)", borderRadius: "12px", border: "1px solid rgba(0,0,0,0.04)", boxShadow: "0 2px 8px rgba(0,0,0,0.02), inset 0 2px 4px rgba(255,255,255,0.8)", transition: "all 0.2s ease", "&:hover": { bgcolor: "rgba(255, 255, 255, 0.9)" } }}>
    <Typography variant="caption" sx={{ color: "#5A6A75", fontWeight: 800, textTransform: 'uppercase', letterSpacing: '1px', display: "block", mb: 0.5 }}>{label}</Typography>
    <Typography variant="body1" sx={{ fontWeight: 800, color: "#0a0a0a", fontSize: "1.05rem" }}>{value || "—"}</Typography>
  </Box>
);