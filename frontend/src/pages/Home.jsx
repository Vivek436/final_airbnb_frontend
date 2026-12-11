import React, { useContext } from "react";
import { FiSearch } from "react-icons/fi";
import Nav from "../Component/Nav";
import Footer from "../Component/Footer";
import SkeletonCard from "../Component/SkeletonCard";
import { ListingDataContext } from "../Context/ListingContext";
import Card from "../Component/Card";

const Home = () => {
  const { listingData, searchQuery, selectedCategory, isLoading } =
    useContext(ListingDataContext);

  return (
    <div className="min-h-screen bg-white flex flex-col">
      <Nav />

      <main className="flex-1 w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 pt-8 pb-16">
        {!isLoading &&
          listingData.length > 0 &&
          (searchQuery || selectedCategory) && (
            <p className="text-[15px] text-gray-600 mb-6">
              {listingData.length} {listingData.length === 1 ? "stay" : "stays"}
              {selectedCategory && (
                <span className="capitalize"> in {selectedCategory}</span>
              )}
              {searchQuery && <> matching “{searchQuery}”</>}
            </p>
          )}

        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-x-6 gap-y-10">
            {Array.from({ length: 8 }).map((_, index) => (
              <SkeletonCard key={index} />
            ))}
          </div>
        ) : listingData.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-x-6 gap-y-10">
            {listingData.map((list) => (
              <Card
                key={list._id}
                id={list._id}
                listing={list}
                title={list.title}
                landmark={list.landMark}
                city={list.city}
                image1={list.image1?.url}
                image2={list.image2?.url}
                image3={list.image3?.url}
                rent={list.rent}
              />
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center text-center gap-3 py-24">
            <div className="w-16 h-16 rounded-full bg-gray-100 flex items-center justify-center mb-2">
              <FiSearch className="w-7 h-7 text-gray-400" />
            </div>
            <p className="text-xl font-semibold text-gray-900">
              {searchQuery
                ? `No results for “${searchQuery}”`
                : selectedCategory
                  ? `No ${selectedCategory} listings yet`
                  : "No listings available"}
            </p>
            <p className="text-[15px] text-gray-500">
              Try changing your search or choosing another category.
            </p>
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
};

export default Home;
