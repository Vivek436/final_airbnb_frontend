import React, { useContext } from "react";
import { useNavigate } from "react-router-dom";
import { FiHeart } from "react-icons/fi";
import { WishlistContext } from "../Context/WishlistContext";
import Card from "../Component/Card";
import PageShell, { EmptyState, primaryBtn } from "../Component/PageShell";

function Wishlist() {
  const navigate = useNavigate();
  const { wishlist } = useContext(WishlistContext);

  return (
    <PageShell
      title="Wishlist"
      subtitle={`${wishlist.length} ${wishlist.length === 1 ? "place" : "places"} saved`}
      maxWidth="max-w-[1440px]"
    >
      {wishlist.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-x-6 gap-y-10">
          {wishlist.map((listing) => (
            <Card
              key={listing._id}
              id={listing._id}
              listing={listing}
              title={listing.title}
              landmark={listing.landMark}
              city={listing.city}
              image1={listing.image1?.url}
              image2={listing.image2?.url}
              image3={listing.image3?.url}
              rent={listing.rent}
            />
          ))}
        </div>
      ) : (
        <EmptyState
          icon={FiHeart}
          title="No saved places yet"
          text="Tap the heart on any listing to save it here for later."
          action={
            <button className={primaryBtn} onClick={() => navigate("/")}>
              Explore stays
            </button>
          }
        />
      )}
    </PageShell>
  );
}

export default Wishlist;
