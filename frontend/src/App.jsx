import { BrowserRouter, Routes, Route, Navigate, useLocation } from "react-router-dom";
import "./App.css";

import Home from "./pages/public/Home/Home";
import About from "./pages/public/About/About";
import Help from "./pages/public/Help/Help";
import Contact from "./pages/public/Contact/Contact";
import PrivacyPolicy from "./pages/public/Legal/PrivacyPolicy";
import Terms from "./pages/public/Legal/Terms";
import FindDoctor from "./pages/public/Doctors/FindDoctor";
import DoctorProfile from "./pages/public/Doctors/DoctorProfile";
import Hospitals from "./pages/public/Hospitals/Hospitals";
import HospitalProfile from "./pages/public/Hospitals/HospitalProfile";
import Specialities from "./pages/public/Specialities/Specialities";
import Services from "./pages/public/Services/Services";
import HealthLibrary from "./pages/public/HealthLibrary/HealthLibrary";

import Login from "./pages/auth/Login/Login";
import AdminLogin from "./pages/auth/AdminLogin/AdminLogin";
import Register from "./pages/auth/Register/Register";
import ForgotPassword from "./pages/auth/ForgotPassword/ForgotPassword";
import ResetPassword from "./pages/auth/ResetPassword/ResetPassword";
import OAuth2Callback from "./pages/auth/OAuth2Callback/OAuth2Callback";

import Dashboard from "./pages/patient/Dashboard/Dashboard";
import Patients from "./pages/admin/Patients/Patients";
import Doctors from "./pages/admin/Doctors/Doctors";
import Departments from "./pages/admin/Departments/Departments";
import Appointments from "./pages/patient/Appointments/Appointments";
import MedicalRecords from "./pages/patient/MedicalRecords/MedicalRecords";
import Bills from "./pages/patient/Billing/Bills";
import MyProfile from "./pages/patient/MyProfile/MyProfile";
import HospitalManagement from "./pages/admin/Hospitals/HospitalManagement";
import UserManagement from "./pages/admin/Users/UserManagement";
import NotFound from "./pages/public/System/NotFound";

import ProtectedRoute from "./routes/ProtectedRoute";
import PublicNavbar from "./components/public/PublicNavbar";
import PublicFooter from "./components/public/PublicFooter";
import PortalLayout from "./layouts/PortalLayout";
import AiChatbot from "./components/chat/AiChatbot";
import CommandPalette from "./components/CommandPalette";
import { useAuth } from "./context/useAuth";

function PortalPage({ children, allowedRoles }) {
  return (
    <ProtectedRoute allowedRoles={allowedRoles}>
      <PortalLayout>{children}</PortalLayout>
    </ProtectedRoute>
  );
}

function AdminAppRoutes() {
  const { isAuthenticated, isAdmin } = useAuth();

  return (
    <>
      <Routes>
        <Route
          path="/"
          element={
            <Navigate
              to={isAuthenticated && isAdmin ? "/dashboard" : "/admin/login"}
              replace
            />
          }
        />
        <Route path="/admin/login" element={<AdminLogin />} />
        <Route path="/login" element={<Navigate to="/admin/login" replace />} />
        <Route path="/register" element={<Navigate to="/admin/login" replace />} />
        <Route path="/forgot-password" element={<Navigate to="/admin/login" replace />} />
        <Route path="/reset-password" element={<Navigate to="/admin/login" replace />} />

        <Route path="/dashboard" element={<PortalPage allowedRoles={["ADMIN"]}><Dashboard /></PortalPage>} />
        <Route path="/appointments" element={<PortalPage allowedRoles={["ADMIN"]}><Appointments /></PortalPage>} />
        <Route path="/medical-records" element={<PortalPage allowedRoles={["ADMIN"]}><MedicalRecords /></PortalPage>} />
        <Route path="/bills" element={<PortalPage allowedRoles={["ADMIN"]}><Bills /></PortalPage>} />
        <Route path="/my-profile" element={<PortalPage allowedRoles={["ADMIN"]}><MyProfile /></PortalPage>} />
        <Route path="/patients" element={<PortalPage allowedRoles={["ADMIN"]}><Patients /></PortalPage>} />
        <Route path="/doctors" element={<PortalPage allowedRoles={["ADMIN"]}><Doctors /></PortalPage>} />
        <Route path="/departments" element={<PortalPage allowedRoles={["ADMIN"]}><Departments /></PortalPage>} />
        <Route path="/hospital-management" element={<PortalPage allowedRoles={["ADMIN"]}><HospitalManagement /></PortalPage>} />
        <Route path="/users" element={<PortalPage allowedRoles={["ADMIN"]}><UserManagement /></PortalPage>} />
        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
      <CommandPalette />
    </>
  );
}

function AppContent() {
  const { pathname } = useLocation();
  const isAdminPortal =
    import.meta.env.VITE_APP_MODE === "admin" ||
    (typeof window !== "undefined" && window.location.port === "5174");

  if (isAdminPortal) {
    return <AdminAppRoutes />;
  }

  const publicPaths = [
    "/",
    "/about",
    "/help",
    "/contact",
    "/privacy",
    "/terms",
    "/find-doctor",
    "/hospitals",
    "/specialities",
    "/services",
    "/health-library",
  ];
  const publicPage =
    publicPaths.includes(pathname) ||
    pathname.startsWith("/doctors/") ||
    pathname.startsWith("/hospitals/");

  return (
    <>
      {publicPage && <PublicNavbar />}
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/find-doctor" element={<FindDoctor />} />
        <Route path="/doctors/:id" element={<DoctorProfile />} />
        <Route path="/hospitals" element={<Hospitals />} />
        <Route path="/hospitals/:id" element={<HospitalProfile />} />
        <Route path="/specialities" element={<Specialities />} />
        <Route path="/services" element={<Services />} />
        <Route path="/health-library" element={<HealthLibrary />} />
        <Route path="/about" element={<About />} />
        <Route path="/help" element={<Help />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="/privacy" element={<PrivacyPolicy />} />
        <Route path="/terms" element={<Terms />} />

        <Route path="/login" element={<Login />} />
        <Route path="/admin/login" element={<AdminLogin />} />
        <Route path="/register" element={<Register />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/reset-password" element={<ResetPassword />} />
        <Route path="/oauth2/callback" element={<OAuth2Callback />} />

        <Route path="/dashboard" element={<PortalPage><Dashboard /></PortalPage>} />
        <Route path="/patients" element={<PortalPage allowedRoles={["ADMIN"]}><Patients /></PortalPage>} />
        <Route path="/doctors" element={<PortalPage allowedRoles={["ADMIN"]}><Doctors /></PortalPage>} />
        <Route path="/departments" element={<PortalPage allowedRoles={["ADMIN"]}><Departments /></PortalPage>} />
        <Route path="/appointments" element={<PortalPage><Appointments /></PortalPage>} />
        <Route path="/medical-records" element={<PortalPage><MedicalRecords /></PortalPage>} />
        <Route path="/bills" element={<PortalPage><Bills /></PortalPage>} />
        <Route path="/my-profile" element={<PortalPage><MyProfile /></PortalPage>} />
        <Route path="/hospital-management" element={<PortalPage allowedRoles={["ADMIN"]}><HospitalManagement /></PortalPage>} />
        <Route path="/users" element={<PortalPage allowedRoles={["ADMIN"]}><UserManagement /></PortalPage>} />
        <Route path="*" element={<NotFound />} />
      </Routes>
      {publicPage && <PublicFooter />}
      <CommandPalette />
      <AiChatbot />
    </>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AppContent />
    </BrowserRouter>
  );
}
