import React, { useContext, useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import logo from "../assets/logo.png";
import { FiSearch, FiX } from "react-icons/fi";
import { GiHamburgerMenu } from "react-icons/gi";
import { CgProfile } from "react-icons/cg";
import { MdWhatshot } from "react-icons/md";
import { authDataContext } from "../Context/AuthContext";
import { userDataContext } from "../Context/UserContext";
import { ListingDataContext } from "../Context/ListingContext";
import { CATEGORIES as LISTING_CATEGORIES } from "../utils/categories";

const CATEGORIES = [
  { key: "", label: "All", Icon: MdWhatshot },
  ...LISTING_CATEGORIES,
];

const SearchBox = ({
  value,
  onChange,
  onSubmit,
  onFocus,
  onClear,
  results,
  show,
  onSelect,
}) => (
  <div className="relative w-full">
    <form
      onSubmit={onSubmit}
      className="flex items-center w-full h-12 pl-5 pr-1.5 rounded-full border border-gray-200 bg-white shadow-sm hover:shadow-md focus-within:shadow-md transition-shadow"
    >
      <input
        type="text"
        className="flex-1 min-w-0 bg-transparent outline-none text-[15px] placeholder:text-gray-500"
        placeholder="Search by city, location or title"
        value={value}
        onChange={onChange}
        onFocus={onFocus}
      />
      {value && (
        <button
          type="button"
          onClick={onClear}
          className="p-1.5 mr-1 rounded-full text-gray-500 hover:bg-gray-100"
          aria-label="Clear search"
        >
          <FiX className="w-4 h-4" />
        </button>
      )}
      <button
        type="submit"
        className="w-9 h-9 shrink-0 rounded-full bg-brand hover:bg-brand-dark flex items-center justify-center transition-colors"
        aria-label="Search"
      >
        <FiSearch className="w-4 h-4 text-white" />
      </button>
    </form>

    {show && results.length > 0 && (
      <div className="absolute top-[calc(100%+8px)] left-0 w-full bg-white rounded-2xl shadow-xl border border-gray-100 z-50 max-h-[400px] overflow-auto py-2 animate-fadeUp">
        {results.map((listing) => (
          <button
            key={listing._id}
            type="button"
            className="w-full flex items-center gap-3 px-4 py-2.5 hover:bg-gray-50 text-left"
            onClick={() => onSelect(listing)}
          >
            <img
              src={listing.image1?.url}
              alt={listing.title}
              className="w-14 h-14 object-cover rounded-xl shrink-0"
            />
            <div className="min-w-0">
              <p className="text-[15px] font-medium text-gray-900 truncate capitalize">
                {listing.landMark}, {listing.city}
              </p>
              <p className="text-[13px] text-gray-500 truncate capitalize">
                {listing.title}
              </p>
              <p className="text-[13px] font-semibold text-gray-900">
                ₹{listing.rent}{" "}
                <span className="font-normal text-gray-500">/ night</span>
              </p>
            </div>
          </button>
        ))}
      </div>
    )}
  </div>
);

const Nav = () => {
  const [showMenu, setShowMenu] = useState(false);
  const { userData, setUserData } = useContext(userDataContext);
  const navigate = useNavigate();
  const { serverUrl } = useContext(authDataContext);
  const {
    filterByCategory,
    selectedCategory,
    searchListings,
    setSearchQuery,
    allListings,
  } = useContext(ListingDataContext);
  const [localSearch, setLocalSearch] = useState("");
  const [showSearchResults, setShowSearchResults] = useState(false);
  const [searchResults, setSearchResults] = useState([]);
  const [scrolled, setScrolled] = useState(false);
  const menuRef = useRef(null);
  const searchRef = useRef(null);

  // Bahar click karne par menu / search dropdown band
  useEffect(() => {
    const handleClick = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target))
        setShowMenu(false);
      if (searchRef.current && !searchRef.current.contains(e.target))
        setShowSearchResults(false);
    };
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 4);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const handleLogOut = async () => {
    try {
      await axios.post(
        serverUrl + "/api/auth/logout",
        {},
        { withCredentials: true },
      );
      setUserData(null);
      navigate("/login");
    } catch (error) {
      console.log(error);
    }
  };

  const handleCategory = (category) => {
    if (category === "") {
      handleReset();
    } else {
      filterByCategory(selectedCategory === category ? "" : category);
    }
  };

  const handleReset = () => {
    filterByCategory("");
    setLocalSearch("");
    setSearchQuery("");
    setShowSearchResults(false);
  };

  const handleSearch = (e) => {
    e.preventDefault();
    searchListings(localSearch);
    setShowSearchResults(false);
  };

  const handleSelectResult = (listing) => {
    setShowSearchResults(false);
    setLocalSearch("");
    navigate(`/viewcard/${listing._id}`);
  };

  const go = (path) => {
    navigate(path);
    setShowMenu(false);
  };

  // Type karte hi search (debounced)
  useEffect(() => {
    if (localSearch.trim() === "") {
      setShowSearchResults(false);
      setSearchResults([]);
      searchListings("");
      return;
    }

    const timer = setTimeout(() => {
      const searchLower = localSearch.toLowerCase();
      const results = allListings.filter(
        (list) =>
          list.city?.toLowerCase().includes(searchLower) ||
          list.landMark?.toLowerCase().includes(searchLower) ||
          list.title?.toLowerCase().includes(searchLower),
      );
      setSearchResults(results.slice(0, 5));
      setShowSearchResults(results.length > 0);
      searchListings(localSearch);
    }, 300);

    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [localSearch]);

  const searchProps = {
    value: localSearch,
    onChange: (e) => setLocalSearch(e.target.value),
    onSubmit: handleSearch,
    onFocus: () => localSearch && setShowSearchResults(true),
    onClear: () => setLocalSearch(""),
    results: searchResults,
    show: showSearchResults,
    onSelect: handleSelectResult,
  };

  const menuItem =
    "w-full text-left px-4 py-2.5 text-[15px] text-gray-800 hover:bg-gray-50 transition-colors";

  return (
    <header
      className={`sticky top-0 z-50 w-full bg-white/95 backdrop-blur ${
        scrolled ? "shadow-sm" : ""
      }`}
    >
      {/* Top bar */}
      <div className="border-b border-gray-200">
        <div className="max-w-[1440px] mx-auto h-20 px-4 sm:px-6 lg:px-10 flex items-center justify-between gap-4">
          <button onClick={handleReset} className="shrink-0" aria-label="Home">
            <img src={logo} alt="logo" className="w-[110px] sm:w-[120px]" />
          </button>

          <div ref={searchRef} className="hidden md:block w-full max-w-[480px]">
            <SearchBox {...searchProps} />
          </div>

          <div className="flex items-center gap-2 shrink-0" ref={menuRef}>
            <button
              className="hidden md:block text-[15px] font-medium px-4 py-2.5 rounded-full hover:bg-gray-100 transition-colors"
              onClick={() => navigate("/listingpage1")}
            >
              List your home
            </button>

            <div className="relative">
              <button
                className={`flex items-center gap-3 pl-3.5 pr-1.5 py-1.5 border border-gray-300 rounded-full hover:shadow-md transition-shadow ${
                  showMenu ? "shadow-md" : ""
                }`}
                onClick={() => setShowMenu((prev) => !prev)}
                aria-label="Open menu"
              >
                <GiHamburgerMenu className="w-4 h-4 text-gray-700" />
                {userData ? (
                  <span className="w-8 h-8 bg-gray-900 text-white rounded-full flex items-center justify-center text-sm font-semibold">
                    {userData?.name?.charAt(0).toUpperCase()}
                  </span>
                ) : (
                  <CgProfile className="w-8 h-8 text-gray-500" />
                )}
              </button>

              {showMenu && (
                <div className="absolute right-0 top-[calc(100%+10px)] w-60 bg-white rounded-2xl shadow-xl border border-gray-100 py-2 z-50 animate-fadeUp">
                  {userData ? (
                    <>
                      <div className="px-4 py-2.5">
                        <p className="text-sm font-semibold text-gray-900 truncate">
                          {userData.name}
                        </p>
                        <p className="text-xs text-gray-500 truncate">
                          {userData.email}
                        </p>
                      </div>
                      <div className="h-px bg-gray-100 my-1" />
                      <button
                        className={menuItem}
                        onClick={() => go("/mybookings")}
                      >
                        My Bookings
                      </button>
                      <button
                        className={menuItem}
                        onClick={() => go("/wishlist")}
                      >
                        Wishlist
                      </button>
                      <div className="h-px bg-gray-100 my-1" />
                      <button
                        className={menuItem}
                        onClick={() => go("/listingpage1")}
                      >
                        List your home
                      </button>
                      <button
                        className={menuItem}
                        onClick={() => go("/mylisting")}
                      >
                        My Listings
                      </button>
                      <button
                        className={menuItem}
                        onClick={() => go("/host-dashboard")}
                      >
                        Host Dashboard
                      </button>
                      <div className="h-px bg-gray-100 my-1" />
                      <button
                        className={menuItem}
                        onClick={() => {
                          setShowMenu(false);
                          handleLogOut();
                        }}
                      >
                        Log out
                      </button>
                    </>
                  ) : (
                    <>
                      <button
                        className={`${menuItem} font-semibold`}
                        onClick={() => go("/login")}
                      >
                        Log in
                      </button>
                      <button
                        className={menuItem}
                        onClick={() => go("/signup")}
                      >
                        Sign up
                      </button>
                      <div className="h-px bg-gray-100 my-1" />
                      <button
                        className={menuItem}
                        onClick={() => go("/listingpage1")}
                      >
                        List your home
                      </button>
                    </>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Mobile search */}
        <div className="md:hidden px-4 pb-3">
          <SearchBox {...searchProps} />
        </div>
      </div>

      {/* Categories */}
      <div className="border-b border-gray-200">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10">
          <div className="flex items-center gap-8 overflow-x-auto hide-scrollbar md:justify-center">
            {CATEGORIES.map((cat) => {
              const { key, label, Icon } = cat;
              const active = selectedCategory === key;
              return (
                <button
                  key={label}
                  onClick={() => handleCategory(key)}
                  className={`group flex flex-col items-center gap-1.5 pt-3 pb-2.5 border-b-2 shrink-0 transition-colors ${
                    active
                      ? "border-gray-900 text-gray-900"
                      : "border-transparent text-gray-500 hover:text-gray-900 hover:border-gray-300"
                  }`}
                >
                  <Icon
                    className={`w-6 h-6 ${active ? "" : "opacity-70 group-hover:opacity-100"}`}
                  />
                  <span className="text-xs font-medium whitespace-nowrap">
                    {label}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </header>
  );
};

export default Nav;
