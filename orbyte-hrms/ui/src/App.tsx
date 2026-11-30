import type { ReactNode } from "react"; // <--- ADDED 'type' HERE
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import LoginPage from "./LoginPage";
import Dashboard from "./Dashboard"; 
import UnifiedPortal from "./UnifiedPortal";

// --- THE SECURITY BOUNCER ---
const AdminRoute = ({ children }: { children: ReactNode }) => {
  const role = localStorage.getItem("role");
  
  if (role !== "admin") {
    // If they aren't an admin, kick them back to their portal
    return <Navigate to="/portal" replace />;
  }
  
  // If they are an admin, render the requested component
  return <>{children}</>;
};

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<LoginPage />} />
        <Route path="/portal" element={<UnifiedPortal />} />
        <Route 
          path="/dashboard" 
          element={
            <AdminRoute>
              <Dashboard />
            </AdminRoute>
          } 
        />
      </Routes>
    </BrowserRouter>
  );
}

export default App;