/**
 * Reusable loading indicator used as the React Suspense fallback
 * and for async page transitions.
 */
export default function Loader({ message = "Loading...", fullScreen = true }) {
  return (
    <div
      role="status"
      aria-live="polite"
      className={`flex flex-col items-center justify-center bg-gray-50 px-4 ${
        fullScreen ? "min-h-[60vh]" : "py-16"
      }`}
    >
      <div className="w-11 h-11 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin" />
      <p className="mt-3 text-sm font-medium text-gray-500">{message}</p>
    </div>
  );
}
