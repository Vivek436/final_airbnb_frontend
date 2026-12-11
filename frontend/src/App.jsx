import React, { useContext } from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import { Toaster } from "react-hot-toast";
import Home from "./pages/Home";
import Login from "./pages/Login";
import SignUp from "./pages/SignUp";
import ListingPage1 from "./pages/ListingPage1";
import ListingPage2 from "./pages/ListingPage2";
import ListingPage3 from "./pages/ListingPage3";
import MyListing from "./pages/MyListing";
import ViewCard from "./pages/ViewCard";
import UpdateListing from "./pages/UpdateListing";
import MyBookings from "./pages/MyBookings";
import BookingConfirmation from "./pages/BookingConfirmation";
import Wishlist from "./pages/Wishlist";
import HostDashboard from "./pages/HostDashboard";
import NotFound from "./pages/NotFound";
import { userDataContext } from "./Context/UserContext";

// Login zaroori wale pages ke liye wrapper
const ProtectedRoute = ({ children }) => {
  const { userData, userLoading } = useContext(userDataContext);

  if (userLoading) {
    return (
      <div className="w-full h-[100vh] flex items-center justify-center">
        <p className="text-[20px] text-gray-500">Loading...</p>
      </div>
    );
  }

  return userData ? children : <Navigate to="/login" replace />;
};

// Logged-in user ko login/signup page dikhane ki zarurat nahi
const GuestRoute = ({ children }) => {
  const { userData, userLoading } = useContext(userDataContext);
  if (!userLoading && userData) {
    return <Navigate to="/" replace />;
  }
  return children;
};

const protectedPages = [
  ["/listingpage1", <ListingPage1 />],
  ["/listingpage2", <ListingPage2 />],
  ["/listingpage3", <ListingPage3 />],
  ["/mylisting", <MyListing />],
  ["/updatelisting/:id", <UpdateListing />],
  ["/mybookings", <MyBookings />],
  ["/wishlist", <Wishlist />],
  ["/host-dashboard", <HostDashboard />],
  ["/booking-confirmation", <BookingConfirmation />],
];

const App = () => {
  return (
    <>
      <Toaster
        position="top-right"
        reverseOrder={false}
        gutter={12}
        containerStyle={{
          top: 20,
          right: 20,
        }}
        toastOptions={{
          duration: 4000,
        }}
      />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<GuestRoute><Login /></GuestRoute>} />
        <Route path="/signup" element={<GuestRoute><SignUp /></GuestRoute>} />
        <Route path="/viewcard/:id" element={<ViewCard />} />
        {protectedPages.map(([path, element]) => (
          <Route
            key={path}
            path={path}
            element={<ProtectedRoute>{element}</ProtectedRoute>}
          />
        ))}
        {/* 404 Not Found Route */}
        <Route path="*" element={<NotFound />} />
      </Routes>
    </>
  );
};

export default App;
