import React, { useContext, useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import axios from "axios";
import { FiUpload } from "react-icons/fi";
import { authDataContext } from "../Context/AuthContext";
import { ListingDataContext } from "../Context/ListingContext";
import { showSuccess, showError } from "../utils/showToast";
import { CATEGORIES } from "../utils/categories";
import PageShell, {
  darkBtn,
  outlineBtn,
  inputClass,
} from "../Component/PageShell";

const UpdateListing = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const { serverUrl } = useContext(authDataContext);
  const { updateListingInContext } = useContext(ListingDataContext);

  const [title, setTitle] = useState("");
  const [discription, setDiscription] = useState("");
  const [rent, setRent] = useState("");
  const [city, setCity] = useState("");
  const [landmark, setLandmark] = useState("");
  const [category, setCategory] = useState("");
  const [previews, setPreviews] = useState([null, null, null]);
  const [files, setFiles] = useState([null, null, null]);
  const [updating, setUpdating] = useState(false);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    const fetchListing = async () => {
      try {
        const result = await axios.get(`${serverUrl}/api/listing/get`, {
          withCredentials: true,
        });
        const listing = result.data.find((item) => item._id === id);
        if (!listing) {
          setNotFound(true);
          return;
        }
        setTitle(listing.title);
        setDiscription(listing.discription);
        setRent(listing.rent);
        setCity(listing.city);
        setLandmark(listing.landMark);
        setCategory(listing.category);
        setPreviews([
          listing.image1?.url,
          listing.image2?.url,
          listing.image3?.url,
        ]);
      } catch (error) {
        console.log(error);
        showError("Failed to load listing");
      } finally {
        setLoading(false);
      }
    };
    fetchListing();
  }, [id, serverUrl]);

  const handleImage = (index) => (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setFiles((prev) => prev.map((f, i) => (i === index ? file : f)));
    setPreviews((prev) =>
      prev.map((p, i) => (i === index ? URL.createObjectURL(file) : p)),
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
      formData.append("category", category);
      files.forEach((file, i) => {
        if (file) formData.append(`image${i + 1}`, file);
      });

      const result = await axios.put(
        `${serverUrl}/api/listing/update/${id}`,
        formData,
        {
          withCredentials: true,
        },
      );
      updateListingInContext(result.data);
      showSuccess("Listing updated successfully!");
      navigate(`/viewcard/${id}`);
    } catch (error) {
      console.log(error);
      showError(error.response?.data?.message || "Failed to update listing");
    } finally {
      setUpdating(false);
    }
  };

  return (
    <PageShell
      title="Edit listing"
      subtitle="Update the details guests see."
      backTo={`/viewcard/${id}`}
      maxWidth="max-w-[760px]"
    >
      {loading ? (
        <div className="flex flex-col gap-4 animate-pulse">
          <div className="h-40 rounded-2xl bg-gray-100" />
          <div className="h-12 rounded-xl bg-gray-100" />
          <div className="h-28 rounded-xl bg-gray-100" />
        </div>
      ) : notFound ? (
        <p className="text-center text-gray-500 py-16">Listing not found.</p>
      ) : (
        <form onSubmit={handleUpdateListing} className="flex flex-col gap-6">
          <div>
            <span className="text-sm font-medium text-gray-800">
              Photos (click to change)
            </span>
            <div className="mt-2 grid grid-cols-3 gap-3">
              {previews.map((src, i) => (
                <label
                  key={i}
                  className="relative aspect-square rounded-2xl overflow-hidden border border-gray-200 cursor-pointer group"
                >
                  {src && (
                    <img
                      src={src}
                      alt={`Photo ${i + 1}`}
                      className="w-full h-full object-cover"
                    />
                  )}
                  <span className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition flex items-center justify-center gap-1.5 text-white text-sm font-medium">
                    <FiUpload className="w-4 h-4" /> Change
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

          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="title"
              className="text-sm font-medium text-gray-800"
            >
              Title
            </label>
            <input
              id="title"
              required
              className={inputClass}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label htmlFor="des" className="text-sm font-medium text-gray-800">
              Description
            </label>
            <textarea
              id="des"
              rows={4}
              required
              className={`${inputClass} h-auto py-3 resize-none`}
              value={discription}
              onChange={(e) => setDiscription(e.target.value)}
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <span className="text-sm font-medium text-gray-800">Category</span>
            <div className="flex flex-wrap gap-2">
              {CATEGORIES.map((cat) => {
                const { key, label, Icon } = cat;
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setCategory(key)}
                    className={`flex items-center gap-2 px-3.5 py-2 rounded-full border text-sm font-medium transition-colors ${
                      category === key
                        ? "border-gray-900 bg-gray-900 text-white"
                        : "border-gray-300 text-gray-700 hover:border-gray-900"
                    }`}
                  >
                    <Icon className="w-4 h-4" /> {label}
                  </button>
                );
              })}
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
                required
                className={inputClass}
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
                required
                className={inputClass}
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
                required
                className={inputClass}
                value={landmark}
                onChange={(e) => setLandmark(e.target.value)}
              />
            </div>
          </div>

          <div className="flex gap-3 pt-2">
            <button
              type="button"
              className={`${outlineBtn} flex-1`}
              onClick={() => navigate(`/viewcard/${id}`)}
            >
              Cancel
            </button>
            <button
              type="submit"
              className={`${darkBtn} flex-1`}
              disabled={updating}
            >
              {updating ? "Saving..." : "Save changes"}
            </button>
          </div>
        </form>
      )}
    </PageShell>
  );
};

export default UpdateListing;
