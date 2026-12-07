import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Calendar,
  LogOut,
  MapPin,
  Package,
  ShoppingBag,
  User,
} from "lucide-react";
import axiosInstance from "../api/axiosInstance";
import LazyImage from "../components/product/LazyImage";
import { useApp } from "../context/appContext";

const STATUS_STYLES = {
  Pending: "bg-amber-50 text-amber-700 border-amber-200",
  Processing: "bg-blue-50 text-blue-700 border-blue-200",
  Shipped: "bg-indigo-50 text-indigo-700 border-indigo-200",
  Delivered: "bg-green-50 text-green-700 border-green-200",
  Cancelled: "bg-red-50 text-red-700 border-red-200",
};

function SignedOutAccount() {
  return (
    <div className="min-h-[75vh] bg-gray-50 flex items-center justify-center px-4 py-16">
      <div className="max-w-md w-full bg-white rounded-2xl border border-gray-200 shadow-sm p-8 text-center">
        <div className="w-16 h-16 mx-auto rounded-full bg-indigo-50 flex items-center justify-center text-indigo-600">
          <User className="w-8 h-8" />
        </div>
        <h1 className="mt-4 text-xl font-bold text-gray-900">
          Sign in to view your account
        </h1>
        <p className="mt-2 text-sm text-gray-500">
          Access your profile details, track orders, and manage deliveries.
        </p>
        <div className="mt-6 flex flex-col sm:flex-row gap-3 justify-center">
          <Link
            to="/login"
            className="px-5 py-2.5 text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg transition"
          >
            Sign In
          </Link>
          <Link
            to="/register"
            className="px-5 py-2.5 text-sm font-semibold text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-lg transition"
          >
            Create Account
          </Link>
        </div>
      </div>
    </div>
  );
}

function AuthenticatedAccount({ user, onLogout }) {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [cancellingId, setCancellingId] = useState(null);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let ignore = false;

    async function fetchMyOrders() {
      try {
        const res = await axiosInstance.get("/orders/my");
        if (!ignore) {
          setOrders(Array.isArray(res.data?.orders) ? res.data.orders : []);
          setError("");
        }
      } catch (err) {
        if (!ignore) {
          console.error("Failed to fetch orders:", err);
          setError(
            err.response?.data?.message || "Failed to load your orders."
          );
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    }

    fetchMyOrders();
    return () => {
      ignore = true;
    };
  }, [user?.id, reloadKey]);

  async function handleCancelOrder(orderId) {
    try {
      setCancellingId(orderId);
      const res = await axiosInstance.patch(`/orders/${orderId}/cancel`);
      const updated = res.data?.order;
      if (updated) {
        setOrders((prev) =>
          prev.map((o) => (o._id === orderId ? updated : o))
        );
      }
    } catch (err) {
      console.error("Cancel order failed:", err);
      setError(
        err.response?.data?.message || "Unable to cancel order right now."
      );
    } finally {
      setCancellingId(null);
    }
  }

  const totalSpent = orders
    .filter((o) => o.status !== "Cancelled")
    .reduce((sum, o) => sum + Number(o.totalAmount || 0), 0);
  const activeOrders = orders.filter(
    (o) =>
      o.status === "Pending" ||
      o.status === "Processing" ||
      o.status === "Shipped"
  ).length;

  return (
    <div className="min-h-screen bg-gray-50 py-8 sm:py-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        {/* Profile Header & Summary */}
        <section className="bg-white rounded-2xl border border-gray-200 shadow-sm p-6 sm:p-8">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 rounded-full bg-indigo-600 text-white flex items-center justify-center text-2xl font-bold shrink-0">
                {(user.name?.[0] || "U").toUpperCase()}
              </div>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h1 className="text-2xl font-extrabold text-gray-900">
                    {user.name || "My Account"}
                  </h1>
                  <span className="px-2.5 py-0.5 text-xs font-semibold rounded-full bg-indigo-50 text-indigo-700 capitalize">
                    {user.role || "user"}
                  </span>
                </div>
                <p className="text-sm text-gray-500 mt-0.5">{user.email}</p>
              </div>
            </div>

            <button
              type="button"
              onClick={onLogout}
              className="inline-flex items-center justify-center gap-2 px-4 py-2 text-sm font-semibold text-red-600 bg-red-50 hover:bg-red-100 rounded-lg transition cursor-pointer self-start md:self-auto"
            >
              <LogOut className="w-4 h-4" />
              Logout
            </button>
          </div>

          <div className="mt-6 pt-6 border-t border-gray-100 grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="rounded-xl bg-gray-50 p-4 border border-gray-100">
              <p className="text-xs font-medium text-gray-500 uppercase tracking-wider">
                Total Orders
              </p>
              <p className="mt-1 text-2xl font-bold text-gray-900">
                {orders.length}
              </p>
            </div>
            <div className="rounded-xl bg-gray-50 p-4 border border-gray-100">
              <p className="text-xs font-medium text-gray-500 uppercase tracking-wider">
                Active Orders
              </p>
              <p className="mt-1 text-2xl font-bold text-indigo-600">
                {activeOrders}
              </p>
            </div>
            <div className="rounded-xl bg-gray-50 p-4 border border-gray-100">
              <p className="text-xs font-medium text-gray-500 uppercase tracking-wider">
                Total Spent
              </p>
              <p className="mt-1 text-2xl font-bold text-gray-900">
                ₹{totalSpent.toLocaleString("en-IN")}
              </p>
            </div>
          </div>
        </section>

        {/* Orders Section */}
        <section>
          <div className="flex items-center justify-between mb-5">
            <div className="flex items-center gap-2">
              <Package className="w-5 h-5 text-indigo-600" />
              <h2 className="text-xl font-bold text-gray-900">My Orders</h2>
            </div>
            <Link
              to="/"
              className="text-sm font-semibold text-indigo-600 hover:text-indigo-700"
            >
              Shop More
            </Link>
          </div>

          {error && (
            <div className="mb-5 p-4 bg-red-50 border border-red-200 rounded-xl flex items-center justify-between gap-4">
              <p className="text-sm font-medium text-red-700">{error}</p>
              <button
                type="button"
                onClick={() => {
                  setLoading(true);
                  setReloadKey((k) => k + 1);
                }}
                className="px-3 py-1.5 text-xs font-semibold text-white bg-red-600 hover:bg-red-700 rounded-lg cursor-pointer"
              >
                Retry
              </button>
            </div>
          )}

          {loading ? (
            <div className="space-y-4">
              {[1, 2].map((n) => (
                <div
                  key={n}
                  className="bg-white rounded-2xl border border-gray-200 p-6 animate-pulse space-y-4"
                >
                  <div className="h-5 w-48 bg-gray-200 rounded" />
                  <div className="h-16 w-full bg-gray-100 rounded-xl" />
                </div>
              ))}
            </div>
          ) : orders.length === 0 ? (
            <div className="bg-white rounded-2xl border border-gray-200 p-10 text-center">
              <ShoppingBag className="w-10 h-10 text-gray-400 mx-auto" />
              <h3 className="mt-3 text-base font-bold text-gray-900">
                No orders yet
              </h3>
              <p className="mt-1 text-sm text-gray-500">
                Once you place an order, it will appear here with tracking status.
              </p>
              <Link
                to="/"
                className="mt-5 inline-block px-5 py-2.5 text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg transition"
              >
                Start Shopping
              </Link>
            </div>
          ) : (
            <div className="space-y-5">
              {orders.map((order) => {
                const statusClass =
                  STATUS_STYLES[order.status] ||
                  "bg-gray-100 text-gray-700 border-gray-200";
                const canCancel =
                  order.status === "Pending" || order.status === "Processing";

                return (
                  <div
                    key={order._id}
                    className="bg-white rounded-2xl border border-gray-200 shadow-xs overflow-hidden"
                  >
                    {/* Order Header */}
                    <div className="bg-gray-50 px-5 py-4 border-b border-gray-200 flex flex-wrap items-center justify-between gap-4">
                      <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-gray-600">
                        <div>
                          <span className="uppercase tracking-wider text-gray-400 block">
                            Order ID
                          </span>
                          <span className="font-mono font-semibold text-gray-900">
                            #{order._id.slice(-8).toUpperCase()}
                          </span>
                        </div>
                        <div>
                          <span className="uppercase tracking-wider text-gray-400 block">
                            Placed On
                          </span>
                          <span className="inline-flex items-center gap-1 font-medium text-gray-800">
                            <Calendar className="w-3.5 h-3.5 text-gray-400" />
                            {new Date(order.createdAt).toLocaleDateString(
                              "en-IN",
                              {
                                day: "numeric",
                                month: "short",
                                year: "numeric",
                              }
                            )}
                          </span>
                        </div>
                        <div>
                          <span className="uppercase tracking-wider text-gray-400 block">
                            Payment
                          </span>
                          <span className="font-medium text-gray-800">
                            {order.paymentMethod || "COD"}
                          </span>
                        </div>
                        <div>
                          <span className="uppercase tracking-wider text-gray-400 block">
                            Total
                          </span>
                          <span className="font-bold text-gray-900 text-sm">
                            ₹
                            {Number(order.totalAmount || 0).toLocaleString(
                              "en-IN"
                            )}
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center gap-3">
                        <span
                          className={`px-3 py-1 text-xs font-semibold rounded-full border ${statusClass}`}
                        >
                          {order.status}
                        </span>
                        {canCancel && (
                          <button
                            type="button"
                            disabled={cancellingId === order._id}
                            onClick={() => handleCancelOrder(order._id)}
                            className="px-3 py-1 text-xs font-semibold text-red-600 hover:bg-red-50 border border-red-200 rounded-lg transition cursor-pointer disabled:opacity-50"
                          >
                            {cancellingId === order._id
                              ? "Cancelling..."
                              : "Cancel"}
                          </button>
                        )}
                      </div>
                    </div>

                    {/* Order Items */}
                    <div className="p-5 divide-y divide-gray-100">
                      {order.items?.map((item, idx) => (
                        <div
                          key={`${order._id}-${item.product || idx}`}
                          className="py-3 first:pt-0 last:pb-0 flex items-center justify-between gap-4"
                        >
                          <div className="flex items-center gap-4 min-w-0">
                            <Link
                              to={`/product/${item.product}`}
                              className="shrink-0"
                            >
                              <LazyImage
                                src={item.image}
                                alt={item.name}
                                wrapperClassName="w-14 h-14 rounded-lg border border-gray-100"
                                className="w-14 h-14 object-cover"
                              />
                            </Link>
                            <div className="min-w-0">
                              <Link to={`/product/${item.product}`}>
                                <p className="text-sm font-semibold text-gray-900 hover:text-indigo-600 truncate">
                                  {item.name}
                                </p>
                              </Link>
                              <p className="text-xs text-gray-500 mt-0.5">
                                Qty: {item.quantity} × ₹
                                {Number(item.price || 0).toLocaleString("en-IN")}
                              </p>
                            </div>
                          </div>
                          <p className="text-sm font-semibold text-gray-900 shrink-0">
                            ₹
                            {(
                              Number(item.price || 0) * (item.quantity || 1)
                            ).toLocaleString("en-IN")}
                          </p>
                        </div>
                      ))}

                      {order.shippingAddress && (
                        <div className="pt-3 mt-3 flex items-start gap-2 text-xs text-gray-500">
                          <MapPin className="w-4 h-4 text-gray-400 shrink-0 mt-0.5" />
                          <span>
                            Deliver to{" "}
                            <strong className="text-gray-700">
                              {order.shippingAddress.fullName}
                            </strong>{" "}
                            ({order.shippingAddress.phone}) —{" "}
                            {order.shippingAddress.address},{" "}
                            {order.shippingAddress.city} -{" "}
                            {order.shippingAddress.postalCode}
                          </span>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

export default function Account() {
  const { user, logout: onLogout } = useApp();

  if (!user) {
    return <SignedOutAccount />;
  }

  return <AuthenticatedAccount user={user} onLogout={onLogout} />;
}
