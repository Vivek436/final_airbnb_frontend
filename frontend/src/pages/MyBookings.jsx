import React, { useContext, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { FiCalendar, FiMapPin } from "react-icons/fi";
import { userDataContext } from "../Context/UserContext";
import { authDataContext } from "../Context/AuthContext";
import { showSuccess, showError } from "../utils/showToast";
import PageShell, {
  EmptyState,
  primaryBtn,
  outlineBtn,
  formatINR,
  formatDate,
} from "../Component/PageShell";

const STATUS_STYLES = {
  confirmed: "bg-green-50 text-green-700",
  cancelled: "bg-gray-100 text-gray-600",
  pending: "bg-amber-50 text-amber-700",
  completed: "bg-blue-50 text-blue-700",
};

const TABS = [
  { key: "all", label: "All" },
  { key: "confirmed", label: "Upcoming" },
  { key: "cancelled", label: "Cancelled" },
];

function MyBookings() {
  const navigate = useNavigate();
  const { userData } = useContext(userDataContext);
  const { serverUrl } = useContext(authDataContext);
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState("all");
  const [confirmId, setConfirmId] = useState(null);
  const [cancelling, setCancelling] = useState(false);

  useEffect(() => {
    const fetchBookings = async () => {
      try {
        setLoading(true);
        const result = await axios.get(`${serverUrl}/api/booking/my-bookings`, {
          withCredentials: true,
        });
        setBookings(result.data);
      } catch (error) {
        console.log(error);
        showError("Failed to load bookings");
      } finally {
        setLoading(false);
      }
    };
    if (userData) fetchBookings();
  }, [userData, serverUrl]);

  const handleCancelBooking = async () => {
    setCancelling(true);
    try {
      await axios.put(
        `${serverUrl}/api/booking/cancel/${confirmId}`,
        {},
        { withCredentials: true },
      );
      // List se hatane ke bajaye status update karo
      setBookings((prev) =>
        prev.map((b) =>
          b._id === confirmId ? { ...b, status: "cancelled" } : b,
        ),
      );
      showSuccess("Booking cancelled successfully");
      setConfirmId(null);
    } catch (error) {
      console.log(error);
      showError(error.response?.data?.message || "Failed to cancel booking");
    } finally {
      setCancelling(false);
    }
  };

  const visible =
    tab === "all" ? bookings : bookings.filter((b) => b.status === tab);

  return (
    <PageShell
      title="Trips"
      subtitle="Your bookings, all in one place."
      maxWidth="max-w-[960px]"
    >
      {!loading && bookings.length > 0 && (
        <div className="flex gap-2 mb-6 overflow-x-auto hide-scrollbar">
          {TABS.map((t) => {
            const count =
              t.key === "all"
                ? bookings.length
                : bookings.filter((b) => b.status === t.key).length;
            return (
              <button
                key={t.key}
                onClick={() => setTab(t.key)}
                className={`px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap border transition-colors ${
                  tab === t.key
                    ? "bg-gray-900 text-white border-gray-900"
                    : "border-gray-300 text-gray-700 hover:border-gray-900"
                }`}
              >
                {t.label} · {count}
              </button>
            );
          })}
        </div>
      )}

      {loading ? (
        <div className="flex flex-col gap-4">
          {[0, 1, 2].map((i) => (
            <div
              key={i}
              className="h-40 rounded-2xl bg-gray-100 animate-pulse"
            />
          ))}
        </div>
      ) : bookings.length === 0 ? (
        <EmptyState
          icon={FiCalendar}
          title="No trips booked yet"
          text="Time to dust off your bags and start planning your next adventure."
          action={
            <button className={primaryBtn} onClick={() => navigate("/")}>
              Start searching
            </button>
          }
        />
      ) : visible.length === 0 ? (
        <p className="text-center text-gray-500 py-16">
          No bookings in this tab.
        </p>
      ) : (
        <div className="flex flex-col gap-4">
          {visible.map((booking) => {
            const l = booking.listing;
            return (
              <div
                key={booking._id}
                className="flex flex-col sm:flex-row gap-4 sm:gap-6 p-4 rounded-2xl border border-gray-200 hover:shadow-md transition-shadow"
              >
                <button
                  className="shrink-0"
                  onClick={() => l && navigate(`/viewcard/${l._id}`)}
                  disabled={!l}
                >
                  {l?.image1?.url ? (
                    <img
                      src={l.image1?.url}
                      alt={l.title}
                      className="w-full sm:w-48 h-44 sm:h-36 object-cover rounded-xl"
                    />
                  ) : (
                    <div className="w-full sm:w-48 h-36 rounded-xl bg-gray-100" />
                  )}
                </button>

                <div className="flex-1 min-w-0 flex flex-col">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <h3 className="text-lg font-semibold text-gray-900 truncate capitalize">
                        {l?.title || "Listing removed"}
                      </h3>
                      {l && (
                        <p className="flex items-center gap-1 text-sm text-gray-500 capitalize">
                          <FiMapPin className="w-3.5 h-3.5" /> {l.landMark},{" "}
                          {l.city}
                        </p>
                      )}
                    </div>
                    <span
                      className={`shrink-0 px-2.5 py-1 rounded-full text-xs font-semibold capitalize ${
                        STATUS_STYLES[booking.status] || STATUS_STYLES.pending
                      }`}
                    >
                      {booking.status}
                    </span>
                  </div>

                  <div className="mt-3 flex flex-wrap gap-x-6 gap-y-1 text-sm text-gray-700">
                    <span>
                      <span className="text-gray-500">Check-in</span>{" "}
                      {formatDate(booking.checkIn)}
                    </span>
                    <span>
                      <span className="text-gray-500">Checkout</span>{" "}
                      {formatDate(booking.checkOut)}
                    </span>
                    <span>
                      {booking.totalDays}{" "}
                      {booking.totalDays === 1 ? "night" : "nights"}
                    </span>
                  </div>

                  <div className="mt-auto pt-4 flex items-center justify-between gap-3">
                    <p className="text-gray-900">
                      <span className="font-semibold">
                        {formatINR(booking.totalPrice)}
                      </span>
                      <span className="text-gray-500 text-sm"> total</span>
                    </p>
                    {booking.status === "confirmed" && (
                      <button
                        className={`${outlineBtn} h-10 px-4 text-sm`}
                        onClick={() => setConfirmId(booking._id)}
                      >
                        Cancel booking
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Cancel confirm */}
      {confirmId && (
        <div
          className="fixed inset-0 bg-black/50 z-[100] flex items-center justify-center p-4"
          onClick={() => setConfirmId(null)}
        >
          <div
            className="w-full max-w-[400px] bg-white rounded-2xl p-6 shadow-2xl animate-fadeUp"
            onClick={(e) => e.stopPropagation()}
          >
            <h2 className="text-xl font-semibold text-gray-900">
              Cancel this booking?
            </h2>
            <p className="mt-2 text-[15px] text-gray-500">
              This can't be undone.
            </p>
            <div className="flex gap-3 mt-6">
              <button
                className={`${outlineBtn} flex-1`}
                onClick={() => setConfirmId(null)}
                disabled={cancelling}
              >
                Keep it
              </button>
              <button
                className={`${primaryBtn} flex-1`}
                onClick={handleCancelBooking}
                disabled={cancelling}
              >
                {cancelling ? "Cancelling..." : "Yes, cancel"}
              </button>
            </div>
          </div>
        </div>
      )}
    </PageShell>
  );
}

export default MyBookings;
