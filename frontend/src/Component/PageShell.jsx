import React from "react";
import { useNavigate } from "react-router-dom";
import { FiArrowLeft } from "react-icons/fi";
import logo from "../assets/logo.png";

// Inner pages (My Bookings, Wishlist, Dashboard...) ke liye common layout
const PageShell = ({ title, subtitle, actions, backTo = "/", children, maxWidth = "max-w-[1200px]" }) => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-white">
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur border-b border-gray-200">
        <div className="max-w-[1440px] mx-auto h-16 px-4 sm:px-6 lg:px-10 flex items-center justify-between">
          <button
            onClick={() => navigate(backTo)}
            className="flex items-center gap-2 text-sm font-medium text-gray-700 hover:text-gray-900 px-3 py-2 -ml-3 rounded-full hover:bg-gray-100 transition-colors"
          >
            <FiArrowLeft className="w-4 h-4" /> Back
          </button>
          <button onClick={() => navigate("/")} aria-label="Home">
            <img src={logo} alt="logo" className="w-[100px]" />
          </button>
        </div>
      </header>

      <main className={`${maxWidth} mx-auto px-4 sm:px-6 lg:px-10 pt-8 pb-16 animate-fadeUp`}>
        {(title || actions) && (
          <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 mb-8">
            <div>
              {title && <h1 className="text-3xl font-semibold text-gray-900">{title}</h1>}
              {subtitle && <p className="mt-1.5 text-[15px] text-gray-500">{subtitle}</p>}
            </div>
            {actions && <div className="flex flex-wrap gap-3">{actions}</div>}
          </div>
        )}
        {children}
      </main>
    </div>
  );
};

export const EmptyState = ({ icon, title, text, action }) => {
  const Icon = icon;
  return (
  <div className="flex flex-col items-center justify-center text-center py-20 px-4 border border-dashed border-gray-300 rounded-2xl">
    {Icon && (
      <div className="w-16 h-16 rounded-full bg-gray-100 flex items-center justify-center mb-4">
        <Icon className="w-7 h-7 text-gray-400" />
      </div>
    )}
    <p className="text-xl font-semibold text-gray-900">{title}</p>
    {text && <p className="mt-2 text-[15px] text-gray-500 max-w-[420px]">{text}</p>}
    {action && <div className="mt-6">{action}</div>}
  </div>
  );
};

export const primaryBtn =
  "inline-flex items-center justify-center gap-2 h-12 px-6 rounded-xl bg-brand hover:bg-brand-dark text-white font-semibold transition-colors disabled:opacity-60";
export const darkBtn =
  "inline-flex items-center justify-center gap-2 h-12 px-6 rounded-xl bg-gray-900 hover:bg-black text-white font-semibold transition-colors disabled:opacity-60";
export const outlineBtn =
  "inline-flex items-center justify-center gap-2 h-12 px-6 rounded-xl border border-gray-300 hover:border-gray-900 text-gray-800 font-semibold transition-colors disabled:opacity-60";
export const inputClass =
  "w-full h-12 px-4 rounded-xl border border-gray-300 text-[15px] outline-none focus:border-gray-900 focus:ring-1 focus:ring-gray-900 transition";

export const formatINR = (n) => `₹${Number(n || 0).toLocaleString("en-IN")}`;
export const formatDate = (d) =>
  new Date(d).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });

export default PageShell;
