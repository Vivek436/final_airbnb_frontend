import React, { useState } from "react";
import { Navigate, useNavigate, useLocation } from "react-router-dom";
import { FaCircleCheck } from "react-icons/fa6";
import { FiCopy, FiMapPin } from "react-icons/fi";
import { showSuccess } from "../utils/showToast";
import {
  primaryBtn,
  outlineBtn,
  formatINR,
  formatDate,
} from "../Component/PageShell";

function BookingConfirmation() {
  const navigate = useNavigate();
  const location = useLocation();
  const bookingData = location.state?.bookingData;
  const [copied, setCopied] = useState(false);

  // Direct URL khol ke aaye ho (state nahi hai) to Home par bhejo
  if (!bookingData) return <Navigate to="/" replace />;

  const l = bookingData.listing;

  const copyId = async () => {
    try {
      await navigator.clipboard.writeText(bookingData._id);
      setCopied(true);
      showSuccess("Booking ID copied");
      setTimeout(() => setCopied(false), 1500);
    } catch {
      /* clipboard na mile to ignore */
    }
  };

  const Row = ({ label, children }) => (
    <div className="flex items-center justify-between gap-4 py-3 border-b border-gray-100 last:border-0">
      <span className="text-sm text-gray-500">{label}</span>
      <span className="text-[15px] font-medium text-gray-900 text-right">
        {children}
      </span>
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4 py-10">
      <div className="w-full max-w-[520px] bg-white rounded-3xl shadow-[0_10px_40px_rgba(0,0,0,0.08)] overflow-hidden animate-fadeUp">
        <div className="px-6 pt-10 pb-6 text-center">
          <div className="w-16 h-16 mx-auto rounded-full bg-green-50 flex items-center justify-center">
            <FaCircleCheck className="w-9 h-9 text-green-600" />
          </div>
          <h1 className="mt-4 text-2xl font-semibold text-gray-900">
            Booking confirmed!
          </h1>
          <p className="mt-1 text-gray-500">
            Pack your bags — your stay is all set.
          </p>
        </div>

        {l && (
          <div className="mx-6 flex items-center gap-4 p-3 rounded-2xl border border-gray-200">
            <img
              src={l.image1?.url}
              alt={l.title}
              className="w-20 h-20 rounded-xl object-cover"
            />
            <div className="min-w-0">
              <p className="font-semibold text-gray-900 truncate capitalize">
                {l.title}
              </p>
              <p className="flex items-center gap-1 text-sm text-gray-500 capitalize">
                <FiMapPin className="w-3.5 h-3.5" /> {l.landMark}, {l.city}
              </p>
            </div>
          </div>
        )}

        <div className="px-6 py-4">
          <Row label="Check-in">{formatDate(bookingData.checkIn)}</Row>
          <Row label="Checkout">{formatDate(bookingData.checkOut)}</Row>
          <Row label="Nights">{bookingData.totalDays}</Row>
          <Row label="Host">
            {bookingData.host?.name || bookingData.host?.email || "—"}
          </Row>
          <Row label="Booking ID">
            <button
              onClick={copyId}
              className="inline-flex items-center gap-1.5 font-mono text-xs hover:underline"
            >
              {bookingData._id.slice(-10)}{" "}
              <FiCopy
                className={`w-3.5 h-3.5 ${copied ? "text-green-600" : ""}`}
              />
            </button>
          </Row>
          <div className="flex items-center justify-between pt-4 mt-1">
            <span className="font-semibold text-gray-900">Total paid</span>
            <span className="text-xl font-semibold text-gray-900">
              {formatINR(bookingData.totalPrice)}
            </span>
          </div>
        </div>

        <div className="px-6 pb-6 flex flex-col sm:flex-row gap-3">
          <button
            className={`${outlineBtn} flex-1`}
            onClick={() => navigate("/")}
          >
            Back to home
          </button>
          <button
            className={`${primaryBtn} flex-1`}
            onClick={() => navigate("/mybookings")}
          >
            View my trips
          </button>
        </div>
      </div>
    </div>
  );
}

export default BookingConfirmation;
