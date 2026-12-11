import React, { useContext } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { FiMapPin } from "react-icons/fi";
import { ListingDataContext } from "../Context/ListingContext";
import HostStepLayout from "../Component/HostStepLayout";
import { CATEGORIES } from "../utils/categories";
import { formatINR } from "../Component/PageShell";

const ListingPage3 = () => {
  const navigate = useNavigate();
  const {
    title,
    discription,
    frontEndImage1,
    frontEndImage2,
    frontEndImage3,
    rent,
    city,
    landmark,
    category,
    handleAddListing,
    adding,
  } = useContext(ListingDataContext);

  if (!title || !category) return <Navigate to="/listingpage1" replace />;

  const categoryLabel = CATEGORIES.find((c) => c.key === category)?.label || category;

  return (
    <HostStepLayout
      step={3}
      onBack={() => navigate("/listingpage2")}
      onNext={handleAddListing}
      nextDisabled={adding}
      nextLabel={adding ? "Publishing..." : "Publish listing"}
    >
      <h1 className="text-3xl font-semibold text-gray-900">Review your listing</h1>
      <p className="mt-2 text-gray-500">Here's what guests will see. Looks good?</p>

      <div className="mt-8 rounded-2xl border border-gray-200 shadow-[0_6px_20px_rgba(0,0,0,0.06)] overflow-hidden">
        <div className="grid grid-cols-3 grid-rows-2 gap-1 h-[260px] sm:h-[320px]">
          <img src={frontEndImage1} alt="Cover" className="col-span-2 row-span-2 w-full h-full object-cover" />
          <img src={frontEndImage2} alt="Photo 2" className="w-full h-full object-cover" />
          <img src={frontEndImage3} alt="Photo 3" className="w-full h-full object-cover" />
        </div>

        <div className="p-6">
          <span className="inline-block px-3 py-1 rounded-full bg-gray-100 text-sm font-medium text-gray-700">
            {categoryLabel}
          </span>
          <h2 className="mt-3 text-2xl font-semibold text-gray-900 capitalize">{title}</h2>
          <p className="mt-1 flex items-center gap-1.5 text-gray-600 capitalize">
            <FiMapPin className="w-4 h-4" /> {landmark}, {city}
          </p>
          <p className="mt-4 text-[15px] leading-7 text-gray-700 whitespace-pre-line">{discription}</p>
          <p className="mt-5 pt-5 border-t border-gray-200 text-gray-900">
            <span className="text-xl font-semibold">{formatINR(rent)}</span>
            <span className="text-gray-500"> / night</span>
          </p>
        </div>
      </div>
    </HostStepLayout>
  );
};

export default ListingPage3;
