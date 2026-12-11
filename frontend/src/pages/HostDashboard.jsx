import React, { useContext, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import {
  FiHome,
  FiCalendar,
  FiTrendingUp,
  FiCheckCircle,
  FiPlus,
} from "react-icons/fi";
import { userDataContext } from "../Context/UserContext";
import { authDataContext } from "../Context/AuthContext";
import PageShell, {
  primaryBtn,
  outlineBtn,
  formatINR,
  formatDate,
} from "../Component/PageShell";

const StatCard = ({ icon, label, value, hint, tint }) => {
  const Icon = icon;
  return (
    <div className="p-5 rounded-2xl border border-gray-200 bg-white">
      <div
        className={`w-10 h-10 rounded-xl flex items-center justify-center ${tint}`}
      >
        <Icon className="w-5 h-5" />
      </div>
      <p className="mt-4 text-sm text-gray-500">{label}</p>
      <p className="mt-1 text-2xl font-semibold text-gray-900">{value}</p>
      <p className="mt-1 text-xs text-gray-400">{hint}</p>
    </div>
  );
};

function HostDashboard() {
  const navigate = useNavigate();
  const { userData } = useContext(userDataContext);
  const { serverUrl } = useContext(authDataContext);
  const [stats, setStats] = useState({
    totalListings: 0,
    totalBookings: 0,
    totalRevenue: 0,
    activeBookings: 0,
  });
  const [recentBookings, setRecentBookings] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoading(true);
        const [listingsResult, bookingsResult] = await Promise.all([
          axios.get(`${serverUrl}/api/listing/get`, { withCredentials: true }),
          axios.get(`${serverUrl}/api/booking/host-bookings`, {
            withCredentials: true,
          }),
        ]);
        const hostListings = listingsResult.data.filter(
          (listing) => listing.host === userData._id,
        );
        const hostBookings = bookingsResult.data;
        const confirmed = hostBookings.filter((b) => b.status === "confirmed");

        setStats({
          totalListings: hostListings.length,
          totalBookings: hostBookings.length,
          totalRevenue: confirmed.reduce((sum, b) => sum + b.totalPrice, 0),
          activeBookings: confirmed.length,
        });
        setRecentBookings(hostBookings.slice(0, 6));
      } catch (error) {
        console.log(error);
      } finally {
        setLoading(false);
      }
    };
    if (userData) fetchDashboardData();
  }, [userData, serverUrl]);

  return (
    <PageShell
      title={`Welcome back, ${userData?.name?.split(" ")[0] || "Host"}`}
      subtitle="Here's how your listings are doing."
      actions={
        <>
          <button className={outlineBtn} onClick={() => navigate("/mylisting")}>
            My listings
          </button>
          <button
            className={primaryBtn}
            onClick={() => navigate("/listingpage1")}
          >
            <FiPlus className="w-4 h-4" /> New listing
          </button>
        </>
      }
    >
      {loading ? (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[0, 1, 2, 3].map((i) => (
            <div
              key={i}
              className="h-36 rounded-2xl bg-gray-100 animate-pulse"
            />
          ))}
        </div>
      ) : (
        <>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <StatCard
              icon={FiHome}
              label="Listings"
              value={stats.totalListings}
              hint="Properties listed"
              tint="bg-rose-50 text-brand"
            />
            <StatCard
              icon={FiCalendar}
              label="Total bookings"
              value={stats.totalBookings}
              hint="All time"
              tint="bg-blue-50 text-blue-600"
            />
            <StatCard
              icon={FiTrendingUp}
              label="Revenue"
              value={formatINR(stats.totalRevenue)}
              hint="From active bookings"
              tint="bg-amber-50 text-amber-600"
            />
            <StatCard
              icon={FiCheckCircle}
              label="Active bookings"
              value={stats.activeBookings}
              hint="Currently confirmed"
              tint="bg-green-50 text-green-600"
            />
          </div>

          <section className="mt-10">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">
              Recent bookings
            </h2>
            {recentBookings.length > 0 ? (
              <div className="rounded-2xl border border-gray-200 divide-y divide-gray-100 overflow-hidden">
                {recentBookings.map((booking) => (
                  <div
                    key={booking._id}
                    className="flex items-center gap-4 p-4 hover:bg-gray-50 transition-colors"
                  >
                    {booking.listing?.image1 ? (
                      <img
                        src={booking.listing.image1?.url}
                        alt={booking.listing.title}
                        className="w-14 h-14 rounded-xl object-cover shrink-0"
                      />
                    ) : (
                      <div className="w-14 h-14 rounded-xl bg-gray-100 shrink-0" />
                    )}
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-gray-900 truncate capitalize">
                        {booking.listing?.title || "Listing removed"}
                      </p>
                      <p className="text-sm text-gray-500 truncate">
                        {booking.guest?.name ? `${booking.guest.name} · ` : ""}
                        {formatDate(booking.checkIn)} –{" "}
                        {formatDate(booking.checkOut)}
                      </p>
                    </div>
                    <div className="text-right shrink-0">
                      <p className="font-semibold text-gray-900">
                        {formatINR(booking.totalPrice)}
                      </p>
                      <span
                        className={`text-xs font-semibold capitalize ${
                          booking.status === "confirmed"
                            ? "text-green-600"
                            : "text-gray-500"
                        }`}
                      >
                        {booking.status}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-gray-500 py-10 text-center border border-dashed border-gray-300 rounded-2xl">
                No bookings yet. They'll show up here once guests book your
                place.
              </p>
            )}
          </section>
        </>
      )}
    </PageShell>
  );
}

export default HostDashboard;
