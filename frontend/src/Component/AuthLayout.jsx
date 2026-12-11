import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { FiArrowLeft, FiEye, FiEyeOff } from "react-icons/fi";
import logo from "../assets/logo.png";

export const inputClass =
  "w-full h-12 px-4 rounded-xl border border-gray-300 text-[15px] outline-none focus:border-gray-900 focus:ring-1 focus:ring-gray-900 transition";

export const Field = ({ label, id, children }) => (
  <div className="flex flex-col gap-1.5">
    <label htmlFor={id} className="text-sm font-medium text-gray-800">
      {label}
    </label>
    {children}
  </div>
);

export const PasswordInput = ({ id, value, onChange, autoComplete }) => {
  const [show, setShow] = useState(false);
  return (
    <div className="relative">
      <input
        id={id}
        type={show ? "text" : "password"}
        required
        minLength={6}
        autoComplete={autoComplete}
        className={`${inputClass} pr-12`}
        value={value}
        onChange={onChange}
      />
      <button
        type="button"
        onClick={() => setShow((p) => !p)}
        className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-gray-500 hover:text-gray-900"
        aria-label={show ? "Hide password" : "Show password"}
      >
        {show ? <FiEyeOff className="w-5 h-5" /> : <FiEye className="w-5 h-5" />}
      </button>
    </div>
  );
};

const AuthLayout = ({ title, subtitle, children }) => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen w-full flex bg-white">
      {/* Left brand panel (desktop) */}
      <div className="hidden lg:flex w-1/2 relative bg-gradient-to-br from-[#ff385c] via-[#e31c5f] to-[#bd1e59] text-white p-12 flex-col justify-between overflow-hidden">
        <div className="absolute -top-24 -right-24 w-96 h-96 rounded-full bg-white/10" />
        <div className="absolute -bottom-32 -left-20 w-[28rem] h-[28rem] rounded-full bg-white/10" />
        <button
          onClick={() => navigate("/")}
          className="relative w-fit bg-white rounded-xl px-3 py-2"
          aria-label="Home"
        >
          <img src={logo} alt="logo" className="w-[110px]" />
        </button>
        <div className="relative max-w-md">
          <h2 className="text-4xl font-bold leading-tight">
            Find a place that feels like home.
          </h2>
          <p className="mt-4 text-white/85 text-lg">
            Villas, farm houses, cabins and cosy rooms — book your next stay in a few clicks.
          </p>
        </div>
        <p className="relative text-sm text-white/70">© {new Date().getFullYear()} Airbnb Clone</p>
      </div>

      {/* Form */}
      <div className="w-full lg:w-1/2 flex flex-col">
        <div className="p-4 sm:p-6">
          <button
            onClick={() => navigate("/")}
            className="flex items-center gap-2 text-sm font-medium text-gray-700 hover:text-gray-900 px-3 py-2 rounded-full hover:bg-gray-100 transition-colors"
          >
            <FiArrowLeft className="w-4 h-4" /> Back to home
          </button>
        </div>
        <div className="flex-1 flex items-center justify-center px-4 pb-12">
          <div className="w-full max-w-[420px] animate-fadeUp">
            <h1 className="text-3xl font-bold text-gray-900">{title}</h1>
            <p className="mt-2 text-gray-500">{subtitle}</p>
            <div className="mt-8">{children}</div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AuthLayout;
