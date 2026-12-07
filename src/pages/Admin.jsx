import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Check,
  Edit3,
  IndianRupee,
  LogOut,
  Package,
  Plus,
  RefreshCw,
  Search,
  Shield,
  ShoppingBag,
  Trash2,
  Users,
  X,
} from "lucide-react";
import axiosInstance from "../api/axiosInstance";
import LazyImage from "../components/product/LazyImage";
import { useApp } from "../context/appContext";

const ORDER_STATUSES = [
  "Pending",
  "Processing",
  "Shipped",
  "Delivered",
  "Cancelled",
];

const STATUS_BADGE = {
  Pending: "bg-amber-50 text-amber-700 border-amber-200",
  Processing: "bg-blue-50 text-blue-700 border-blue-200",
  Shipped: "bg-indigo-50 text-indigo-700 border-indigo-200",
  Delivered: "bg-green-50 text-green-700 border-green-200",
  Cancelled: "bg-red-50 text-red-700 border-red-200",
};

const EMPTY_PRODUCT_FORM = {
  name: "",
  category: "Electronics",
  price: "",
  stock: "",
  image: "",
  description: "",
};

function AdminLoginForm({ currentUser, onLoginSuccess }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");

    if (!email.trim() || !password) {
      setError("Please enter both admin email and password.");
      return;
    }

    try {
      setLoading(true);
      const res = await axiosInstance.post("/admin/login", {
        email: email.trim(),
        password,
      });

      const loggedInUser = res.data?.user;
      if (loggedInUser) {
        localStorage.setItem("user", JSON.stringify(loggedInUser));
        onLoginSuccess?.(loggedInUser);
      }
    } catch (err) {
      console.error("Admin login failed:", err);
      setError(
        err.response?.data?.message || "Invalid admin credentials."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-[80vh] bg-gray-50 flex items-center justify-center px-4 py-12">
      <div className="max-w-md w-full bg-white rounded-2xl border border-gray-200 shadow-sm p-8">
        <div className="text-center mb-6">
          <div className="w-14 h-14 mx-auto rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
            <Shield className="w-7 h-7" />
          </div>
          <h1 className="mt-4 text-2xl font-extrabold text-gray-900">
            Admin Portal
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            Sign in with an administrator account to manage Xcart
          </p>
        </div>

        {currentUser && currentUser.role !== "admin" && (
          <div className="mb-4 p-3 text-xs text-amber-800 bg-amber-50 border border-amber-200 rounded-lg">
            Currently signed in as <strong>{currentUser.email}</strong> (user).
            Administrator privileges are required.
          </div>
        )}

        {error && (
          <div className="mb-4 p-3 text-sm text-red-700 bg-red-50 border border-red-200 rounded-lg">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label
              htmlFor="admin-email"
              className="block text-sm font-medium text-gray-700 mb-1"
            >
              Admin Email
            </label>
            <input
              id="admin-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@xcart.com"
              className="w-full px-4 py-2.5 text-sm bg-gray-50 border border-gray-300 rounded-lg focus:bg-white focus:border-indigo-500 focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="admin-password"
              className="block text-sm font-medium text-gray-700 mb-1"
            >
              Password
            </label>
            <div className="relative">
              <input
                id="admin-password"
                type={showPassword ? "text" : "password"}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full px-4 py-2.5 pr-16 text-sm bg-gray-50 border border-gray-300 rounded-lg focus:bg-white focus:border-indigo-500 focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-semibold text-indigo-600 hover:text-indigo-800 cursor-pointer"
              >
                {showPassword ? "Hide" : "Show"}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-2.5 px-4 text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-400 rounded-lg shadow-sm transition cursor-pointer"
          >
            {loading ? "Verifying..." : "Sign In to Admin"}
          </button>
        </form>

        <div className="mt-6 text-center">
          <Link
            to="/"
            className="text-sm font-medium text-gray-500 hover:text-indigo-600"
          >
            ← Back to Storefront
          </Link>
        </div>
      </div>
    </div>
  );
}

function ProductFormModal({
  initialProduct,
  onClose,
  onSave,
  submitting,
  error,
}) {
  const [form, setForm] = useState(() =>
    initialProduct
      ? {
          name: initialProduct.name || "",
          category: initialProduct.category || "Electronics",
          price: String(initialProduct.price ?? ""),
          stock: String(initialProduct.stock ?? ""),
          image: initialProduct.image || "",
          description: initialProduct.description || "",
        }
      : EMPTY_PRODUCT_FORM
  );

  function updateField(field, value) {
    setForm((prev) => ({ ...prev, [field]: value }));
  }

  function handleSubmit(e) {
    e.preventDefault();
    onSave({
      ...form,
      price: Number(form.price),
      stock: Number(form.stock),
    });
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4"
    >
      <div className="bg-white rounded-2xl border border-gray-200 shadow-xl max-w-lg w-full max-h-[90vh] overflow-y-auto p-6">
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-xl font-bold text-gray-900">
            {initialProduct ? "Edit Product" : "Add New Product"}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="p-1.5 text-gray-400 hover:text-gray-700 rounded-lg cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {error && (
          <div className="mb-4 p-3 text-sm text-red-700 bg-red-50 border border-red-200 rounded-lg">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1">
              Product Name
            </label>
            <input
              type="text"
              required
              value={form.name}
              onChange={(e) => updateField("name", e.target.value)}
              placeholder="Wireless Headphones"
              className="w-full px-3.5 py-2 text-sm bg-gray-50 border border-gray-300 rounded-lg focus:bg-white focus:border-indigo-500 focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">
                Category
              </label>
              <input
                type="text"
                required
                value={form.category}
                onChange={(e) => updateField("category", e.target.value)}
                placeholder="Electronics"
                className="w-full px-3.5 py-2 text-sm bg-gray-50 border border-gray-300 rounded-lg focus:bg-white focus:border-indigo-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">
                Price (₹)
              </label>
              <input
                type="number"
                required
                min="0"
                step="0.01"
                value={form.price}
                onChange={(e) => updateField("price", e.target.value)}
                placeholder="999"
                className="w-full px-3.5 py-2 text-sm bg-gray-50 border border-gray-300 rounded-lg focus:bg-white focus:border-indigo-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">
                Stock
              </label>
              <input
                type="number"
                required
                min="0"
                step="1"
                value={form.stock}
                onChange={(e) => updateField("stock", e.target.value)}
                placeholder="25"
                className="w-full px-3.5 py-2 text-sm bg-gray-50 border border-gray-300 rounded-lg focus:bg-white focus:border-indigo-500 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1">
              Image URL
            </label>
            <input
              type="url"
              required
              value={form.image}
              onChange={(e) => updateField("image", e.target.value)}
              placeholder="https://images.unsplash.com/..."
              className="w-full px-3.5 py-2 text-sm bg-gray-50 border border-gray-300 rounded-lg focus:bg-white focus:border-indigo-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1">
              Description
            </label>
            <textarea
              required
              rows={3}
              value={form.description}
              onChange={(e) => updateField("description", e.target.value)}
              placeholder="Describe key features, specs, and materials..."
              className="w-full px-3.5 py-2 text-sm bg-gray-50 border border-gray-300 rounded-lg focus:bg-white focus:border-indigo-500 focus:outline-none"
            />
          </div>

          <div className="pt-2 flex justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-sm font-semibold text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-lg cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="px-5 py-2 text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-400 rounded-lg cursor-pointer"
            >
              {submitting
                ? "Saving..."
                : initialProduct
                ? "Update Product"
                : "Create Product"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function AdminDashboard({ user, onLogout }) {
  const [activeTab, setActiveTab] = useState("products");
  const [users, setUsers] = useState([]);
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [orderStatusFilter, setOrderStatusFilter] = useState("All");

  // Product modal & delete state
  const [modalOpen, setModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [savingProduct, setSavingProduct] = useState(false);
  const [modalError, setModalError] = useState("");
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);
  const [busyId, setBusyId] = useState(null);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let ignore = false;

    async function fetchDashboardData() {
      try {
        const [usersRes, productsRes, ordersRes] = await Promise.all([
          axiosInstance.get("/admin/users"),
          axiosInstance.get("/admin/products"),
          axiosInstance.get("/admin/orders"),
        ]);

        if (ignore) return;

        setUsers(Array.isArray(usersRes.data?.users) ? usersRes.data.users : []);
        setProducts(
          Array.isArray(productsRes.data?.products)
            ? productsRes.data.products
            : []
        );
        setOrders(
          Array.isArray(ordersRes.data?.orders) ? ordersRes.data.orders : []
        );
        setError("");
      } catch (err) {
        if (!ignore) {
          console.error("Failed to load admin data:", err);
          setError(
            err.response?.data?.message ||
              "Failed to load admin dashboard data."
          );
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    }

    fetchDashboardData();
    return () => {
      ignore = true;
    };
  }, [reloadKey]);

  function handleRefresh() {
    setLoading(true);
    setReloadKey((k) => k + 1);
  }

  function openAddModal() {
    setEditingProduct(null);
    setModalError("");
    setModalOpen(true);
  }

  function openEditModal(product) {
    setEditingProduct(product);
    setModalError("");
    setModalOpen(true);
  }

  async function handleSaveProduct(formData) {
    try {
      setSavingProduct(true);
      setModalError("");

      if (editingProduct) {
        const res = await axiosInstance.put(
          `/admin/products/${editingProduct._id}`,
          formData
        );
        const updated = res.data?.product;
        if (updated) {
          setProducts((prev) =>
            prev.map((p) => (p._id === updated._id ? updated : p))
          );
        }
      } else {
        const res = await axiosInstance.post("/admin/products", formData);
        const created = res.data?.product;
        if (created) {
          setProducts((prev) => [created, ...prev]);
        }
      }

      setModalOpen(false);
    } catch (err) {
      console.error("Save product error:", err);
      setModalError(
        err.response?.data?.message || "Failed to save product."
      );
    } finally {
      setSavingProduct(false);
    }
  }

  async function handleDeleteProduct(productId) {
    try {
      setBusyId(productId);
      await axiosInstance.delete(`/admin/products/${productId}`);
      setProducts((prev) => prev.filter((p) => p._id !== productId));
      setConfirmDeleteId(null);
    } catch (err) {
      console.error("Delete product error:", err);
      setError(err.response?.data?.message || "Failed to delete product.");
    } finally {
      setBusyId(null);
    }
  }

  async function handleOrderStatusChange(orderId, status) {
    try {
      setBusyId(orderId);
      const res = await axiosInstance.patch(`/admin/orders/${orderId}/status`, {
        status,
      });
      const updated = res.data?.order;
      if (updated) {
        setOrders((prev) =>
          prev.map((o) => (o._id === orderId ? updated : o))
        );
        // Refresh product stock counts in case order was cancelled/reactivated
        const prodRes = await axiosInstance.get("/admin/products");
        if (Array.isArray(prodRes.data?.products)) {
          setProducts(prodRes.data.products);
        }
      }
    } catch (err) {
      console.error("Order status update error:", err);
      setError(
        err.response?.data?.message || "Failed to update order status."
      );
    } finally {
      setBusyId(null);
    }
  }

  async function handleToggleUserStatus(targetUser) {
    const nextStatus = targetUser.status === "blocked" ? "active" : "blocked";
    try {
      setBusyId(targetUser._id);
      const res = await axiosInstance.patch(
        `/admin/users/${targetUser._id}/status`,
        { status: nextStatus }
      );
      const updated = res.data?.user;
      if (updated) {
        setUsers((prev) =>
          prev.map((u) => (u._id === targetUser._id ? updated : u))
        );
      }
    } catch (err) {
      console.error("User status update error:", err);
      setError(err.response?.data?.message || "Failed to update user status.");
    } finally {
      setBusyId(null);
    }
  }

  const totalRevenue = orders
    .filter((o) => o.status !== "Cancelled")
    .reduce((sum, o) => sum + Number(o.totalAmount || 0), 0);

  const normalizedSearch = search.trim().toLowerCase();

  const filteredProducts = products.filter(
    (p) =>
      p.name?.toLowerCase().includes(normalizedSearch) ||
      p.category?.toLowerCase().includes(normalizedSearch)
  );

  const filteredUsers = users.filter(
    (u) =>
      u.name?.toLowerCase().includes(normalizedSearch) ||
      u.email?.toLowerCase().includes(normalizedSearch)
  );

  const filteredOrders = orders.filter((o) => {
    const matchesStatus =
      orderStatusFilter === "All" || o.status === orderStatusFilter;
    const matchesQuery =
      !normalizedSearch ||
      o._id?.toLowerCase().includes(normalizedSearch) ||
      o.user?.name?.toLowerCase().includes(normalizedSearch) ||
      o.user?.email?.toLowerCase().includes(normalizedSearch);
    return matchesStatus && matchesQuery;
  });

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        {/* Admin Header */}
        <div className="bg-white rounded-2xl border border-gray-200 shadow-xs p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-indigo-600 text-white flex items-center justify-center shrink-0">
              <Shield className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-xl sm:text-2xl font-extrabold text-gray-900">
                Admin Dashboard
              </h1>
              <p className="text-xs sm:text-sm text-gray-500">
                Signed in as {user.name} ({user.email})
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={handleRefresh}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-lg cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              Refresh
            </button>
            <button
              type="button"
              onClick={onLogout}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-red-600 bg-red-50 hover:bg-red-100 rounded-lg cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              Logout
            </button>
          </div>
        </div>

        {/* Summary KPI Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white rounded-xl border border-gray-200 p-4 sm:p-5">
            <div className="flex items-center justify-between text-gray-500 text-xs font-medium">
              <span>TOTAL PRODUCTS</span>
              <ShoppingBag className="w-4 h-4 text-indigo-600" />
            </div>
            <p className="mt-2 text-2xl font-extrabold text-gray-900">
              {products.length}
            </p>
          </div>

          <div className="bg-white rounded-xl border border-gray-200 p-4 sm:p-5">
            <div className="flex items-center justify-between text-gray-500 text-xs font-medium">
              <span>TOTAL ORDERS</span>
              <Package className="w-4 h-4 text-indigo-600" />
            </div>
            <p className="mt-2 text-2xl font-extrabold text-gray-900">
              {orders.length}
            </p>
          </div>

          <div className="bg-white rounded-xl border border-gray-200 p-4 sm:p-5">
            <div className="flex items-center justify-between text-gray-500 text-xs font-medium">
              <span>TOTAL USERS</span>
              <Users className="w-4 h-4 text-indigo-600" />
            </div>
            <p className="mt-2 text-2xl font-extrabold text-gray-900">
              {users.length}
            </p>
          </div>

          <div className="bg-white rounded-xl border border-gray-200 p-4 sm:p-5">
            <div className="flex items-center justify-between text-gray-500 text-xs font-medium">
              <span>REVENUE</span>
              <IndianRupee className="w-4 h-4 text-green-600" />
            </div>
            <p className="mt-2 text-2xl font-extrabold text-gray-900">
              ₹{totalRevenue.toLocaleString("en-IN")}
            </p>
          </div>
        </div>

        {error && (
          <div className="p-4 bg-red-50 border border-red-200 rounded-xl flex items-center justify-between gap-4">
            <p className="text-sm font-medium text-red-700">{error}</p>
            <button
              type="button"
              onClick={() => setError("")}
              className="text-xs font-semibold text-red-700 underline cursor-pointer"
            >
              Dismiss
            </button>
          </div>
        )}

        {/* Tabs & Controls */}
        <div className="bg-white rounded-2xl border border-gray-200 shadow-xs overflow-hidden">
          <div className="p-4 sm:px-6 border-b border-gray-200 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-2">
              {[
                { id: "products", label: `Products (${products.length})` },
                { id: "orders", label: `Orders (${orders.length})` },
                { id: "users", label: `Users (${users.length})` },
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => {
                    setActiveTab(tab.id);
                    setSearch("");
                  }}
                  className={`px-4 py-2 text-sm font-semibold rounded-lg transition cursor-pointer ${
                    activeTab === tab.id
                      ? "bg-indigo-600 text-white"
                      : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <div className="relative flex-1 sm:w-64">
                <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder={`Search ${activeTab}...`}
                  className="w-full pl-9 pr-3 py-2 text-sm bg-gray-50 border border-gray-200 rounded-lg focus:bg-white focus:border-indigo-500 focus:outline-none"
                />
              </div>

              {activeTab === "orders" && (
                <select
                  value={orderStatusFilter}
                  onChange={(e) => setOrderStatusFilter(e.target.value)}
                  className="px-3 py-2 text-sm bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:border-indigo-500"
                >
                  <option value="All">All Statuses</option>
                  {ORDER_STATUSES.map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>
              )}

              {activeTab === "products" && (
                <button
                  type="button"
                  onClick={openAddModal}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg shadow-xs cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  Add Product
                </button>
              )}
            </div>
          </div>

          {loading ? (
            <div className="p-16 text-center">
              <div className="w-10 h-10 mx-auto border-4 border-indigo-600 border-t-transparent rounded-full animate-spin" />
              <p className="mt-3 text-sm text-gray-500">
                Loading {activeTab}...
              </p>
            </div>
          ) : activeTab === "products" ? (
            /* Products Table */
            filteredProducts.length === 0 ? (
              <div className="p-12 text-center text-sm text-gray-500">
                No products match your search.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-gray-50 border-b border-gray-200 text-xs font-semibold uppercase tracking-wider text-gray-500">
                      <th className="py-3.5 px-5">Product</th>
                      <th className="py-3.5 px-4">Category</th>
                      <th className="py-3.5 px-4">Price</th>
                      <th className="py-3.5 px-4">Stock</th>
                      <th className="py-3.5 px-5 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100 text-sm">
                    {filteredProducts.map((product) => (
                      <tr key={product._id} className="hover:bg-gray-50/70">
                        <td className="py-3.5 px-5">
                          <div className="flex items-center gap-3 min-w-[220px]">
                            <LazyImage
                              src={product.image}
                              alt={product.name}
                              wrapperClassName="w-12 h-12 rounded-lg border border-gray-100 shrink-0"
                              className="w-12 h-12 object-cover"
                            />
                            <div className="min-w-0">
                              <p className="font-semibold text-gray-900 truncate max-w-xs">
                                {product.name}
                              </p>
                              <p className="text-xs text-gray-500 truncate max-w-xs">
                                {product.description}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="py-3.5 px-4 text-gray-700">
                          <span className="px-2.5 py-1 text-xs font-medium rounded-full bg-gray-100 text-gray-700">
                            {product.category}
                          </span>
                        </td>
                        <td className="py-3.5 px-4 font-semibold text-gray-900">
                          ₹{Number(product.price || 0).toLocaleString("en-IN")}
                        </td>
                        <td className="py-3.5 px-4">
                          <span
                            className={`px-2.5 py-1 text-xs font-semibold rounded-full ${
                              product.stock <= 0
                                ? "bg-red-50 text-red-700"
                                : product.stock <= 10
                                ? "bg-amber-50 text-amber-700"
                                : "bg-green-50 text-green-700"
                            }`}
                          >
                            {product.stock}
                          </span>
                        </td>
                        <td className="py-3.5 px-5 text-right">
                          <div className="inline-flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => openEditModal(product)}
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold text-indigo-600 bg-indigo-50 hover:bg-indigo-100 rounded-lg cursor-pointer"
                            >
                              <Edit3 className="w-3.5 h-3.5" />
                              Edit
                            </button>

                            {confirmDeleteId === product._id ? (
                              <div className="inline-flex items-center gap-1">
                                <button
                                  type="button"
                                  disabled={busyId === product._id}
                                  onClick={() =>
                                    handleDeleteProduct(product._id)
                                  }
                                  className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold text-white bg-red-600 hover:bg-red-700 rounded-lg cursor-pointer"
                                >
                                  <Check className="w-3.5 h-3.5" />
                                  Confirm
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setConfirmDeleteId(null)}
                                  className="px-2 py-1.5 text-xs font-medium text-gray-600 bg-gray-100 hover:bg-gray-200 rounded-lg cursor-pointer"
                                >
                                  Cancel
                                </button>
                              </div>
                            ) : (
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteId(product._id)}
                                className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold text-red-600 bg-red-50 hover:bg-red-100 rounded-lg cursor-pointer"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                                Delete
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )
          ) : activeTab === "orders" ? (
            /* Orders List */
            filteredOrders.length === 0 ? (
              <div className="p-12 text-center text-sm text-gray-500">
                No orders found.
              </div>
            ) : (
              <div className="divide-y divide-gray-200">
                {filteredOrders.map((order) => (
                  <div
                    key={order._id}
                    className="p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4 hover:bg-gray-50/50"
                  >
                    <div className="space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2.5">
                        <span className="font-mono text-xs font-bold text-gray-900 bg-gray-100 px-2 py-0.5 rounded">
                          #{order._id.slice(-8).toUpperCase()}
                        </span>
                        <span
                          className={`px-2.5 py-0.5 text-xs font-semibold rounded-full border ${
                            STATUS_BADGE[order.status] ||
                            "bg-gray-100 text-gray-700"
                          }`}
                        >
                          {order.status}
                        </span>
                        <span className="text-xs text-gray-500">
                          {new Date(order.createdAt).toLocaleString("en-IN")}
                        </span>
                      </div>

                      <p className="text-sm font-semibold text-gray-900">
                        {order.user?.name || "Customer"}{" "}
                        <span className="font-normal text-gray-500">
                          ({order.user?.email || "N/A"})
                        </span>
                      </p>

                      <p className="text-xs text-gray-600">
                        {order.items
                          ?.map((item) => `${item.name} × ${item.quantity}`)
                          .join(", ")}
                      </p>

                      {order.shippingAddress && (
                        <p className="text-xs text-gray-500">
                          {order.shippingAddress.address},{" "}
                          {order.shippingAddress.city} -{" "}
                          {order.shippingAddress.postalCode} |{" "}
                          {order.shippingAddress.phone}
                        </p>
                      )}
                    </div>

                    <div className="flex items-center justify-between lg:justify-end gap-4 shrink-0">
                      <div className="text-left lg:text-right">
                        <p className="text-xs text-gray-500">
                          {order.paymentMethod || "COD"}
                        </p>
                        <p className="text-lg font-bold text-gray-900">
                          ₹
                          {Number(order.totalAmount || 0).toLocaleString(
                            "en-IN"
                          )}
                        </p>
                      </div>

                      <select
                        aria-label={`Update status for order ${order._id}`}
                        disabled={busyId === order._id}
                        value={order.status}
                        onChange={(e) =>
                          handleOrderStatusChange(order._id, e.target.value)
                        }
                        className="px-3 py-2 text-xs font-semibold bg-white border border-gray-300 rounded-lg focus:outline-none focus:border-indigo-500 cursor-pointer"
                      >
                        {ORDER_STATUSES.map((st) => (
                          <option key={st} value={st}>
                            {st}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                ))}
              </div>
            )
          ) : /* Users Table */
          filteredUsers.length === 0 ? (
            <div className="p-12 text-center text-sm text-gray-500">
              No users found.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-gray-50 border-b border-gray-200 text-xs font-semibold uppercase tracking-wider text-gray-500">
                    <th className="py-3.5 px-5">User</th>
                    <th className="py-3.5 px-4">Role</th>
                    <th className="py-3.5 px-4">Status</th>
                    <th className="py-3.5 px-4">Joined</th>
                    <th className="py-3.5 px-5 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 text-sm">
                  {filteredUsers.map((u) => {
                    const isSelf = String(u._id) === String(user.id);
                    const isBlocked = u.status === "blocked";

                    return (
                      <tr key={u._id} className="hover:bg-gray-50/70">
                        <td className="py-3.5 px-5">
                          <p className="font-semibold text-gray-900">
                            {u.name}
                          </p>
                          <p className="text-xs text-gray-500">{u.email}</p>
                        </td>
                        <td className="py-3.5 px-4">
                          <span
                            className={`px-2.5 py-0.5 text-xs font-semibold rounded-full capitalize ${
                              u.role === "admin"
                                ? "bg-indigo-50 text-indigo-700"
                                : "bg-gray-100 text-gray-700"
                            }`}
                          >
                            {u.role}
                          </span>
                        </td>
                        <td className="py-3.5 px-4">
                          <span
                            className={`px-2.5 py-0.5 text-xs font-semibold rounded-full capitalize ${
                              isBlocked
                                ? "bg-red-50 text-red-700"
                                : "bg-green-50 text-green-700"
                            }`}
                          >
                            {u.status || "active"}
                          </span>
                        </td>
                        <td className="py-3.5 px-4 text-xs text-gray-500">
                          {new Date(u.createdAt).toLocaleDateString("en-IN", {
                            day: "numeric",
                            month: "short",
                            year: "numeric",
                          })}
                        </td>
                        <td className="py-3.5 px-5 text-right">
                          <button
                            type="button"
                            disabled={isSelf || busyId === u._id}
                            onClick={() => handleToggleUserStatus(u)}
                            className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${
                              isBlocked
                                ? "text-green-700 bg-green-50 hover:bg-green-100"
                                : "text-red-600 bg-red-50 hover:bg-red-100"
                            }`}
                          >
                            {isSelf
                              ? "Current Admin"
                              : isBlocked
                              ? "Unblock"
                              : "Block"}
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {modalOpen && (
        <ProductFormModal
          initialProduct={editingProduct}
          onClose={() => setModalOpen(false)}
          onSave={handleSaveProduct}
          submitting={savingProduct}
          error={modalError}
        />
      )}
    </div>
  );
}

export default function Admin() {
  const { user, setUser: onLoginSuccess, logout: onLogout } = useApp();

  if (!user || user.role !== "admin") {
    return (
      <AdminLoginForm
        currentUser={user}
        onLoginSuccess={onLoginSuccess}
      />
    );
  }

  return <AdminDashboard user={user} onLogout={onLogout} />;
}
