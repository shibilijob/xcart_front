import { useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowLeft,
  CheckCircle2,
  Minus,
  Plus,
  ShieldCheck,
  ShoppingBag,
  ShoppingCart,
  Trash2,
} from "lucide-react";
import axiosInstance from "../api/axiosInstance";
import LazyImage from "../components/product/LazyImage";
import { useApp } from "../context/appContext";

export default function Cart() {
  const {
    cart,
    updateCartQuantity: onUpdateQuantity,
    removeFromCart: onRemoveFromCart,
    clearCart: onClearCart,
    user,
  } = useApp();
  const [shippingAddress, setShippingAddress] = useState({
    fullName: user?.name || "",
    phone: "",
    address: "",
    city: "",
    postalCode: "",
  });
  const [paymentMethod, setPaymentMethod] = useState("COD");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [placedOrder, setPlacedOrder] = useState(null);

  const subtotal = cart.reduce(
    (sum, item) => sum + Number(item.price || 0) * (item.quantity || 1),
    0
  );
  const totalItems = cart.reduce((sum, item) => sum + (item.quantity || 1), 0);

  function handleAddressChange(field, value) {
    setShippingAddress((prev) => ({ ...prev, [field]: value }));
  }

  async function handlePlaceOrder(e) {
    e.preventDefault();
    setError("");

    if (!user) {
      setError("Please sign in to place your order.");
      return;
    }

    const { fullName, phone, address, city, postalCode } = shippingAddress;
    if (
      !fullName.trim() ||
      !phone.trim() ||
      !address.trim() ||
      !city.trim() ||
      !postalCode.trim()
    ) {
      setError("Please complete all shipping address fields.");
      return;
    }

    try {
      setSubmitting(true);
      const payload = {
        items: cart.map((item) => ({
          productId: item._id || item.id,
          quantity: item.quantity || 1,
        })),
        shippingAddress: {
          fullName: fullName.trim(),
          phone: phone.trim(),
          address: address.trim(),
          city: city.trim(),
          postalCode: postalCode.trim(),
        },
        paymentMethod,
      };

      const res = await axiosInstance.post("/orders", payload);
      setPlacedOrder(res.data?.order || { totalAmount: subtotal });
      if (onClearCart) {
        onClearCart();
      }
    } catch (err) {
      console.error("Place order error:", err);
      setError(
        err.response?.data?.message || "Failed to place order. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  }

  if (placedOrder) {
    return (
      <div className="min-h-[75vh] bg-gray-50 flex items-center justify-center px-4 py-12">
        <div className="max-w-md w-full bg-white rounded-2xl border border-gray-200 shadow-sm p-8 text-center">
          <CheckCircle2 className="w-14 h-14 text-green-600 mx-auto" />
          <h1 className="mt-4 text-2xl font-extrabold text-gray-900">
            Order Placed Successfully!
          </h1>
          <p className="mt-2 text-sm text-gray-600">
            Thank you for shopping with Xcart. Your order is now being processed.
          </p>
          {placedOrder._id && (
            <p className="mt-3 text-xs font-mono bg-gray-100 text-gray-700 py-1.5 px-3 rounded-lg inline-block">
              Order ID: {placedOrder._id}
            </p>
          )}
          <div className="mt-6 flex flex-col sm:flex-row gap-3 justify-center">
            <Link
              to="/account"
              className="px-5 py-2.5 text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg transition"
            >
              View My Orders
            </Link>
            <Link
              to="/"
              className="px-5 py-2.5 text-sm font-semibold text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-lg transition"
            >
              Continue Shopping
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (cart.length === 0) {
    return (
      <div className="min-h-[75vh] bg-gray-50 flex items-center justify-center px-4 py-16">
        <div className="max-w-md w-full bg-white rounded-2xl border border-gray-200 shadow-sm p-8 text-center">
          <div className="w-16 h-16 mx-auto rounded-full bg-indigo-50 flex items-center justify-center text-indigo-600">
            <ShoppingCart className="w-8 h-8" />
          </div>
          <h1 className="mt-4 text-xl font-bold text-gray-900">
            Your cart is empty
          </h1>
          <p className="mt-2 text-sm text-gray-500">
            Looks like you haven&apos;t added any products yet.
          </p>
          <Link
            to="/"
            className="mt-6 inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg transition"
          >
            <ShoppingBag className="w-4 h-4" />
            Explore Products
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8 sm:py-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
          <div>
            <Link
              to="/"
              className="inline-flex items-center gap-1 text-sm font-medium text-indigo-600 hover:text-indigo-700 mb-2"
            >
              <ArrowLeft className="w-4 h-4" />
              Continue Shopping
            </Link>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900">
              Shopping Cart ({totalItems}{" "}
              {totalItems === 1 ? "item" : "items"})
            </h1>
          </div>

          <button
            type="button"
            onClick={onClearCart}
            className="text-sm font-medium text-red-600 hover:text-red-700 cursor-pointer"
          >
            Clear Cart
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
          {/* Cart Items */}
          <div className="lg:col-span-2 space-y-4">
            {cart.map((item) => {
              const itemId = item._id || item.id;
              const title = item.title || item.name || "Product";
              const qty = item.quantity || 1;
              const maxStock =
                typeof item.stock === "number" && item.stock > 0
                  ? item.stock
                  : null;

              return (
                <div
                  key={itemId}
                  className="bg-white rounded-xl border border-gray-200 p-4 sm:p-5 flex flex-col sm:flex-row gap-4 sm:items-center justify-between shadow-xs"
                >
                  <div className="flex items-center gap-4 min-w-0">
                    <Link to={`/product/${itemId}`} className="shrink-0">
                      <LazyImage
                        src={item.image}
                        alt={title}
                        wrapperClassName="w-20 h-20 rounded-lg border border-gray-100"
                        className="w-20 h-20 object-cover"
                      />
                    </Link>

                    <div className="min-w-0">
                      {item.category && (
                        <span className="text-xs font-medium text-indigo-600">
                          {item.category}
                        </span>
                      )}
                      <Link to={`/product/${itemId}`}>
                        <h2 className="text-base font-semibold text-gray-900 hover:text-indigo-600 truncate">
                          {title}
                        </h2>
                      </Link>
                      <p className="text-sm text-gray-500 mt-0.5">
                        ₹{Number(item.price || 0).toLocaleString("en-IN")} each
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between sm:justify-end gap-4 pt-3 sm:pt-0 border-t sm:border-t-0 border-gray-100">
                    <div className="inline-flex items-center border border-gray-200 rounded-lg bg-gray-50">
                      <button
                        type="button"
                        aria-label="Decrease quantity"
                        onClick={() => onUpdateQuantity?.(itemId, qty - 1)}
                        className="p-2 text-gray-600 hover:text-indigo-600 cursor-pointer"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="w-8 text-center text-sm font-semibold text-gray-900">
                        {qty}
                      </span>
                      <button
                        type="button"
                        aria-label="Increase quantity"
                        disabled={maxStock !== null && qty >= maxStock}
                        onClick={() => onUpdateQuantity?.(itemId, qty + 1)}
                        className="p-2 text-gray-600 hover:text-indigo-600 disabled:opacity-40 cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <div className="text-right min-w-[5rem]">
                      <p className="text-base font-bold text-gray-900">
                        ₹
                        {(Number(item.price || 0) * qty).toLocaleString("en-IN")}
                      </p>
                    </div>

                    <button
                      type="button"
                      aria-label={`Remove ${title}`}
                      onClick={() => onRemoveFromCart?.(itemId)}
                      className="p-2 text-gray-400 hover:text-red-600 transition cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Order Summary & Checkout */}
          <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-6">
            <h2 className="text-lg font-bold text-gray-900 mb-4">
              Order Summary
            </h2>

            <div className="space-y-2.5 text-sm border-b border-gray-100 pb-4">
              <div className="flex justify-between text-gray-600">
                <span>Subtotal ({totalItems} items)</span>
                <span className="font-medium text-gray-900">
                  ₹{subtotal.toLocaleString("en-IN")}
                </span>
              </div>
              <div className="flex justify-between text-gray-600">
                <span>Delivery</span>
                <span className="font-medium text-green-600">Free</span>
              </div>
              <div className="flex justify-between text-base font-bold text-gray-900 pt-2">
                <span>Total</span>
                <span>₹{subtotal.toLocaleString("en-IN")}</span>
              </div>
            </div>

            {error && (
              <div className="mt-4 p-3 text-sm text-red-700 bg-red-50 border border-red-200 rounded-lg">
                {error}
              </div>
            )}

            {!user ? (
              <div className="mt-5 p-4 rounded-xl bg-indigo-50 border border-indigo-100 text-center">
                <p className="text-sm font-medium text-gray-800">
                  Sign in to complete your order
                </p>
                <p className="text-xs text-gray-600 mt-1">
                  Your cart items will stay saved while you log in.
                </p>
                <Link
                  to="/login"
                  className="mt-3 inline-block w-full py-2.5 px-4 text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg transition"
                >
                  Sign In to Checkout
                </Link>
              </div>
            ) : (
              <form onSubmit={handlePlaceOrder} className="mt-5 space-y-3.5">
                <h3 className="text-sm font-semibold text-gray-900">
                  Shipping Details
                </h3>

                <input
                  type="text"
                  required
                  placeholder="Full Name"
                  value={shippingAddress.fullName}
                  onChange={(e) =>
                    handleAddressChange("fullName", e.target.value)
                  }
                  className="w-full px-3.5 py-2 text-sm bg-gray-50 border border-gray-300 rounded-lg focus:bg-white focus:border-indigo-500 focus:outline-none"
                />
                <input
                  type="tel"
                  required
                  placeholder="Phone Number"
                  value={shippingAddress.phone}
                  onChange={(e) => handleAddressChange("phone", e.target.value)}
                  className="w-full px-3.5 py-2 text-sm bg-gray-50 border border-gray-300 rounded-lg focus:bg-white focus:border-indigo-500 focus:outline-none"
                />
                <input
                  type="text"
                  required
                  placeholder="Street Address"
                  value={shippingAddress.address}
                  onChange={(e) =>
                    handleAddressChange("address", e.target.value)
                  }
                  className="w-full px-3.5 py-2 text-sm bg-gray-50 border border-gray-300 rounded-lg focus:bg-white focus:border-indigo-500 focus:outline-none"
                />

                <div className="grid grid-cols-2 gap-3">
                  <input
                    type="text"
                    required
                    placeholder="City"
                    value={shippingAddress.city}
                    onChange={(e) =>
                      handleAddressChange("city", e.target.value)
                    }
                    className="w-full px-3.5 py-2 text-sm bg-gray-50 border border-gray-300 rounded-lg focus:bg-white focus:border-indigo-500 focus:outline-none"
                  />
                  <input
                    type="text"
                    required
                    placeholder="Postal Code"
                    value={shippingAddress.postalCode}
                    onChange={(e) =>
                      handleAddressChange("postalCode", e.target.value)
                    }
                    className="w-full px-3.5 py-2 text-sm bg-gray-50 border border-gray-300 rounded-lg focus:bg-white focus:border-indigo-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="paymentMethod"
                    className="block text-xs font-medium text-gray-600 mb-1"
                  >
                    Payment Method
                  </label>
                  <select
                    id="paymentMethod"
                    value={paymentMethod}
                    onChange={(e) => setPaymentMethod(e.target.value)}
                    className="w-full px-3.5 py-2 text-sm bg-gray-50 border border-gray-300 rounded-lg focus:bg-white focus:border-indigo-500 focus:outline-none"
                  >
                    <option value="COD">Cash on Delivery</option>
                    <option value="UPI">UPI</option>
                    <option value="Card">Credit / Debit Card</option>
                  </select>
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full py-3 px-4 text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-400 rounded-lg shadow-sm transition cursor-pointer"
                >
                  {submitting ? "Placing Order..." : "Place Order"}
                </button>

                <p className="flex items-center justify-center gap-1.5 text-xs text-gray-500 pt-1">
                  <ShieldCheck className="w-4 h-4 text-indigo-600" />
                  Safe &amp; encrypted checkout
                </p>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
