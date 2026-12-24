import { Routes, Route } from 'react-router-dom'
import Navbar from './components/Navbar.jsx'
import Footer from './components/Footer.jsx'
import CartDrawer from './components/CartDrawer.jsx'
import { RequireAuth, RequireAdmin, RequireVendor } from './components/ProtectedRoute.jsx'

import Home from './pages/Home.jsx'
import Catalog from './pages/Catalog.jsx'
import ProductDetail from './pages/ProductDetail.jsx'
import Checkout from './pages/Checkout.jsx'
import Login from './pages/Login.jsx'
import Signup from './pages/Signup.jsx'
import Profile from './pages/Profile.jsx'
import Verify from './pages/Verify.jsx'
import ForgotPassword from './pages/ForgotPassword.jsx'
import Messages from './pages/Messages.jsx'
import NotFound from './pages/NotFound.jsx'

import AdminDashboard from './pages/admin/AdminDashboard.jsx'
import AdminProducts from './pages/admin/AdminProducts.jsx'
import AdminOrders from './pages/admin/AdminOrders.jsx'
import AdminCategories from './pages/admin/AdminCategories.jsx'
import VendorDashboard from './pages/vendor/VendorDashboard.jsx'
import VendorNewProduct from './pages/vendor/VendorNewProduct.jsx'
import VendorEditProduct from './pages/vendor/VendorEditProduct.jsx'
import VendorOrders from './pages/vendor/VendorOrders.jsx'
import VendorPromotions from './pages/vendor/VendorPromotions.jsx'

function StoreLayout({ children }) {
  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <CartDrawer />
      <main className="flex-1">{children}</main>
      <Footer />
    </div>
  )
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<StoreLayout><Home /></StoreLayout>} />
      <Route path="/catalog" element={<StoreLayout><Catalog /></StoreLayout>} />
      <Route path="/product/:id" element={<StoreLayout><ProductDetail /></StoreLayout>} />
      <Route path="/login" element={<StoreLayout><Login /></StoreLayout>} />
      <Route path="/signup" element={<StoreLayout><Signup /></StoreLayout>} />
      <Route
        path="/checkout"
        element={
          <StoreLayout>
            <RequireAuth>
              <Checkout />
            </RequireAuth>
          </StoreLayout>
        }
      />
      <Route
        path="/profile"
        element={
          <StoreLayout>
            <RequireAuth>
              <Profile />
            </RequireAuth>
          </StoreLayout>
        }
      />

      <Route path="/verify" element={<StoreLayout><Verify /></StoreLayout>} />
      <Route path="/forgot-password" element={<StoreLayout><ForgotPassword /></StoreLayout>} />

      <Route
        path="/messages"
        element={
          <StoreLayout>
            <RequireAuth>
              <Messages />
            </RequireAuth>
          </StoreLayout>
        }
      />

      <Route
        path="/admin"
        element={
          <RequireAdmin>
            <AdminDashboard />
          </RequireAdmin>
        }
      />
      <Route
        path="/admin/products"
        element={
          <RequireAdmin>
            <AdminProducts />
          </RequireAdmin>
        }
      />
      <Route
        path="/admin/orders"
        element={
          <RequireAdmin>
            <AdminOrders />
          </RequireAdmin>
        }
      />
      <Route
        path="/admin/categories"
        element={
          <RequireAdmin>
            <AdminCategories />
          </RequireAdmin>
        }
      />

      <Route
        path="/vendor"
        element={
          <RequireVendor>
            <VendorDashboard />
          </RequireVendor>
        }
      />

      <Route
        path="/vendor/products/new"
        element={
          <RequireVendor>
            <VendorNewProduct />
          </RequireVendor>
        }
      />

      <Route
        path="/vendor/products/:id/edit"
        element={
          <RequireVendor>
            <VendorEditProduct />
          </RequireVendor>
        }
      />

      <Route
        path="/vendor/orders"
        element={
          <RequireVendor>
            <VendorOrders />
          </RequireVendor>
        }
      />

      <Route
        path="/vendor/promotions"
        element={
          <RequireVendor>
            <VendorPromotions />
          </RequireVendor>
        }
      />

      <Route path="*" element={<StoreLayout><NotFound /></StoreLayout>} />
    </Routes>
  )
}
