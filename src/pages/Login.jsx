import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import axiosInstance from "../api/axiosInstance";
import { useApp } from "../context/appContext";

export default function Login() {
  const { setUser: onLoginSuccess } = useApp();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const navigate = useNavigate();
  const location = useLocation();
  const redirectFrom = location.state?.from;

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");

    if (!email.trim() || !password.trim()) {
      setError("Please enter both email and password.");
      return;
    }

    try {
      setLoading(true);

      // Backend API call (നിങ്ങളുടെ backend route അനുസരിച്ച് '/auth/login' അല്ലെങ്കിൽ '/users/login' മാറ്റുക)
      const response = await axiosInstance.post("/auth/login", {
        email,
        password,
      });

      const { user } = response.data;

      // Non-sensitive user profile info for UI state (JWT is stored in HTTP-only cookie)
      if (user) {
        localStorage.setItem("user", JSON.stringify(user));
      }

      // App.jsx-ലെ user state അപ്ഡേറ്റ് ചെയ്യാൻ
      if (onLoginSuccess) {
        onLoginSuccess(user);
      }

      // Login വിജയിച്ചാൽ admin ആണെങ്കിൽ Admin-ലേക്കും അല്ലെങ്കിൽ previous page / Home-ലേക്കും പോകുന്നു
      navigate(user?.role === "admin" ? "/admin" : redirectFrom || "/", {
        replace: true,
      });
    } catch (err) {
      console.error("Login Error:", err);
      setError(
        err.response?.data?.message || "Invalid email or password. Try again."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-gray-50 flex items-center justify-center px-4 py-12">
      <div className="max-w-md w-full bg-white rounded-2xl shadow-sm border border-gray-200 p-8">
        {/* Header */}
        <div className="text-center mb-8">
          <Link
            to="/"
            className="inline-block text-3xl font-extrabold tracking-tight text-indigo-600"
          >
            X<span className="text-gray-900">cart</span>
          </Link>
          <h2 className="mt-3 text-xl font-bold text-gray-900">
            Welcome back
          </h2>
          <p className="text-sm text-gray-500 mt-1">
            Sign in to your account to continue shopping
          </p>
        </div>

        {/* Redirect Notice */}
        {redirectFrom === "/cart" && !error && (
          <div className="mb-5 p-3 text-sm text-indigo-700 bg-indigo-50 border border-indigo-200 rounded-lg">
            Please sign in to access your cart.
          </div>
        )}

        {/* Error Alert */}
        {error && (
          <div className="mb-5 p-3 text-sm text-red-700 bg-red-50 border border-red-200 rounded-lg">
            {error}
          </div>
        )}

        {/* Login Form */}
        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Email Field */}
          <div>
            <label
              htmlFor="email"
              className="block text-sm font-medium text-gray-700 mb-1"
            >
              Email Address
            </label>
            <input
              id="email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="w-full px-4 py-2.5 text-sm bg-gray-50 border border-gray-300 rounded-lg focus:bg-white focus:border-indigo-500 focus:outline-none transition"
            />
          </div>

          {/* Password Field */}
          <div>
            <div className="flex items-center justify-between mb-1">
              <label
                htmlFor="password"
                className="block text-sm font-medium text-gray-700"
              >
                Password
              </label>
            </div>
            <div className="relative">
              <input
                id="password"
                type={showPassword ? "text" : "password"}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full px-4 py-2.5 pr-16 text-sm bg-gray-50 border border-gray-300 rounded-lg focus:bg-white focus:border-indigo-500 focus:outline-none transition"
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

          {/* Submit Button */}
          <button
            type="submit"
            disabled={loading}
            className="w-full py-2.5 px-4 text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-400 rounded-lg shadow-sm transition cursor-pointer"
          >
            {loading ? "Signing in..." : "Sign In"}
          </button>
        </form>

        {/* Footer Link */}
        <p className="mt-6 text-center text-sm text-gray-600">
          Don&apos;t have an account?{" "}
          <Link
            to="/register"
            className="font-semibold text-indigo-600 hover:text-indigo-700"
          >
            Create an account
          </Link>
        </p>
        <p className="mt-2 text-center text-xs text-gray-500">
          Store administrator?{" "}
          <Link
            to="/admin"
            className="font-semibold text-gray-700 hover:text-indigo-600"
          >
            Go to Admin Portal
          </Link>
        </p>
      </div>
    </div>
  );
}