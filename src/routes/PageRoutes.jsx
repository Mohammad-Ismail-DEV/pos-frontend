import { Routes, Route, Navigate } from "react-router-dom";
import useRouterScroll from "../hooks/useRouterScroll";
import Home from "../pages/Home";
import Products from "../pages/Products";
import Sales from "../pages/Sales";
import Reports from "../pages/Reports";
import Purchases from "../pages/Purchases";
import RoleManager from "../pages/Admin/RoleManager";
import UserManager from "../pages/Admin/UserManager";

export const PageRoutes = () => {
  const displayLocation = useRouterScroll();

  return (
    <Routes location={displayLocation}>
      <Route path="/" element={<Home />} />
      <Route path="/products" element={<Products />} />
      <Route path="/sales" element={<Sales />} />
      <Route path="/reports" element={<Reports />} />
      <Route path="/purchases" element={<Purchases />} />
      <Route path="/admin/roles" element={<RoleManager />} />
      <Route path="/admin/users" element={<UserManager />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
};

export default PageRoutes;
