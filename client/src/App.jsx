import "./App.css";
import { Navigate, Route, Routes } from "react-router-dom";
import Products from "./pages/products/Products";
import ProductDetail from "./pages/productDetail/ProductDetail";
import MainLayout from "./layouts/mainLayout/MainLayout";
import AdminLayout from "./layouts/adminLayout/AdminLayout";
import Home from "./pages/home/Home";
import About from "./pages/about/About";
import Contact from "./pages/contact/Contact";
import Cart from "./pages/cart/Cart";
import Checkout from "./pages/checkout/Checkout";
import OrderSuccess from "./pages/orderSuccess/OrderSuccess";
import TrackOrder from "./pages/trackOrder/TrackOrder";
import Login from "./pages/login/Login";
import Register from "./pages/register/Register";
import Account from "./pages/account/Account";
import AccountOrders from "./pages/accountOrders/AccountOrders";
import AccountOrderDetail from "./pages/accountOrderDetail/AccountOrderDetail";
import AdminOrders from "./pages/admin/adminOrders/AdminOrders";
import AdminOrderDetail from "./pages/admin/adminOrderDetail/AdminOrderDetail";
import AdminProducts from "./pages/admin/adminProducts/AdminProducts";
import AdminProductForm from "./pages/admin/adminProductForm/AdminProductForm";
import AdminCategories from "./pages/admin/adminCategories/AdminCategories";
import AdminBanners from "./pages/admin/adminBanners/AdminBanners";
import AdminDashboard from "./pages/admin/adminDashboard/AdminDashboard";
import AdminInventory from "./pages/admin/adminInventory/AdminInventory";
import AdminCustomers from "./pages/admin/adminCustomers/AdminCustomers";
import AdminReports from "./pages/admin/adminReports/AdminReports";
import ProtectedRoute from "./components/protectedRoute/ProtectedRoute";
import AdminRoute from "./components/adminRoute/AdminRoute";
import NotFound from "./pages/notFound/NotFound";

function App() {
  return (
    <Routes>
      <Route element={<MainLayout />}>
        <Route path="/products" element={<Products />} />
        <Route path="/products/:slug" element={<ProductDetail />} />
        <Route path="/cart" element={<Cart />} />
        <Route path="/checkout" element={<Checkout />} />
        <Route path="/order/success" element={<OrderSuccess />} />
        <Route path="/track-order" element={<TrackOrder />} />
        <Route path="/" element={<Home />} />
        <Route path="/about" element={<About />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route element={<ProtectedRoute />}>
          <Route path="/account" element={<Account />} />
          <Route path="/account/orders" element={<AccountOrders />} />
          <Route
            path="/account/orders/:code"
            element={<AccountOrderDetail />}
          />
        </Route>
        <Route element={<AdminRoute />}>
          <Route path="/admin" element={<AdminLayout />}>
            <Route index element={<AdminDashboard />} />
            <Route path="orders" element={<AdminOrders />} />
            <Route path="orders/:code" element={<AdminOrderDetail />} />
            <Route path="products" element={<AdminProducts />} />
            <Route path="products/new" element={<AdminProductForm />} />
            <Route path="products/:id" element={<AdminProductForm />} />
            <Route path="categories" element={<AdminCategories />} />
            <Route path="banners" element={<AdminBanners />} />
            <Route path="inventory" element={<AdminInventory />} />
            <Route path="customers" element={<AdminCustomers />} />
            <Route path="reports" element={<AdminReports />} />
          </Route>
        </Route>
      </Route>
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}

export default App;
