import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { AuthProvider } from "./features/auth/context/AuthContext";
import ProtectedRoute from "./components/routing/ProtectedRoute";
import PublicRoute from "./components/routing/PublicRoute";
import GlobalToaster from "./components/common/GlobalToaster";
import PageNotFound from "./components/feedback/PageNotFound";
import DashboardLayout from "./layouts/DashboardLayout";
import Login from "./features/auth/pages/Login";
import Dashboard from "./features/dashboard/pages/Dashboard";
import Employees from "./features/employees/pages/Employees";
import EmployeeForm from "./features/employees/pages/EmployeeForm";
import Departments from "./features/departments/pages/Departments";
import Profile from "./features/profile/pages/Profile";

function AppRoutes() {
  return (
    <>
      <GlobalToaster />
      <Routes>
        <Route element={<PublicRoute />}>
          <Route path="/login" element={<Login />} />
          <Route path="/" element={<Navigate to="/dashboard" replace />} />
        </Route>

        <Route element={<ProtectedRoute />}>
          <Route element={<DashboardLayout />}>
            <Route path="/dashboard" element={<Dashboard />} />

            <Route element={<ProtectedRoute allowedRoles={["Admin"]} />}>
              <Route path="/employees" element={<Employees />} />
              <Route path="/employees/new" element={<EmployeeForm />} />
              <Route path="/employees/:id/edit" element={<EmployeeForm />} />
              <Route path="/departments" element={<Departments />} />
            </Route>

            <Route element={<ProtectedRoute allowedRoles={["Employee"]} />}>
              <Route path="/profile" element={<Profile />} />
            </Route>
          </Route>
        </Route>

        <Route path="*" element={<PageNotFound />} />
      </Routes>
    </>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </BrowserRouter>
  );
}
