import axios from 'axios'

// Set VITE_API_URL in your deployment environment to your backend URL.
// Local development uses localhost; production frontend uses your backend Vercel app.
const API_BASE_URL =
  import.meta.env.VITE_API_URL ||
  (typeof window !== 'undefined' && (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1')
    ? 'http://localhost:5000'
    : 'https://kayto-ecommerce-updated-3ipn.vercel.app')

const api = axios.create({
  baseURL: API_BASE_URL,
})

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('kayto_token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem('kayto_token')
      localStorage.removeItem('kayto_user')
    }
    return Promise.reject(err)
  }
)

// ---------- Auth ----------
export const signup = (data) => api.post('/api/auth/signup', data)
export const login = (data) => api.post('/api/auth/login', data)
export const getMe = () => api.get('/api/auth/me')
export const forgotPassword = (email) => api.post('/api/auth/forgot-password', { email })
export const resetPassword = (data) => api.post('/api/auth/reset-password', data)

// ---------- Categories ----------
export const getCategories = () => api.get('/api/categories')
export const createCategory = (data) => api.post('/api/categories', data)
export const deleteCategory = (id) => api.delete(`/api/categories/${id}`)

// ---------- Products ----------
export const getProducts = (params) => api.get('/api/products', { params })
export const getProduct = (id) => api.get(`/api/products/${id}`)
export const createProduct = (data) => api.post('/api/products', data)
export const updateProduct = (id, data) => api.put(`/api/products/${id}`, data)
export const deleteProduct = (id) => api.delete(`/api/products/${id}`)

// ---------- Orders ----------
export const createOrder = (data) => api.post('/api/orders', data)
export const getMyOrders = () => api.get('/api/orders/my')
export const getAllOrders = () => api.get('/api/orders')
export const updateOrderStatus = (id, status) => api.put(`/api/orders/${id}/status`, { status })
export const updatePaymentStatus = (id, payment_status) => api.put(`/api/orders/${id}/payment-status`, { payment_status })
export const confirmOrderReceived = (id) => api.put(`/api/orders/${id}/confirm-received`)
export const submitOrderReviews = (id, reviews) => api.post(`/api/orders/${id}/reviews`, { reviews })

// ---------- Admin ----------
export const getDashboardStats = () => api.get('/api/admin/dashboard')

// ---------- Vendors ----------
export const getVendors = () => api.get('/api/vendors')
export const getVendor = (id) => api.get(`/api/vendors/${id}`)
export const getVendorProducts = (id) => api.get(`/api/vendors/${id}/products`)
export const getMyVendorProducts = () => api.get('/api/vendors/me/products')
export const createMyVendorProduct = (data) => api.post('/api/vendors/me/products', data)
export const updateMyVendorProduct = (id, data) => api.put(`/api/vendors/me/products/${id}`, data)
export const deleteMyVendorProduct = (id) => api.delete(`/api/vendors/me/products/${id}`)

// Verification
export const sendVerification = (email) => api.post('/api/auth/send-verification', { email })
export const verifyCode = (email, code) => api.post('/api/auth/verify-code', { email, code })

// Orders tracking / sellers
export const addOrderTracking = (orderId, data) => api.put(`/api/orders/${orderId}/tracking`, data)
export const getOrderSellers = (orderId) => api.get(`/api/orders/${orderId}/sellers`)

// ---------- Vendor: orders & delivery ----------
export const getMyVendorOrders = () => api.get('/api/vendors/me/orders')
export const markVendorOrderDelivered = (orderId) => api.put(`/api/vendors/me/orders/${orderId}/deliver`)

// ---------- Vendor: promotions ----------
export const getMyPromotions = () => api.get('/api/vendors/me/promotions')
export const createPromotion = (data) => api.post('/api/vendors/me/promotions', data)
export const deletePromotion = (id) => api.delete(`/api/vendors/me/promotions/${id}`)
export const getActivePromotions = () => api.get('/api/promotions/active')

// ---------- Messaging (buyer <-> seller chat) ----------
export const sendMessage = (data) => api.post('/api/messages', data)
export const getMessageThread = (params) => api.get('/api/messages/thread', { params })
export const getMessageThreads = () => api.get('/api/messages/threads')

// ---------- Product URL preview (seller: paste a link, get image+title) ----------
export const fetchLinkPreview = (url) => api.get('/api/utils/fetch-preview', { params: { url } })

// ---------- Admin: delayed orders ----------
export const getDelayedOrders = () => api.get('/api/admin/delayed-orders')

export default api
