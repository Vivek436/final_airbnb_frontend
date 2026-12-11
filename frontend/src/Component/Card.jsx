import React, { useContext, useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { FaCheckCircle, FaHeart, FaRegHeart } from "react-icons/fa";
import { IoMdClose } from "react-icons/io";
import { FiChevronLeft, FiChevronRight } from "react-icons/fi";
import { userDataContext } from "../Context/UserContext";
import { authDataContext } from "../Context/AuthContext";
import { ListingDataContext } from "../Context/ListingContext";
import { WishlistContext } from "../Context/WishlistContext";
import axios from "axios";
import { showSuccess, showError } from "../utils/showToast";

function Card({ title, landmark, image1, image2, image3, rent, city, id, listing }) {
  const navigate = useNavigate();
  const { userData } = useContext(userDataContext);
  const { serverUrl } = useContext(authDataContext);
  const { updateListingInContext } = useContext(ListingDataContext);
  const { isInWishlist, toggleWishlist } = useContext(WishlistContext);
  const [showCancelModal, setShowCancelModal] = useState(false);
  const [cancelling, setCancelling] = useState(false);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const imageContainerRef = useRef(null);

  const images = [image1, image2, image3].filter(Boolean);
  const isBooked = listing?.isBooked || false;
  const isOwner = userData?._id === listing?.host;
  const isFavorite = listing && isInWishlist ? isInWishlist(listing?._id || id) : false;

  const handleWishlistToggle = (e) => {
    e.stopPropagation();
    if (!userData) {
      showError("Please login to add to wishlist");
      navigate("/login");
      return;
    }
    const added = toggleWishlist(listing);
    showSuccess(added ? "Added to wishlist" : "Removed from wishlist");
  };

  const goToImage = (e, index) => {
    e.stopPropagation();
    const container = imageContainerRef.current;
    if (!container) return;
    const next = (index + images.length) % images.length;
    setCurrentImageIndex(next);
    container.scrollTo({ left: next * container.clientWidth, behavior: "smooth" });
  };

  // Swipe (mobile) se bhi dot update ho
  const handleScroll = () => {
    const container = imageContainerRef.current;
    if (!container) return;
    const index = Math.round(container.scrollLeft / container.clientWidth);
    if (index !== currentImageIndex) setCurrentImageIndex(index);
  };

  const handleCancelBooking = async (e) => {
    e.stopPropagation();
    setCancelling(true);
    try {
      const bookingsResult = await axios.get(`${serverUrl}/api/booking/host-bookings`, {
        withCredentials: true,
      });
      const listingBooking = bookingsResult.data.find(
        (b) => b.listing?._id === listing._id && b.status === "confirmed",
      );

      if (!listingBooking) {
        showError("No active booking found");
        return;
      }

      await axios.put(
        `${serverUrl}/api/booking/cancel/${listingBooking._id}`,
        {},
        { withCredentials: true },
      );

      updateListingInContext({ ...listing, isBooked: false });
      showSuccess("Booking cancelled successfully!");
      setShowCancelModal(false);
    } catch (error) {
      console.log(error);
      showError(error.response?.data?.message || "Failed to cancel booking");
    } finally {
      setCancelling(false);
    }
  };

  return (
    <>
      <div
        className="group w-full cursor-pointer animate-fadeUp"
        onClick={() => navigate(`/viewcard/${id || listing?._id}`)}
      >
        {/* Image area */}
        <div className="relative w-full aspect-[20/19] rounded-2xl overflow-hidden bg-gray-200">
          <div
            ref={imageContainerRef}
            onScroll={handleScroll}
            className="w-full h-full flex overflow-x-auto snap-x snap-mandatory hide-scrollbar"
          >
            {images.map((src, i) => (
              <img
                key={i}
                src={src}
                alt={title}
                loading="lazy"
                className="w-full h-full shrink-0 object-cover snap-center group-hover:scale-[1.03] transition-transform duration-500"
              />
            ))}
          </div>

          {/* Wishlist */}
          <button
            className="absolute top-3 right-3 z-20 p-1.5 rounded-full hover:scale-110 transition-transform"
            onClick={handleWishlistToggle}
            aria-label={isFavorite ? "Remove from wishlist" : "Add to wishlist"}
          >
            {isFavorite ? (
              <FaHeart className="w-6 h-6 text-brand drop-shadow" />
            ) : (
              <span className="relative block w-6 h-6">
                <FaHeart className="absolute inset-0 w-6 h-6 text-black/35" />
                <FaRegHeart className="absolute inset-0 w-6 h-6 text-white drop-shadow" />
              </span>
            )}
          </button>

          {/* Booked badge */}
          {isBooked && (
            <div className="absolute top-3 left-3 z-10 bg-white rounded-full px-3 py-1 flex items-center gap-1.5 shadow-md">
              <FaCheckCircle className="text-green-600 w-3.5 h-3.5" />
              <span className="text-xs font-semibold text-gray-900">Booked</span>
            </div>
          )}

          {/* Cancel booking (host only) */}
          {isBooked && isOwner && (
            <button
              className="absolute bottom-10 left-3 z-10 bg-white/95 hover:bg-white rounded-full px-3 py-1.5 flex items-center gap-1 shadow-md text-xs font-semibold text-brand"
              onClick={(e) => {
                e.stopPropagation();
                setShowCancelModal(true);
              }}
            >
              <IoMdClose className="w-3.5 h-3.5" />
              Cancel booking
            </button>
          )}

          {/* Arrows (desktop hover) */}
          {images.length > 1 && (
            <>
              <button
                onClick={(e) => goToImage(e, currentImageIndex - 1)}
                className="hidden md:flex absolute left-2 top-1/2 -translate-y-1/2 z-10 w-8 h-8 items-center justify-center rounded-full bg-white/90 shadow opacity-0 group-hover:opacity-100 hover:scale-105 transition"
                aria-label="Previous image"
              >
                <FiChevronLeft className="w-4 h-4" />
              </button>
              <button
                onClick={(e) => goToImage(e, currentImageIndex + 1)}
                className="hidden md:flex absolute right-2 top-1/2 -translate-y-1/2 z-10 w-8 h-8 items-center justify-center rounded-full bg-white/90 shadow opacity-0 group-hover:opacity-100 hover:scale-105 transition"
                aria-label="Next image"
              >
                <FiChevronRight className="w-4 h-4" />
              </button>
            </>
          )}

          {/* Dots */}
          <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex gap-1.5 z-10">
            {images.map((_, index) => (
              <span
                key={index}
                className={`h-1.5 rounded-full transition-all ${
                  currentImageIndex === index ? "bg-white w-4" : "bg-white/60 w-1.5"
                }`}
              />
            ))}
          </div>
        </div>

        {/* Text */}
        <div className="pt-3 flex flex-col gap-0.5">
          <p className="font-semibold text-[15px] text-gray-900 truncate capitalize">
            {landmark}, {city}
          </p>
          <p className="text-[14px] text-gray-500 truncate capitalize">{title}</p>
          <p className="text-[15px] text-gray-900 mt-1">
            <span className="font-semibold">₹{Number(rent).toLocaleString("en-IN")}</span>
            <span className="text-gray-500"> / night</span>
          </p>
        </div>
      </div>

      {/* Cancel Booking Modal */}
      {showCancelModal && (
        <div
          className="fixed inset-0 bg-black/50 flex items-center justify-center z-[100] p-5"
          onClick={(e) => {
            e.stopPropagation();
            setShowCancelModal(false);
          }}
        >
          <div
            className="w-full max-w-[420px] bg-white rounded-2xl overflow-hidden shadow-2xl animate-fadeUp"
            onClick={(e) => e.stopPropagation()}
          >
            <img src={listing?.image1 || image1} alt="listing" className="w-full h-44 object-cover" />
            <div className="p-6 flex flex-col gap-2">
              <h2 className="text-xl font-semibold text-gray-900">Cancel this booking?</h2>
              <p className="text-[15px] text-gray-500">
                The guest's booking for <span className="capitalize">{title}</span> will be cancelled.
                This can't be undone.
              </p>
              <div className="flex gap-3 mt-4">
                <button
                  className="flex-1 py-3 rounded-xl border border-gray-300 font-semibold text-gray-800 hover:bg-gray-50 transition-colors disabled:opacity-50"
                  onClick={(e) => {
                    e.stopPropagation();
                    setShowCancelModal(false);
                  }}
                  disabled={cancelling}
                >
                  Keep booking
                </button>
                <button
                  className="flex-1 py-3 rounded-xl bg-brand hover:bg-brand-dark text-white font-semibold transition-colors disabled:opacity-60"
                  onClick={handleCancelBooking}
                  disabled={cancelling}
                >
                  {cancelling ? "Cancelling..." : "Yes, cancel"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

export default Card;
