import React from "react";
import { FaFacebookF, FaXTwitter, FaInstagram, FaLinkedinIn } from "react-icons/fa6";
import { useNavigate } from "react-router-dom";

const SECTIONS = [
  {
    title: "Support",
    links: ["Help Center", "Safety information", "Cancellation options", "Report a concern"],
  },
  {
    title: "Hosting",
    links: [
      { label: "List your home", path: "/listingpage1" },
      { label: "Host dashboard", path: "/host-dashboard" },
      "Responsible hosting",
      "Hosting resources",
    ],
  },
  {
    title: "Explore",
    links: [
      { label: "All stays", path: "/" },
      { label: "Wishlist", path: "/wishlist" },
      { label: "My bookings", path: "/mybookings" },
      "Gift cards",
    ],
  },
];

function Footer() {
  const navigate = useNavigate();
  const currentYear = new Date().getFullYear();

  return (
    <footer className="w-full bg-gray-50 border-t border-gray-200 text-gray-700">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-12">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-8 pb-10 border-b border-gray-200">
          {SECTIONS.map((section) => (
            <div key={section.title}>
              <h3 className="text-[15px] font-semibold text-gray-900 mb-4">{section.title}</h3>
              <ul className="flex flex-col gap-3">
                {section.links.map((link) => {
                  const item = typeof link === "string" ? { label: link } : link;
                  return (
                    <li key={item.label}>
                      <button
                        className="text-[14px] text-gray-600 hover:text-gray-900 hover:underline"
                        onClick={() => item.path && navigate(item.path)}
                      >
                        {item.label}
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </div>

        <div className="pt-6 flex flex-col-reverse md:flex-row justify-between items-center gap-4 text-[14px]">
          <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-gray-600">
            <span>© {currentYear} Airbnb Clone</span>
            <span aria-hidden>·</span>
            <button className="hover:underline">Privacy</button>
            <span aria-hidden>·</span>
            <button className="hover:underline">Terms</button>
            <span aria-hidden>·</span>
            <button className="hover:underline">Sitemap</button>
          </div>

          <div className="flex items-center gap-4 text-gray-700">
            <span className="font-medium">₹ INR</span>
            {[FaFacebookF, FaXTwitter, FaInstagram, FaLinkedinIn].map((Icon, i) => (
              <button key={i} className="hover:text-gray-900" aria-label="Social link">
                <Icon className="w-4 h-4" />
              </button>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
