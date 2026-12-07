import { Link } from "react-router-dom";
import { Truck, ShieldCheck, Headphones } from "lucide-react";

const linkGroups = [
  {
    title: "Shop",
    links: ["All products", "Electronics", "Fashion", "Accessories"],
  },
  {
    title: "Customer care",
    links: ["Contact us", "Shipping & delivery", "Returns & refunds", "FAQs"],
  },
];

export default function Footer() {
  return (
    <footer className="bg-black text-gray-300">
      <div className="border-b border-white/10">
        <div className="mx-auto grid max-w-7xl gap-5 px-4 py-6 sm:grid-cols-3 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <Truck className="h-5 w-5 shrink-0 text-indigo-400" />
            <div>
              <p className="text-sm font-semibold text-white">Quick, reliable delivery</p>
              <p className="text-xs text-gray-400">Your favorites, right to your door</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <ShieldCheck className="h-5 w-5 shrink-0 text-indigo-400" />
            <div>
              <p className="text-sm font-semibold text-white">Secure checkout</p>
              <p className="text-xs text-gray-400">Shop with confidence every time</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <Headphones className="h-5 w-5 shrink-0 text-indigo-400" />
            <div>
              <p className="text-sm font-semibold text-white">Here to help</p>
              <p className="text-xs text-gray-400">Friendly support when you need it</p>
            </div>
          </div>
        </div>
      </div>

      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:px-6 md:grid-cols-2 lg:grid-cols-4 lg:px-8 lg:py-14">
        <div className="lg:col-span-2">
          <Link to="/" className="inline-flex items-center text-2xl font-extrabold tracking-tight text-white">
            X<span className="text-indigo-400">cart</span>
          </Link>
          <p className="mt-4 max-w-sm text-sm leading-6 text-gray-400">
            Good finds for everyday life. Discover the latest in tech, style, and the little things that make your day.
          </p>
          <div className="mt-5 flex items-center gap-3">
            {/* <a href="https://instagram.com" aria-label="Instagram" className="rounded-full border border-white/10 p-2.5 text-gray-400 transition hover:border-indigo-400 hover:text-white"><Instagram className="h-4 w-4" /></a>
            <a href="https://facebook.com" aria-label="Facebook" className="rounded-full border border-white/10 p-2.5 text-gray-400 transition hover:border-indigo-400 hover:text-white"><Facebook className="h-4 w-4" /></a>
            <a href="https://x.com" aria-label="X" className="rounded-full border border-white/10 p-2.5 text-gray-400 transition hover:border-indigo-400 hover:text-white"><Twitter className="h-4 w-4" /></a> */}
          </div>
        </div>

        {linkGroups.map((group) => (
          <div key={group.title}>
            <h2 className="text-sm font-semibold text-white">{group.title}</h2>
            <ul className="mt-4 space-y-3">
              {group.links.map((label) => (
                <li key={label}>
                  <Link
                    to={group.title === "Shop" ? "/#products-section" : "mailto:support@xcart.com"}
                    className="text-sm text-gray-400 transition hover:text-white"
                  >
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}

        {/* <div className="md:col-span-2 lg:col-span-4">
          <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-5 sm:flex sm:items-center sm:justify-between sm:gap-8 sm:p-6">
            <div className="max-w-md">
              <h2 className="text-base font-semibold text-white">A little good news in your inbox</h2>
              <p className="mt-1 text-sm text-gray-400">Be the first to hear about new arrivals and special offers.</p>
            </div>
            <form action="mailto:support@xcart.com" method="get" className="mt-4 flex w-full max-w-md gap-2 sm:mt-0">
              <label htmlFor="footer-email" className="sr-only">Email address</label>
              <input id="footer-email" name="email" type="email" placeholder="Your email address" className="min-w-0 flex-1 rounded-lg border border-white/10 bg-gray-900 px-4 py-2.5 text-sm text-white placeholder:text-gray-500 focus:border-indigo-400 focus:outline-none" />
              <button type="submit" aria-label="Subscribe" className="inline-flex items-center justify-center gap-2 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-500">
                Subscribe <ArrowRight className="h-4 w-4" />
              </button>
            </form>
          </div>
        </div> */}
      </div>

      <div className="border-t border-white/10">
        <div className="mx-auto flex max-w-7xl flex-col gap-3 px-4 py-5 text-xs text-gray-500 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
          <p>© {new Date().getFullYear()} Xcart. All rights reserved.</p>
          <div className="flex gap-5">
            <a href="mailto:support@xcart.com" className="transition hover:text-gray-300">Privacy</a>
            <a href="mailto:support@xcart.com" className="transition hover:text-gray-300">Terms</a>
          </div>
        </div>
      </div>
    </footer>
  );
}
