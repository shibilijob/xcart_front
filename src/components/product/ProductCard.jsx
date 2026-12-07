import { useState } from "react";
import { Link } from "react-router-dom";
import LazyImage from "./LazyImage";

/**
 * Reusable product card with lazy-loaded image and Add to Cart feedback.
 */
export default function ProductCard({ product, onAddToCart }) {
  const [added, setAdded] = useState(false);

  const productId = product._id || product.id;
  const productTitle = product.title || product.name || "Untitled Product";
  const imageSrc =
    product.image || (Array.isArray(product.images) ? product.images[0] : "");

  async function handleAdd() {
    const result = onAddToCart ? await onAddToCart(product, 1) : true;
    if (result === false) return;

    setAdded(true);
    setTimeout(() => setAdded(false), 1200);
  }

  return (
    <div className="bg-white rounded-xl border border-gray-200 overflow-hidden shadow-sm hover:shadow-md transition flex flex-col">
      <Link
        to={`/product/${productId}`}
        className="relative block overflow-hidden group"
      >
        <LazyImage
          src={imageSrc}
          alt={productTitle}
          wrapperClassName="w-full h-52"
          className="w-full h-52 object-cover group-hover:scale-105 transition duration-300"
        />
        {product.category && (
          <span className="absolute top-3 left-3 bg-white/90 backdrop-blur-xs text-gray-800 text-xs font-semibold px-2.5 py-1 rounded-full">
            {product.category}
          </span>
        )}
      </Link>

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
          {product.description && (
            <p className="text-xs text-gray-500 mt-1 line-clamp-2">
              {product.description}
            </p>
          )}
        </div>

        <div className="mt-4 pt-3 border-t border-gray-100 flex items-center justify-between">
          <span className="text-lg font-bold text-gray-900">
            ₹{Number(product.price || 0).toLocaleString("en-IN")}
          </span>

          <button
            type="button"
            onClick={handleAdd}
            className={`px-3.5 py-2 text-xs font-semibold rounded-lg transition cursor-pointer ${
              added
                ? "bg-green-600 text-white"
                : "bg-indigo-600 hover:bg-indigo-700 text-white"
            }`}
          >
            {added ? "✓ Added" : "+ Add to Cart"}
          </button>
        </div>
      </div>
    </div>
  );
}
