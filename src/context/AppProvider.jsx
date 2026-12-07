import { useEffect, useState } from "react";
import axiosInstance from "../api/axiosInstance";
import { AppContext } from "./appContext";

function readStoredUser() {
  try {
    const raw = localStorage.getItem("user");
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function AppProvider({ children }) {
  const [searchQuery, setSearchQuery] = useState("");
  const [user, setUser] = useState(() => readStoredUser());
  const [cart, setCart] = useState([]);

  useEffect(() => {
    localStorage.removeItem("cart");
  }, []);

  useEffect(() => {
    let ignore = false;

    async function syncSession() {
      try {
        const res = await axiosInstance.get("/auth/me");
        if (!ignore && res.data?.user) {
          localStorage.setItem("user", JSON.stringify(res.data.user));
          setUser(res.data.user);
        }
      } catch (err) {
        if (
          !ignore &&
          (err.response?.status === 401 || err.response?.status === 403)
        ) {
          localStorage.removeItem("user");
          setUser(null);
          setCart([]);
        }
      }
    }

    syncSession();
    return () => {
      ignore = true;
    };
  }, []);

  useEffect(() => {
    if (!user?.id) return;

    let ignore = false;

    async function loadUserCart() {
      try {
        const res = await axiosInstance.get("/cart");
        if (!ignore) {
          setCart(
            Array.isArray(res.data?.cart?.items) ? res.data.cart.items : []
          );
        }
      } catch (err) {
        console.error("Failed to load cart:", err);
      }
    }

    loadUserCart();
    return () => {
      ignore = true;
    };
  }, [user?.id]);

  async function addToCart(product, quantity = 1) {
    if (!user) return false;

    const productId = product._id || product.id;
    try {
      const res = await axiosInstance.post("/cart", { productId, quantity });
      if (Array.isArray(res.data?.cart?.items)) {
        setCart(res.data.cart.items);
      }
      return true;
    } catch (err) {
      console.error("Add to cart API error:", err);
      return false;
    }
  }

  async function removeFromCart(productId) {
    if (!user) return;

    try {
      const res = await axiosInstance.delete(`/cart/${productId}`);
      if (Array.isArray(res.data?.cart?.items)) {
        setCart(res.data.cart.items);
      }
    } catch (err) {
      console.error("Remove from cart API error:", err);
    }
  }

  async function updateCartQuantity(productId, nextQuantity) {
    if (!user) return;

    if (nextQuantity < 1) {
      await removeFromCart(productId);
      return;
    }

    try {
      const res = await axiosInstance.patch(`/cart/${productId}`, {
        quantity: nextQuantity,
      });
      if (Array.isArray(res.data?.cart?.items)) {
        setCart(res.data.cart.items);
      }
    } catch (err) {
      console.error("Update cart API error:", err);
    }
  }

  async function clearCart() {
    if (user) {
      try {
        await axiosInstance.delete("/cart");
      } catch (err) {
        console.error("Clear cart API error:", err);
      }
    }
    setCart([]);
  }

  async function logout() {
    try {
      await axiosInstance.post("/auth/logout");
    } catch (err) {
      console.error("Logout error:", err);
    } finally {
      localStorage.removeItem("user");
      localStorage.removeItem("cart");
      setUser(null);
      setCart([]);
    }
  }

  const cartCount = user
    ? cart.reduce((sum, item) => sum + (item.quantity || 1), 0)
    : 0;

  return (
    <AppContext.Provider
      value={{
        searchQuery,
        setSearchQuery,
        user,
        setUser,
        logout,
        cart: user ? cart : [],
        cartCount,
        addToCart,
        updateCartQuantity,
        removeFromCart,
        clearCart,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}
