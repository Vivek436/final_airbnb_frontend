import React from "react";

function SkeletonCard() {
  return (
    <div className="w-full animate-pulse">
      <div className="w-full aspect-[20/19] rounded-2xl bg-gray-200" />
      <div className="pt-3 flex flex-col gap-2">
        <div className="w-3/4 h-4 bg-gray-200 rounded" />
        <div className="w-1/2 h-3.5 bg-gray-200 rounded" />
        <div className="w-1/3 h-4 bg-gray-200 rounded" />
      </div>
    </div>
  );
}

export default SkeletonCard;
