import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import axiosInstance from "../api/axiosInstance";
import { useApp } from "../context/appContext";

export default function Home() {
  const { searchQuery, addToCart: onAddToCart, user } = useApp();
  const navigate = useNavigate();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [selectedCategory, setSelectedCategory] = useState("All");
  const [sortBy, setSortBy] = useState("default");
  const [addedId, setAddedId] = useState(null);

  const defaultCategories = [
    "All",
    "Electronics",
    "Clothing",
    "Home & Kitchen",
    "Books",
  ];
  const categories =
    products.length > 0
      ? ["All", ...new Set(products.map((p) => p.category).filter(Boolean))]
      : defaultCategories;

  // Fetchin products from backend
  useEffect(() => {
    async function fetchProducts() {
      try {
        setLoading(true);
        setError("");
        const response = await axiosInstance.get("/products");

        const data = Array.isArray(response.data)
          ? response.data
          : response.data.products || [];

        setProducts(data);
      } catch (err) {
        console.error("Failed to fetch products:", err);
        setError(
          err.response?.data?.message || "Failed to load products from server."
        );
      } finally {
        setLoading(false);
      }
    }

    fetchProducts();
  }, []);

  // Filter by Category & Search Query
  const filteredProducts = products
    .filter((product) => {
      const matchesCategory =
        selectedCategory === "All" ||
        product.category?.toLowerCase() === selectedCategory.toLowerCase();

      const title = product.title || product.name || "";
      const category = product.category || "";

      const matchesSearch =
        title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        category.toLowerCase().includes(searchQuery.toLowerCase());

      return matchesCategory && matchesSearch;
    })
    .sort((a, b) => {
      if (sortBy === "low-to-high") return a.price - b.price;
      if (sortBy === "high-to-low") return b.price - a.price;
      return 0;
    });

  async function handleAddClick(product) {
    if (!user) {
      navigate("/login", { state: { from: "/" } });
      return;
    }

    const productId = product._id || product.id;
    const added = onAddToCart ? await onAddToCart(product) : false;
    if (!added) return;

    setAddedId(productId);
    setTimeout(() => setAddedId(null), 1200);
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Hero Banner */}
      <section className="bg-gradient-to-r from-indigo-600 to-purple-700 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 md:py-16 flex flex-col md:flex-row items-center justify-between gap-8">
          <div className="max-w-xl space-y-4">
            <span className="inline-block px-3 py-1 text-xs font-semibold uppercase tracking-wider bg-white/20 rounded-full">
              New Season Arrivals
            </span>
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold leading-tight">
              Upgrade Your Everyday Style with{" "}
              <span className="text-amber-300">Xcart</span>
            </h1>
            <p className="text-indigo-100 text-sm sm:text-base">
              Discover top-rated gadgets, trendy fashion, and daily essentials at
              unbeatable prices with fast delivery.
            </p>
            <div className="pt-2">
              <a
                href="#products-section"
                className="inline-block px-6 py-3 bg-white text-indigo-700 font-semibold rounded-lg shadow hover:bg-gray-100 transition"
              >
                Shop Now
              </a>
            </div>
          </div>

          <div className="hidden md:block w-80 lg:w-96">
            <img
              src="https://images.unsplash.com/photo-1607082348824-0a96f2a4b9da?w=600&q=80"
              alt="Xcart Shopping"
              className="rounded-2xl shadow-2xl object-cover h-64 w-full border-4 border-white/20"
            />
          </div>
        </div>
      </section>

      {/* Main Products Section */}
      <main
        id="products-section"
        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10"
      >
        {/* Filter & Sort Controls */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <div className="flex flex-wrap items-center gap-2">
            {categories.map((category) => (
              <button
                key={category}
                onClick={() => setSelectedCategory(category)}
                className={`px-4 py-2 text-sm font-medium rounded-full transition cursor-pointer ${selectedCategory === category
                    ? "bg-indigo-600 text-white shadow-sm"
                    : "bg-white text-gray-700 border border-gray-200 hover:bg-gray-100"
                  }`}
              >
                {category}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <label htmlFor="sort" className="text-sm text-gray-600">
              Sort by:
            </label>
            <select
              id="sort"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="px-3 py-2 text-sm bg-white border border-gray-200 rounded-lg focus:outline-none focus:border-indigo-500"
            >
              <option value="default">Featured</option>
              <option value="low-to-high">Price: Low to High</option>
              <option value="high-to-low">Price: High to Low</option>
            </select>
          </div>
        </div>

        {/* Loading State */}
        {loading ? (
          <div className="flex flex-col items-center justify-center py-20">
            <div className="w-10 h-10 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
            <p className="text-sm text-gray-500 mt-3">Loading products...</p>
          </div>
        ) : error ? (
          /* Error State */
          <div className="text-center py-16 bg-red-50 rounded-xl border border-red-200">
            <p className="text-base font-semibold text-red-700">{error}</p>
            <button
              onClick={() => window.location.reload()}
              className="mt-4 px-4 py-2 text-sm font-medium text-white bg-red-600 rounded-lg hover:bg-red-700 cursor-pointer"
            >
              Retry
            </button>
          </div>
        ) : filteredProducts.length === 0 ? (
          /* Empty State */
          <div className="text-center py-16 bg-white rounded-xl border border-gray-200">
            <p className="text-lg font-semibold text-gray-800">
              No products found
            </p>
            <p className="text-sm text-gray-500 mt-1">
              Try clearing your search or selecting a different category.
            </p>
            <button
              onClick={() => setSelectedCategory("All")}
              className="mt-4 px-4 py-2 text-sm font-medium text-indigo-600 bg-indigo-50 rounded-lg hover:bg-indigo-100 cursor-pointer"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          /* Product Grid */
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {filteredProducts.map((product) => {
              const productId = product._id || product.id;
              const productTitle = product.title || product.name;

              return (
                <div
                  key={productId}
                  className="bg-white rounded-xl border border-gray-200 overflow-hidden shadow-sm hover:shadow-md transition flex flex-col"
                >
                  {/* Product Image */}
                  <Link
                    to={`/product/${productId}`}
                    className="relative block overflow-hidden group"
                  >
                    <img
                      src={product.image}
                      alt={productTitle}
                      loading="lazy"
                      decoding="async"
                      className="w-full h-52 object-cover group-hover:scale-105 transition duration-300"
                    />
                    {product.category && (
                      <span className="absolute top-3 left-3 bg-white/90 backdrop-blur-xs text-gray-800 text-xs font-semibold px-2.5 py-1 rounded-full">
                        {product.category}
                      </span>
                    )}
                  </Link>

                  {/* Product Details */}
                  <div className="p-4 flex-1 flex flex-col justify-between">
                    <div>
                      {product.rating && (
                        <div className="flex items-center justify-between text-xs text-amber-500 font-semibold mb-1">
                          <span>★ {product.rating}</span>
                        </div>
                      )}
                      <Link to={`/product/${productId}`}>
                        <h3 className="text-base font-semibold text-gray-900 hover:text-indigo-600 line-clamp-1">
                          {productTitle}
                        </h3>
                      </Link>
                      <p className="text-xs text-gray-500 mt-1 line-clamp-2">
                        {product.description}
                      </p>
                    </div>

                    {/* Price & Add to Cart Button */}
                    <div className="mt-4 pt-3 border-t border-gray-100 flex items-center justify-between">
                      <span className="text-lg font-bold text-gray-900">
                        ₹{Number(product.price).toLocaleString("en-IN")}
                      </span>

                      <button
                        onClick={() => handleAddClick(product)}
                        className={`px-3.5 py-2 text-xs font-semibold rounded-lg transition cursor-pointer ${addedId === productId
                            ? "bg-green-600 text-white"
                            : "bg-indigo-600 hover:bg-indigo-700 text-white"
                          }`}
                      >
                        {addedId === productId ? "✓ Added" : "+ Add to Cart"}
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}