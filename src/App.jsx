import { Routes, Route, Navigate } from 'react-router-dom'
import { useAuth } from './context/AuthContext'
import Layout from './layouts/Layout'
import Login from './pages/Login'
import Register from './pages/Register'
import Dashboard from './pages/Dashboard'
import Products from './pages/Products'
import ProductDetail from './pages/ProductDetail'
import CreateProduct from './pages/CreateProduct'
import Vehicles from './pages/Vehicles'
import VehicleDetail from './pages/VehicleDetail'
import CreateVehicle from './pages/CreateVehicle'
import Orders from './pages/Orders'
import OrderDetail from './pages/OrderDetail'
import Checkout from './pages/Checkout'
import PaymentUpload from './pages/PaymentUpload'
import Profile from './pages/Profile'
import AdminDashboard from './pages/admin/AdminDashboard'
import PendingProducts from './pages/admin/PendingProducts'
import PendingVehicles from './pages/admin/PendingVehicles'
import PendingPayments from './pages/admin/PendingPayments'
import MyProducts from './pages/MyProducts'
import MyVehicles from './pages/MyVehicles'

function PrivateRoute({ children, adminOnly }) {
  const { user, isAdmin } = useAuth()
  if (!user) return <Navigate to="/login" replace />
  if (adminOnly && !isAdmin) return <Navigate to="/" replace />
  return children
}

function PublicOnly({ children }) {
  const { user } = useAuth()
  if (user) return <Navigate to="/" replace />
  return children
}

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<PublicOnly><Login /></PublicOnly>} />
      <Route path="/register" element={<PublicOnly><Register /></PublicOnly>} />
      <Route path="/" element={<PrivateRoute><Layout /></PrivateRoute>}>
        <Route index element={<Dashboard />} />
        <Route path="products" element={<Products />} />
        <Route path="products/my" element={<MyProducts />} />
        <Route path="products/new" element={<CreateProduct />} />
        <Route path="products/:id" element={<ProductDetail />} />
        <Route path="vehicles" element={<Vehicles />} />
        <Route path="vehicles/my" element={<MyVehicles />} />
        <Route path="vehicles/new" element={<CreateVehicle />} />
        <Route path="vehicles/:id" element={<VehicleDetail />} />
        <Route path="orders" element={<Orders />} />
        <Route path="orders/new" element={<Checkout />} />
        <Route path="orders/:id" element={<OrderDetail />} />
        <Route path="payments/:id/upload" element={<PaymentUpload />} />
        <Route path="profile" element={<Profile />} />
        <Route path="admin" element={<PrivateRoute adminOnly><AdminDashboard /></PrivateRoute>} />
        <Route path="admin/products" element={<PrivateRoute adminOnly><PendingProducts /></PrivateRoute>} />
        <Route path="admin/vehicles" element={<PrivateRoute adminOnly><PendingVehicles /></PrivateRoute>} />
        <Route path="admin/payments" element={<PrivateRoute adminOnly><PendingPayments /></PrivateRoute>} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
