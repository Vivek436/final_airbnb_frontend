import React, { useContext } from "react";
import { useNavigate } from "react-router-dom";
import { FiImage, FiUpload } from "react-icons/fi";
import { ListingDataContext } from "../Context/ListingContext";
import HostStepLayout from "../Component/HostStepLayout";
import { inputClass } from "../Component/PageShell";
import { showError } from "../utils/showToast";

const ListingPage1 = () => {
  const navigate = useNavigate();
  const {
    title, setTitle,
    discription, setDiscription,
    frontEndImage1, setFrontEndImage1,
    frontEndImage2, setFrontEndImage2,
    frontEndImage3, setFrontEndImage3,
    backEndImage1, setBackEndImage1,
    backEndImage2, setBackEndImage2,
    backEndImage3, setBackEndImage3,
    rent, setRent,
    city, setCity,
    landmark, setLandmark,
  } = useContext(ListingDataContext);

  const slots = [
    { preview: frontEndImage1, file: backEndImage1, setPreview: setFrontEndImage1, setFile: setBackEndImage1 },
    { preview: frontEndImage2, file: backEndImage2, setPreview: setFrontEndImage2, setFile: setBackEndImage2 },
    { preview: frontEndImage3, file: backEndImage3, setPreview: setFrontEndImage3, setFile: setBackEndImage3 },
  ];

  const handleImage = (slot) => (e) => {
    const file = e.target.files[0];
    if (!file) return;
    slot.setFile(file);
    slot.setPreview(URL.createObjectURL(file));
  };

  const handleNext = (e) => {
    e?.preventDefault();
    if (!title.trim() || !discription?.trim() || !rent || !city.trim() || !landmark.trim()) {
      showError("Please fill all the details");
      return;
    }
    if (Number(rent) <= 0) {
      showError("Rent must be greater than 0");
      return;
    }
    if (slots.some((s) => !s.file)) {
      showError("Please add all 3 photos");
      return;
    }
    navigate("/listingpage2");
  };

  return (
    <HostStepLayout step={1} onBack={() => navigate("/")} onNext={handleNext}>
      <h1 className="text-3xl font-semibold text-gray-900">Tell us about your place</h1>
      <p className="mt-2 text-gray-500">Add photos and the basic details guests will see.</p>

      <form onSubmit={handleNext} className="mt-8 flex flex-col gap-6">
        {/* Photos */}
        <div>
          <span className="text-sm font-medium text-gray-800">Photos</span>
          <div className="mt-2 grid grid-cols-2 sm:grid-cols-3 gap-3">
            {slots.map((slot, i) => (
              <label
                key={i}
                className={`relative aspect-square rounded-2xl overflow-hidden cursor-pointer group ${
                  slot.preview
                    ? "border border-gray-200"
                    : "border-2 border-dashed border-gray-300 hover:border-gray-900 bg-gray-50"
                } ${i === 0 ? "col-span-2 sm:col-span-1" : ""}`}
              >
                {slot.preview ? (
                  <>
                    <img src={slot.preview} alt={`Photo ${i + 1}`} className="w-full h-full object-cover" />
                    <span className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition flex items-center justify-center gap-1.5 text-white text-sm font-medium">
                      <FiUpload className="w-4 h-4" /> Change
                    </span>
                  </>
                ) : (
                  <span className="absolute inset-0 flex flex-col items-center justify-center gap-2 text-gray-500">
                    <FiImage className="w-7 h-7" />
                    <span className="text-sm font-medium">{i === 0 ? "Cover photo" : `Photo ${i + 1}`}</span>
                  </span>
                )}
                {i === 0 && slot.preview && (
                  <span className="absolute top-2 left-2 bg-white text-xs font-semibold px-2 py-1 rounded-md shadow">
                    Cover
                  </span>
                )}
                <input type="file" accept="image/*" className="hidden" onChange={handleImage(slot)} />
              </label>
            ))}
          </div>
        </div>

        <div className="flex flex-col gap-1.5">
          <label htmlFor="title" className="text-sm font-medium text-gray-800">Title</label>
          <input
            id="title"
            className={inputClass}
            placeholder="e.g. Cosy 2BHK near the beach"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <label htmlFor="des" className="text-sm font-medium text-gray-800">Description</label>
          <textarea
            id="des"
            rows={4}
            className={`${inputClass} h-auto py-3 resize-none`}
            placeholder="What makes your place special?"
            value={discription || ""}
            onChange={(e) => setDiscription(e.target.value)}
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="flex flex-col gap-1.5">
            <label htmlFor="rent" className="text-sm font-medium text-gray-800">Rent / night (₹)</label>
            <input
              id="rent"
              type="number"
              min="1"
              className={inputClass}
              placeholder="2500"
              value={rent}
              onChange={(e) => setRent(e.target.value)}
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <label htmlFor="city" className="text-sm font-medium text-gray-800">City</label>
            <input
              id="city"
              className={inputClass}
              placeholder="Goa"
              value={city}
              onChange={(e) => setCity(e.target.value)}
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <label htmlFor="landmark" className="text-sm font-medium text-gray-800">Landmark</label>
            <input
              id="landmark"
              className={inputClass}
              placeholder="Calangute Beach"
              value={landmark}
              onChange={(e) => setLandmark(e.target.value)}
            />
          </div>
        </div>
        {/* Enter dabane par bhi Next */}
        <button type="submit" className="hidden" />
      </form>
    </HostStepLayout>
  );
};

export default ListingPage1;
