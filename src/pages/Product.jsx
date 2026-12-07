import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  Check,
  Minus,
  Plus,
  RotateCcw,
  ShieldCheck,
  ShoppingCart,
  Star,
  Truck,
} from "lucide-react";
import axiosInstance from "../api/axiosInstance";
import LazyImage from "../components/product/LazyImage";
import ProductCard from "../components/product/ProductCard";
import { useApp } from "../context/appContext";

function ProductSkeleton() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 animate-pulse">
      <div className="h-4 w-48 bg-gray-200 rounded mb-8" />
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 bg-white p-6 sm:p-8 rounded-2xl border border-gray-200">
        <div className="h-80 sm:h-[440px] bg-gray-200 rounded-xl" />
        <div className="space-y-4 py-2">
          <div className="h-5 w-24 bg-gray-200 rounded-full" />
          <div className="h-8 w-3/4 bg-gray-200 rounded" />
          <div className="h-4 w-32 bg-gray-200 rounded" />
          <div className="h-9 w-40 bg-gray-200 rounded" />
          <div className="space-y-2 pt-2">
            <div className="h-4 w-full bg-gray-200 rounded" />
            <div className="h-4 w-5/6 bg-gray-200 rounded" />
            <div className="h-4 w-2/3 bg-gray-200 rounded" />
          </div>
          <div className="pt-6 flex gap-4">
            <div className="h-12 w-32 bg-gray-200 rounded-lg" />
            <div className="h-12 flex-1 bg-gray-200 rounded-lg" />
          </div>
        </div>
      </div>
    </div>
  );
}

export default function Product() {
  const { addToCart: onAddToCart, user } = useApp();
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();

  const [product, setProduct] = useState(null);
  const [relatedProducts, setRelatedProducts] = useState([]);
  const [selectedImage, setSelectedImage] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let ignore = false;

    async function fetchProductDetails() {
      try {
        setLoading(true);
        setError("");
        setQuantity(1);
        setAdded(false);

        const response = await axiosInstance.get(`/products/${id}`);
        const item = response.data?.product || response.data;

        if (!item || typeof item !== "object" || Array.isArray(item)) {
          throw new Error("Product not found.");
        }

        if (ignore) return;

        setProduct(item);
        const primaryImage =
          item.image || (Array.isArray(item.images) ? item.images[0] : "");
        setSelectedImage(primaryImage);

        // Fetch related products in the same category without failing the page if unavailable
        try {
          const listRes = await axiosInstance.get("/products");
          const allProducts = Array.isArray(listRes.data)
            ? listRes.data
            : listRes.data?.products || [];

          const currentId = String(item._id || item.id || id);
          const related = allProducts
            .filter((p) => {
              const pid = String(p._id || p.id);
              const sameCategory =
                !item.category ||
                p.category?.toLowerCase() === item.category?.toLowerCase();
              return pid !== currentId && sameCategory;
            })
            .slice(0, 4);

          if (!ignore) {
            setRelatedProducts(related);
          }
        } catch {
          if (!ignore) {
            setRelatedProducts([]);
          }
        }
      } catch (err) {
        if (!ignore) {
          console.error("Failed to fetch product details:", err);
          setError(
            err.response?.data?.message ||
              err.message ||
              "Failed to load product details."
          );
          setProduct(null);
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    }

    window.scrollTo({ top: 0, behavior: "smooth" });
    fetchProductDetails();

    return () => {
      ignore = true;
    };
  }, [id, reloadKey]);

  function handleQuantityChange(delta) {
    setQuantity((prev) => {
      const next = prev + delta;
      if (next < 1) return 1;
      if (typeof product?.stock === "number" && product.stock > 0) {
        return Math.min(next, product.stock);
      }
      return next;
    });
  }

  async function handleRelatedAdd(item, qty = 1) {
    if (!user) {
      navigate("/login", { state: { from: location.pathname } });
      return false;
    }
    return onAddToCart ? onAddToCart(item, qty) : false;
  }

  async function handleAddToCart() {
    if (!product || isOutOfStock) return;
    if (!user) {
      navigate("/login", { state: { from: location.pathname } });
      return;
    }
    const success = onAddToCart ? await onAddToCart(product, quantity) : false;
    if (!success) return;

    setAdded(true);
    setTimeout(() => setAdded(false), 1500);
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <ProductSkeleton />
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="min-h-[70vh] bg-gray-50 flex items-center justify-center px-4 py-16">
        <div className="max-w-md w-full text-center bg-white p-8 rounded-2xl border border-gray-200 shadow-sm">
          <h1 className="text-xl font-bold text-gray-900">
            Unable to load product
          </h1>
          <p className="mt-2 text-sm text-gray-500">
            {error || "This product may have been removed or is unavailable."}
          </p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => setReloadKey((k) => k + 1)}
              className="px-4 py-2.5 text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg transition cursor-pointer"
            >
              Try Again
            </button>
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 px-4 py-2.5 text-sm font-semibold text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-lg transition"
            >
              <ArrowLeft className="w-4 h-4" />
              Back to Shop
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const productTitle = product.title || product.name || "Product";
  const galleryImages = Array.from(
    new Set(
      [
        product.image,
        ...(Array.isArray(product.images) ? product.images : []),
      ].filter(Boolean)
    )
  );
  const activeImage = selectedImage || galleryImages[0] || "";
  const isOutOfStock =
    typeof product.stock === "number" && product.stock <= 0;

  return (
    <div className="min-h-screen bg-gray-50 py-8 sm:py-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Breadcrumb */}
        <nav
          aria-label="Breadcrumb"
          className="flex items-center gap-2 text-sm text-gray-500 mb-6 flex-wrap"
        >
          <Link
            to="/"
            className="inline-flex items-center gap-1 font-medium text-indigo-600 hover:text-indigo-700"
          >
            <ArrowLeft className="w-4 h-4" />
            Shop
          </Link>
          {product.category && (
            <>
              <span>/</span>
              <span className="text-gray-600">{product.category}</span>
            </>
          )}
          <span>/</span>
          <span className="text-gray-900 font-medium truncate max-w-xs sm:max-w-md">
            {productTitle}
          </span>
        </nav>

        {/* Product Detail Card */}
        <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-5 sm:p-8 lg:p-10">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12 items-start">
            {/* Image Gallery */}
            <div className="space-y-4">
              <div className="relative rounded-xl overflow-hidden border border-gray-100 bg-gray-50">
                <LazyImage
                  src={activeImage}
                  alt={productTitle}
                  wrapperClassName="w-full h-80 sm:h-[440px]"
                  className="w-full h-80 sm:h-[440px] object-cover"
                />
                {product.category && (
                  <span className="absolute top-4 left-4 bg-white/90 backdrop-blur-xs text-gray-800 text-xs font-semibold px-3 py-1 rounded-full shadow-xs">
                    {product.category}
                  </span>
                )}
              </div>

              {galleryImages.length > 1 && (
                <div className="flex gap-3 overflow-x-auto pb-1">
                  {galleryImages.map((imgUrl, index) => (
                    <button
                      key={`${imgUrl}-${index}`}
                      type="button"
                      onClick={() => setSelectedImage(imgUrl)}
                      className={`shrink-0 rounded-lg overflow-hidden border-2 transition cursor-pointer ${
                        activeImage === imgUrl
                          ? "border-indigo-600 ring-2 ring-indigo-100"
                          : "border-gray-200 hover:border-gray-300"
                      }`}
                    >
                      <LazyImage
                        src={imgUrl}
                        alt={`${productTitle} view ${index + 1}`}
                        wrapperClassName="w-16 h-16"
                        className="w-16 h-16 object-cover"
                      />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Product Details & Purchase Actions */}
            <div className="flex flex-col">
              <div className="flex flex-wrap items-center gap-3 mb-3">
                {product.brand && (
                  <span className="text-xs font-semibold uppercase tracking-wider text-indigo-600 bg-indigo-50 px-2.5 py-1 rounded-full">
                    {product.brand}
                  </span>
                )}
                {typeof product.stock === "number" && (
                  <span
                    className={`text-xs font-semibold px-2.5 py-1 rounded-full ${
                      isOutOfStock
                        ? "bg-red-50 text-red-700"
                        : "bg-green-50 text-green-700"
                    }`}
                  >
                    {isOutOfStock
                      ? "Out of Stock"
                      : `In Stock (${product.stock})`}
                  </span>
                )}
              </div>

              <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900 leading-tight">
                {productTitle}
              </h1>

              {product.rating && (
                <div className="mt-3 flex items-center gap-2 text-sm">
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-amber-50 text-amber-600 font-semibold">
                    <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                    {product.rating}
                  </span>
                  {typeof product.numReviews === "number" && (
                    <span className="text-gray-500">
                      ({product.numReviews} reviews)
                    </span>
                  )}
                </div>
              )}

              <div className="mt-5 flex items-baseline gap-3">
                <span className="text-3xl font-extrabold text-gray-900">
                  ₹{Number(product.price || 0).toLocaleString("en-IN")}
                </span>
                {product.originalPrice &&
                  Number(product.originalPrice) > Number(product.price) && (
                    <span className="text-base text-gray-400 line-through">
                      ₹{Number(product.originalPrice).toLocaleString("en-IN")}
                    </span>
                  )}
              </div>

              <p className="mt-5 text-sm sm:text-base leading-relaxed text-gray-600">
                {product.description ||
                  "Crafted for everyday reliability and style."}
              </p>

              {/* Quantity & Add to Cart */}
              <div className="mt-8 pt-6 border-t border-gray-100 flex flex-col sm:flex-row gap-4">
                <div className="inline-flex items-center justify-between sm:justify-start border border-gray-300 rounded-lg bg-gray-50 px-2 py-1.5">
                  <button
                    type="button"
                    aria-label="Decrease quantity"
                    onClick={() => handleQuantityChange(-1)}
                    disabled={quantity <= 1 || isOutOfStock}
                    className="p-2 text-gray-600 hover:text-indigo-600 disabled:opacity-40 cursor-pointer"
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                  <span className="w-10 text-center text-sm font-semibold text-gray-900">
                    {quantity}
                  </span>
                  <button
                    type="button"
                    aria-label="Increase quantity"
                    onClick={() => handleQuantityChange(1)}
                    disabled={
                      isOutOfStock ||
                      (typeof product.stock === "number" &&
                        quantity >= product.stock)
                    }
                    className="p-2 text-gray-600 hover:text-indigo-600 disabled:opacity-40 cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>

                <button
                  type="button"
                  onClick={handleAddToCart}
                  disabled={isOutOfStock}
                  className={`flex-1 inline-flex items-center justify-center gap-2 px-6 py-3 text-sm font-semibold rounded-lg shadow-sm transition cursor-pointer disabled:bg-gray-300 disabled:cursor-not-allowed ${
                    added
                      ? "bg-green-600 text-white"
                      : "bg-indigo-600 hover:bg-indigo-700 text-white"
                  }`}
                >
                  {added ? (
                    <>
                      <Check className="w-4 h-4" />
                      Added to Cart
                    </>
                  ) : (
                    <>
                      <ShoppingCart className="w-4 h-4" />
                      {isOutOfStock ? "Out of Stock" : "Add to Cart"}
                    </>
                  )}
                </button>
              </div>

              {/* Store Guarantees */}
              <div className="mt-8 grid grid-cols-1 sm:grid-cols-3 gap-3 pt-6 border-t border-gray-100">
                <div className="flex items-center gap-2.5 text-xs text-gray-600">
                  <Truck className="w-4 h-4 text-indigo-600 shrink-0" />
                  <span>Fast doorstep delivery</span>
                </div>
                <div className="flex items-center gap-2.5 text-xs text-gray-600">
                  <ShieldCheck className="w-4 h-4 text-indigo-600 shrink-0" />
                  <span>Secure payments</span>
                </div>
                <div className="flex items-center gap-2.5 text-xs text-gray-600">
                  <RotateCcw className="w-4 h-4 text-indigo-600 shrink-0" />
                  <span>Easy 7-day returns</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Related Products */}
        {relatedProducts.length > 0 && (
          <section className="mt-12">
            <h2 className="text-xl font-bold text-gray-900 mb-6">
              Related Products
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6">
              {relatedProducts.map((item) => (
                <ProductCard
                  key={item._id || item.id}
                  product={item}
                  onAddToCart={handleRelatedAdd}
                />
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
