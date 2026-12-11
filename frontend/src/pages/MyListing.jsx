import React, { useContext, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { FiHome, FiPlus } from "react-icons/fi";
import { userDataContext } from "../Context/UserContext";
import { authDataContext } from "../Context/AuthContext";
import Card from "../Component/Card";
import SkeletonCard from "../Component/SkeletonCard";
import PageShell, { EmptyState, primaryBtn } from "../Component/PageShell";

const grid = "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-x-6 gap-y-10";

function MyListing() {
  const navigate = useNavigate();
  const { userData } = useContext(userDataContext);
  const { serverUrl } = useContext(authDataContext);
  const [myListings, setMyListings] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchMyListings = async () => {
      try {
        setLoading(true);
        const result = await axios.get(`${serverUrl}/api/listing/get`, { withCredentials: true });
        setMyListings(result.data.filter((listing) => listing.host === userData?._id));
      } catch (error) {
        console.log(error);
      } finally {
        setLoading(false);
      }
    };
    if (userData) fetchMyListings();
  }, [userData, serverUrl]);

  return (
    <PageShell
      title="My listings"
      subtitle={loading ? "Loading your places..." : `${myListings.length} ${myListings.length === 1 ? "place" : "places"} listed`}
      maxWidth="max-w-[1440px]"
      actions={
        myListings.length > 0 && (
          <button className={primaryBtn} onClick={() => navigate("/listingpage1")}>
            <FiPlus className="w-4 h-4" /> New listing
          </button>
        )
      }
    >
      {loading ? (
        <div className={grid}>
          {[0, 1, 2, 3].map((i) => <SkeletonCard key={i} />)}
        </div>
      ) : myListings.length > 0 ? (
        <div className={grid}>
          {myListings.map((list) => (
            <Card
              key={list._id}
              id={list._id}
              listing={list}
              title={list.title}
              landmark={list.landMark}
              city={list.city}
              image1={list.image1}
              image2={list.image2}
              image3={list.image3}
              rent={list.rent}
            />
          ))}
        </div>
      ) : (
        <EmptyState
          icon={FiHome}
          title="You haven't listed any places yet"
          text="Share your space with guests and start earning."
          action={<button className={primaryBtn} onClick={() => navigate("/listingpage1")}>List your first place</button>}
        />
      )}
    </PageShell>
  );
}

export default MyListing;
