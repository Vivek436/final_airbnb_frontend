import React, { useContext, useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import axios from "axios";
import {
  FiArrowLeft,
  FiShare,
  FiHeart,
  FiEdit2,
  FiTrash2,
  FiX,
  FiLink,
  FiMapPin,
  FiUpload,
} from "react-icons/fi";
import {
  FaHeart,
  FaWhatsapp,
  FaFacebookF,
  FaXTwitter,
  FaCircleCheck,
} from "react-icons/fa6";
import { userDataContext } from "../Context/UserContext";
import { ListingDataContext } from "../Context/ListingContext";
import { authDataContext } from "../Context/AuthContext";
import { WishlistContext } from "../Context/WishlistContext";
import { showSuccess, showError } from "../utils/showToast";

const ONE_DAY = 1000 * 60 * 60 * 24;
const todayStr = () => new Date().toISOString().split("T")[0];
const formatINR = (n) => `₹${Number(n || 0).toLocaleString("en-IN")}`;

const inputClass =
  "w-full h-12 px-4 rounded-xl border border-gray-300 text-[15px] outline-none focus:border-gray-900 focus:ring-1 focus:ring-gray-900 transition";

// Chhota reusable modal shell
const Modal = ({ onClose, children, maxWidth = "max-w-[440px]" }) => (
  <div
    className="fixed inset-0 bg-black/50 flex items-center justify-center z-[100] p-4"
    onClick={onClose}
  >
    <div
      className={`w-full ${maxWidth} max-h-[92vh] overflow-auto bg-white rounded-2xl shadow-2xl animate-fadeUp`}
      onClick={(e) => e.stopPropagation()}
    >
      {children}
    </div>
  </div>
);

const ModalHeader = ({ title, onClose }) => (
  <div className="sticky top-0 bg-white z-10 flex items-center justify-between px-6 py-4 border-b border-gray-100">
    <button
      onClick={onClose}
      className="p-1.5 -ml-1.5 rounded-full hover:bg-gray-100"
      aria-label="Close"
    >
      <FiX className="w-5 h-5" />
    </button>
    <h2 className="text-base font-semibold text-gray-900">{title}</h2>
    <span className="w-8" />
  </div>
);

const ViewCard = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const [listing, setListing] = useState(null);
  const [loading, setLoading] = useState(true);
  const { userData } = useContext(userDataContext);
  const { serverUrl } = useContext(authDataContext);
  const { updateListingInContext } = useContext(ListingDataContext);
  const { isInWishlist, toggleWishlist } = useContext(WishlistContext);
  const [showUpdateModal, setShowUpdateModal] = useState(false);
  const [showCancelModal, setShowCancelModal] = useState(false);
  const [showShareModal, setShowShareModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [checkIn, setCheckIn] = useState("");
  const [checkOut, setCheckOut] = useState("");
  const [booking, setBooking] = useState(false);
  const [cancelling, setCancelling] = useState(false);
  const [deleting, setDeleting] = useState(false);

  // Update form states
  const [title, setTitle] = useState("");
  const [discription, setDiscription] = useState("");
  const [rent, setRent] = useState("");
  const [city, setCity] = useState("");
  const [landmark, setLandmark] = useState("");
  const [frontEndImages, setFrontEndImages] = useState([null, null, null]);
  const [backEndImages, setBackEndImages] = useState([null, null, null]);
  const [updating, setUpdating] = useState(false);

  const fillForm = (l) => {
    setTitle(l.title);
    setDiscription(l.discription);
    setRent(l.rent);
    setCity(l.city);
    setLandmark(l.landMark);
    setFrontEndImages([l.image1, l.image2, l.image3]);
    setBackEndImages([null, null, null]);
  };

  useEffect(() => {
    const fetchListing = async () => {
      try {
        setLoading(true);
        const result = await axios.get(`${serverUrl}/api/listing/get`, {
          withCredentials: true,
        });
        const foundListing = result.data.find((item) => item._id === id);
        setListing(foundListing || null);
        if (foundListing) fillForm(foundListing);
      } catch (error) {
        console.log(error);
      } finally {
        setLoading(false);
      }
    };
    fetchListing();
  }, [id, serverUrl]);

  const handleImage = (index) => (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setBackEndImages((prev) =>
      prev.map((img, i) => (i === index ? file : img)),
    );
    setFrontEndImages((prev) =>
      prev.map((img, i) => (i === index ? URL.createObjectURL(file) : img)),
    );
  };

  const handleUpdateListing = async (e) => {
    e.preventDefault();
    setUpdating(true);
    try {
      const formData = new FormData();
      formData.append("title", title);
      formData.append("discription", discription);
      formData.append("rent", rent);
      formData.append("city", city);
      formData.append("landmark", landmark);
      formData.append("category", listing.category);
      backEndImages.forEach((file, i) => {
        if (file) formData.append(`image${i + 1}`, file);
      });

      const result = await axios.put(
        `${serverUrl}/api/listing/update/${id}`,
        formData,
        {
          withCredentials: true,
        },
      );

      setListing(result.data);
      updateListingInContext(result.data);
      fillForm(result.data);
      showSuccess("Listing updated successfully!");
      setShowUpdateModal(false);
    } catch (error) {
      console.log(error);
      showError(error.response?.data?.message || "Failed to update listing");
    } finally {
      setUpdating(false);
    }
  };

  const nights =
    checkIn && checkOut
      ? Math.ceil((new Date(checkOut) - new Date(checkIn)) / ONE_DAY)
      : 0;
  // Backend bhi yahi charge karta hai: nights × rent
  const total = nights > 0 ? nights * (listing?.rent || 0) : 0;

  const handleBooking = async (e) => {
    e.preventDefault();
    if (!userData) {
      showError("Please login to book");
      navigate("/login");
      return;
    }
    if (nights <= 0) {
      showError("Check-out must be after check-in");
      return;
    }
    setBooking(true);
    try {
      const result = await axios.post(
        `${serverUrl}/api/booking/create`,
        { listingId: id, checkIn, checkOut },
        { withCredentials: true },
      );

      showSuccess("Booking confirmed successfully!");
      const updatedListing = { ...listing, isBooked: true };
      setListing(updatedListing);
      updateListingInContext(updatedListing);
      navigate("/booking-confirmation", {
        state: { bookingData: result.data },
      });
    } catch (error) {
      console.log(error);
      showError(error.response?.data?.message || "Failed to create booking");
    } finally {
      setBooking(false);
    }
  };

  const handleCancelBooking = async () => {
    setCancelling(true);
    try {
      const bookingsResult = await axios.get(
        `${serverUrl}/api/booking/host-bookings`,
        {
          withCredentials: true,
        },
      );
      const listingBooking = bookingsResult.data.find(
        (b) => b.listing?._id === id && b.status === "confirmed",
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

      const updatedListing = { ...listing, isBooked: false };
      setListing(updatedListing);
      updateListingInContext(updatedListing);
      showSuccess("Booking cancelled successfully!");
      setShowCancelModal(false);
    } catch (error) {
      console.log(error);
      showError(error.response?.data?.message || "Failed to cancel booking");
    } finally {
      setCancelling(false);
    }
  };

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await axios.delete(`${serverUrl}/api/listing/delete/${id}`, {
        withCredentials: true,
      });
      showSuccess("Listing deleted successfully!");
      navigate("/mylisting");
    } catch (error) {
      console.log(error);
      showError(error.response?.data?.message || "Failed to delete listing");
    } finally {
      setDeleting(false);
    }
  };

  const handleShare = async (platform) => {
    const url = window.location.href;
    const text = `Check out this ${listing.category} in ${listing.city}! ${formatINR(listing.rent)}/night`;

    switch (platform) {
      case "copy":
        try {
          await navigator.clipboard.writeText(url);
          showSuccess("Link copied to clipboard!");
          setShowShareModal(false);
        } catch {
          showError("Failed to copy link");
        }
        break;
      case "whatsapp":
        window.open(
          `https://wa.me/?text=${encodeURIComponent(text + " " + url)}`,
          "_blank",
        );
        break;
      case "facebook":
        window.open(
          `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`,
          "_blank",
        );
        break;
      case "twitter":
        window.open(
          `https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}&url=${encodeURIComponent(url)}`,
          "_blank",
        );
        break;
      default:
        break;
    }
  };

  const handleWishlist = () => {
    if (!userData) {
      showError("Please login to add to wishlist");
      navigate("/login");
      return;
    }
    const added = toggleWishlist(listing);
    showSuccess(added ? "Added to wishlist" : "Removed from wishlist");
  };

  if (loading) {
    return (
      <div className="max-w-[1120px] mx-auto px-4 sm:px-6 py-8 animate-pulse">
        <div className="h-8 w-2/3 bg-gray-200 rounded mb-6" />
        <div className="w-full h-[300px] md:h-[440px] bg-gray-200 rounded-2xl" />
        <div className="mt-8 h-5 w-1/2 bg-gray-200 rounded" />
        <div className="mt-3 h-4 w-1/3 bg-gray-200 rounded" />
      </div>
    );
  }

  if (!listing) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-4 px-4 text-center">
        <p className="text-2xl font-semibold text-gray-900">
          Listing not found
        </p>
        <p className="text-gray-500">It may have been removed by the host.</p>
        <button
          onClick={() => navigate("/")}
          className="mt-2 px-6 py-3 rounded-xl bg-gray-900 text-white font-semibold hover:bg-black"
        >
          Back to home
        </button>
      </div>
    );
  }

  const isOwner = userData?._id === listing.host;
  const favorite = isInWishlist?.(listing._id);
  const images = [
    listing.image1?.url,
    listing.image2?.url,
    listing.image3?.url,
  ].filter(Boolean);

  const iconBtn =
    "flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium text-gray-800 hover:bg-gray-100 transition-colors";

  return (
    <div className="min-h-screen bg-white">
      {/* Top bar */}
      <div className="sticky top-0 z-40 bg-white/95 backdrop-blur border-b border-gray-100">
        <div className="max-w-[1120px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <button
            // Direct link se aaye ho to history me pichla page nahi hota, tab Home par bhejo
            onClick={() =>
              window.history.state?.idx > 0 ? navigate(-1) : navigate("/")
            }
            className={iconBtn}
          >
            <FiArrowLeft className="w-4 h-4" /> Back
          </button>
          <div className="flex items-center gap-1">
            <button onClick={() => setShowShareModal(true)} className={iconBtn}>
              <FiShare className="w-4 h-4" />{" "}
              <span className="underline">Share</span>
            </button>
            {!isOwner && (
              <button onClick={handleWishlist} className={iconBtn}>
                {favorite ? (
                  <FaHeart className="w-4 h-4 text-brand" />
                ) : (
                  <FiHeart className="w-4 h-4" />
                )}
                <span className="underline">{favorite ? "Saved" : "Save"}</span>
              </button>
            )}
          </div>
        </div>
      </div>

      <main className="max-w-[1120px] mx-auto px-4 sm:px-6 pt-6 pb-16">
        {/* Title */}
        <h1 className="text-2xl md:text-[28px] font-semibold text-gray-900 capitalize">
          {listing.title}
        </h1>
        <p className="mt-1 flex items-center gap-1.5 text-[15px] text-gray-600 capitalize">
          <FiMapPin className="w-4 h-4" /> {listing.landMark}, {listing.city}
        </p>

        {/* Gallery */}
        <div className="mt-6 grid grid-cols-1 md:grid-cols-4 md:grid-rows-2 gap-2 h-[280px] sm:h-[360px] md:h-[440px] rounded-2xl overflow-hidden">
          <img
            src={images[0]}
            alt={listing.title}
            className="w-full h-full object-cover md:col-span-2 md:row-span-2 hover:brightness-95 transition"
          />
          {images.slice(1).map((src, i) => (
            <img
              key={i}
              src={src}
              alt={listing.title}
              className="hidden md:block w-full h-full object-cover md:col-span-2 hover:brightness-95 transition"
            />
          ))}
        </div>

        {/* Mobile thumbnails */}
        {images.length > 1 && (
          <div className="md:hidden mt-2 grid grid-cols-2 gap-2">
            {images.slice(1).map((src, i) => (
              <img
                key={i}
                src={src}
                alt={listing.title}
                className="w-full h-28 object-cover rounded-xl"
              />
            ))}
          </div>
        )}

        <div className="mt-10 grid grid-cols-1 lg:grid-cols-[1fr_380px] gap-10 lg:gap-16">
          {/* Left: details */}
          <div>
            <div className="pb-6 border-b border-gray-200">
              <h2 className="text-xl font-semibold text-gray-900 capitalize">
                {listing.category} in {listing.city}
              </h2>
              <div className="mt-3 flex flex-wrap gap-2">
                <span className="px-3 py-1 rounded-full bg-gray-100 text-sm font-medium text-gray-700 capitalize">
                  {listing.category}
                </span>
                {listing.isBooked ? (
                  <span className="px-3 py-1 rounded-full bg-green-50 text-sm font-medium text-green-700 flex items-center gap-1.5">
                    <FaCircleCheck className="w-3.5 h-3.5" /> Currently booked
                  </span>
                ) : (
                  <span className="px-3 py-1 rounded-full bg-blue-50 text-sm font-medium text-blue-700">
                    Available
                  </span>
                )}
              </div>
            </div>

            <div className="py-6 border-b border-gray-200">
              <h3 className="text-lg font-semibold text-gray-900 mb-3">
                About this place
              </h3>
              <p className="text-[15px] leading-7 text-gray-700 whitespace-pre-line first-letter:uppercase">
                {listing.discription}
              </p>
            </div>

            <div className="py-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-3">
                Where you'll be
              </h3>
              <p className="text-[15px] text-gray-700 capitalize">
                {listing.landMark}, {listing.city}
              </p>
            </div>
          </div>

          {/* Right: booking / owner card */}
          <aside className="lg:sticky lg:top-24 h-fit">
            <div className="rounded-2xl border border-gray-200 shadow-[0_6px_20px_rgba(0,0,0,0.08)] p-6">
              <p className="text-gray-900">
                <span className="text-2xl font-semibold">
                  {formatINR(listing.rent)}
                </span>
                <span className="text-gray-500"> / night</span>
              </p>

              {isOwner ? (
                <div className="mt-5 flex flex-col gap-3">
                  <p className="text-sm text-gray-500">
                    You are the host of this listing.
                  </p>
                  <button
                    onClick={() => setShowUpdateModal(true)}
                    className="h-12 rounded-xl bg-gray-900 hover:bg-black text-white font-semibold flex items-center justify-center gap-2 transition-colors"
                  >
                    <FiEdit2 className="w-4 h-4" /> Edit listing
                  </button>
                  {listing.isBooked && (
                    <button
                      onClick={() => setShowCancelModal(true)}
                      className="h-12 rounded-xl border border-brand text-brand hover:bg-rose-50 font-semibold transition-colors"
                    >
                      Cancel current booking
                    </button>
                  )}
                  <button
                    onClick={() => setShowDeleteModal(true)}
                    className="h-12 rounded-xl border border-gray-300 text-gray-700 hover:bg-gray-50 font-semibold flex items-center justify-center gap-2 transition-colors"
                  >
                    <FiTrash2 className="w-4 h-4" /> Delete listing
                  </button>
                </div>
              ) : (
                <form onSubmit={handleBooking} className="mt-5">
                  <div className="grid grid-cols-2 rounded-xl border border-gray-400 overflow-hidden">
                    <label className="p-3 border-r border-gray-400 cursor-pointer">
                      <span className="block text-[10px] font-bold uppercase tracking-wide text-gray-900">
                        Check-in
                      </span>
                      <input
                        type="date"
                        required
                        value={checkIn}
                        min={todayStr()}
                        onChange={(e) => {
                          setCheckIn(e.target.value);
                          if (checkOut && e.target.value >= checkOut)
                            setCheckOut("");
                        }}
                        className="w-full text-sm outline-none bg-transparent"
                        disabled={listing.isBooked}
                      />
                    </label>
                    <label className="p-3 cursor-pointer">
                      <span className="block text-[10px] font-bold uppercase tracking-wide text-gray-900">
                        Checkout
                      </span>
                      <input
                        type="date"
                        required
                        value={checkOut}
                        min={checkIn || todayStr()}
                        onChange={(e) => setCheckOut(e.target.value)}
                        className="w-full text-sm outline-none bg-transparent"
                        disabled={listing.isBooked}
                      />
                    </label>
                  </div>

                  <button
                    type="submit"
                    disabled={booking || listing.isBooked}
                    className="mt-4 w-full h-12 rounded-xl bg-gradient-to-r from-[#e61e4d] to-[#d70466] hover:brightness-95 text-white font-semibold transition disabled:from-gray-300 disabled:to-gray-300 disabled:cursor-not-allowed"
                  >
                    {listing.isBooked
                      ? "Currently booked"
                      : booking
                        ? "Reserving..."
                        : "Reserve"}
                  </button>

                  {!listing.isBooked && (
                    <p className="mt-3 text-center text-sm text-gray-500">
                      You won't be charged yet
                    </p>
                  )}

                  {nights > 0 && (
                    <div className="mt-5 flex flex-col gap-3 text-[15px]">
                      <div className="flex justify-between text-gray-700">
                        <span className="underline">
                          {formatINR(listing.rent)} × {nights}{" "}
                          {nights === 1 ? "night" : "nights"}
                        </span>
                        <span>{formatINR(total)}</span>
                      </div>
                      <div className="h-px bg-gray-200" />
                      <div className="flex justify-between font-semibold text-gray-900">
                        <span>Total</span>
                        <span>{formatINR(total)}</span>
                      </div>
                    </div>
                  )}
                </form>
              )}
            </div>
          </aside>
        </div>
      </main>

      {/* Update Modal */}
      {showUpdateModal && (
        <Modal
          onClose={() => setShowUpdateModal(false)}
          maxWidth="max-w-[640px]"
        >
          <ModalHeader
            title="Edit listing"
            onClose={() => setShowUpdateModal(false)}
          />
          <form
            className="p-6 flex flex-col gap-5"
            onSubmit={handleUpdateListing}
          >
            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="title"
                className="text-sm font-medium text-gray-800"
              >
                Title
              </label>
              <input
                id="title"
                className={inputClass}
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="des"
                className="text-sm font-medium text-gray-800"
              >
                Description
              </label>
              <textarea
                id="des"
                rows={4}
                className={`${inputClass} h-auto py-3 resize-none`}
                required
                value={discription}
                onChange={(e) => setDiscription(e.target.value)}
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <span className="text-sm font-medium text-gray-800">Photos</span>
              <div className="grid grid-cols-3 gap-3">
                {frontEndImages.map((src, i) => (
                  <label
                    key={i}
                    className="relative aspect-square rounded-xl overflow-hidden border border-gray-200 cursor-pointer group"
                  >
                    {src && (
                      <img
                        src={src}
                        alt={`Photo ${i + 1}`}
                        className="w-full h-full object-cover"
                      />
                    )}
                    <span className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition flex flex-col items-center justify-center text-white text-xs font-medium gap-1">
                      <FiUpload className="w-5 h-5" /> Change
                    </span>
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={handleImage(i)}
                    />
                  </label>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="rent"
                  className="text-sm font-medium text-gray-800"
                >
                  Rent / night (₹)
                </label>
                <input
                  id="rent"
                  type="number"
                  min="1"
                  className={inputClass}
                  required
                  value={rent}
                  onChange={(e) => setRent(e.target.value)}
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="city"
                  className="text-sm font-medium text-gray-800"
                >
                  City
                </label>
                <input
                  id="city"
                  className={inputClass}
                  required
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="landmark"
                  className="text-sm font-medium text-gray-800"
                >
                  Landmark
                </label>
                <input
                  id="landmark"
                  className={inputClass}
                  required
                  value={landmark}
                  onChange={(e) => setLandmark(e.target.value)}
                />
              </div>
            </div>

            <div className="flex gap-3 pt-2">
              <button
                type="button"
                onClick={() => {
                  fillForm(listing);
                  setShowUpdateModal(false);
                }}
                className="flex-1 h-12 rounded-xl border border-gray-300 font-semibold text-gray-800 hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={updating}
                className="flex-1 h-12 rounded-xl bg-gray-900 hover:bg-black text-white font-semibold disabled:opacity-60"
              >
                {updating ? "Saving..." : "Save changes"}
              </button>
            </div>
          </form>
        </Modal>
      )}

      {/* Cancel Booking Modal */}
      {showCancelModal && (
        <Modal
          onClose={() => setShowCancelModal(false)}
          maxWidth="max-w-[420px]"
        >
          <img
            src={listing.image1?.url}
            alt="listing"
            className="w-full h-44 object-cover"
          />
          <div className="p-6">
            <h2 className="text-xl font-semibold text-gray-900">
              Cancel this booking?
            </h2>
            <p className="mt-2 text-[15px] text-gray-500">
              The guest's booking will be cancelled. This can't be undone.
            </p>
            <div className="flex gap-3 mt-6">
              <button
                className="flex-1 h-12 rounded-xl border border-gray-300 font-semibold text-gray-800 hover:bg-gray-50"
                onClick={() => setShowCancelModal(false)}
                disabled={cancelling}
              >
                Keep booking
              </button>
              <button
                className="flex-1 h-12 rounded-xl bg-brand hover:bg-brand-dark text-white font-semibold disabled:opacity-60"
                onClick={handleCancelBooking}
                disabled={cancelling}
              >
                {cancelling ? "Cancelling..." : "Yes, cancel"}
              </button>
            </div>
          </div>
        </Modal>
      )}

      {/* Delete Modal */}
      {showDeleteModal && (
        <Modal
          onClose={() => setShowDeleteModal(false)}
          maxWidth="max-w-[420px]"
        >
          <div className="p-6">
            <div className="w-12 h-12 rounded-full bg-rose-50 flex items-center justify-center mb-4">
              <FiTrash2 className="w-5 h-5 text-brand" />
            </div>
            <h2 className="text-xl font-semibold text-gray-900">
              Delete this listing?
            </h2>
            <p className="mt-2 text-[15px] text-gray-500">
              “<span className="capitalize">{listing.title}</span>” will be
              removed permanently.
            </p>
            <div className="flex gap-3 mt-6">
              <button
                className="flex-1 h-12 rounded-xl border border-gray-300 font-semibold text-gray-800 hover:bg-gray-50"
                onClick={() => setShowDeleteModal(false)}
                disabled={deleting}
              >
                Cancel
              </button>
              <button
                className="flex-1 h-12 rounded-xl bg-brand hover:bg-brand-dark text-white font-semibold disabled:opacity-60"
                onClick={handleDelete}
                disabled={deleting}
              >
                {deleting ? "Deleting..." : "Delete"}
              </button>
            </div>
          </div>
        </Modal>
      )}

      {/* Share Modal */}
      {showShareModal && (
        <Modal
          onClose={() => setShowShareModal(false)}
          maxWidth="max-w-[480px]"
        >
          <ModalHeader
            title="Share this place"
            onClose={() => setShowShareModal(false)}
          />
          <div className="p-6">
            <div className="flex items-center gap-4 mb-6">
              <img
                src={listing.image1?.url}
                alt={listing.title}
                className="w-16 h-16 rounded-xl object-cover"
              />
              <div className="min-w-0">
                <p className="font-semibold text-gray-900 truncate capitalize">
                  {listing.title}
                </p>
                <p className="text-sm text-gray-500 truncate capitalize">
                  {listing.landMark}, {listing.city}
                </p>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              {[
                { key: "copy", label: "Copy link", Icon: FiLink },
                { key: "whatsapp", label: "WhatsApp", Icon: FaWhatsapp },
                { key: "facebook", label: "Facebook", Icon: FaFacebookF },
                { key: "twitter", label: "X (Twitter)", Icon: FaXTwitter },
              ].map((opt) => {
                const { key, label, Icon } = opt;
                return (
                  <button
                    key={key}
                    onClick={() => handleShare(key)}
                    className="flex items-center gap-3 px-4 h-14 rounded-xl border border-gray-300 hover:border-gray-900 font-medium text-gray-800 transition-colors"
                  >
                    <Icon className="w-5 h-5" /> {label}
                  </button>
                );
              })}
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
};

export default ViewCard;
