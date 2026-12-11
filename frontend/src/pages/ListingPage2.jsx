import React, { useContext } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { ListingDataContext } from "../Context/ListingContext";
import HostStepLayout from "../Component/HostStepLayout";
import { CATEGORIES } from "../utils/categories";

const ListingPage2 = () => {
  const navigate = useNavigate();
  const { title, category, setCategory } = useContext(ListingDataContext);

  // Refresh par form data khatam ho jata hai, to step 1 se shuru karo
  if (!title) return <Navigate to="/listingpage1" replace />;

  return (
    <HostStepLayout
      step={2}
      onBack={() => navigate("/listingpage1")}
      onNext={() => navigate("/listingpage3")}
      nextDisabled={!category}
    >
      <h1 className="text-3xl font-semibold text-gray-900">Which of these best describes your place?</h1>
      <p className="mt-2 text-gray-500">Guests use categories to find stays like yours.</p>

      <div className="mt-8 grid grid-cols-2 sm:grid-cols-3 gap-3">
        {CATEGORIES.map((cat) => {
          const { key, label, Icon } = cat;
          const active = category === key;
          return (
            <button
              key={key}
              type="button"
              onClick={() => setCategory(key)}
              className={`flex flex-col items-start gap-3 p-4 rounded-2xl border-2 text-left transition-all ${
                active
                  ? "border-gray-900 bg-gray-50"
                  : "border-gray-200 hover:border-gray-900"
              }`}
            >
              <Icon className="w-8 h-8 text-gray-900" />
              <span className="font-semibold text-gray-900">{label}</span>
            </button>
          );
        })}
      </div>
    </HostStepLayout>
  );
};

export default ListingPage2;
