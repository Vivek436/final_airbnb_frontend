import React from "react";
import { useNavigate } from "react-router-dom";
import { FiCompass } from "react-icons/fi";
import { primaryBtn, outlineBtn } from "../Component/PageShell";

function NotFound() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen flex items-center justify-center bg-white px-4">
      <div className="text-center max-w-[460px] animate-fadeUp">
        <div className="w-20 h-20 mx-auto rounded-full bg-rose-50 flex items-center justify-center">
          <FiCompass className="w-10 h-10 text-brand" />
        </div>
        <p className="mt-6 text-sm font-semibold tracking-widest text-brand">ERROR 404</p>
        <h1 className="mt-2 text-3xl md:text-4xl font-semibold text-gray-900">Looks like you're lost</h1>
        <p className="mt-3 text-gray-500">
          The page you're looking for doesn't exist or may have been moved.
        </p>
        <div className="mt-8 flex flex-col sm:flex-row gap-3 justify-center">
          <button className={outlineBtn} onClick={() => navigate(-1)}>Go back</button>
          <button className={primaryBtn} onClick={() => navigate("/")}>Take me home</button>
        </div>
      </div>
    </div>
  );
}

export default NotFound;
