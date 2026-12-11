import React from "react";
import { useNavigate } from "react-router-dom";
import logo from "../assets/logo.png";

// "List your home" ke 3 steps ka common layout: header + progress bar + Back/Next footer
const HostStepLayout = ({ step, totalSteps = 3, onBack, onNext, nextLabel = "Next", nextDisabled, children }) => {
  const navigate = useNavigate();
  const progress = (step / totalSteps) * 100;

  return (
    <div className="min-h-screen bg-white flex flex-col">
      <header className="h-16 px-4 sm:px-6 lg:px-10 flex items-center justify-between border-b border-gray-100">
        <button onClick={() => navigate("/")} aria-label="Home">
          <img src={logo} alt="logo" className="w-[100px]" />
        </button>
        <button
          onClick={() => navigate("/")}
          className="text-sm font-medium px-4 py-2 rounded-full border border-gray-300 hover:border-gray-900 transition-colors"
        >
          Exit
        </button>
      </header>

      <main className="flex-1 w-full max-w-[720px] mx-auto px-4 sm:px-6 py-10 animate-fadeUp">
        <p className="text-sm font-medium text-gray-500 mb-2">
          Step {step} of {totalSteps}
        </p>
        {children}
      </main>

      <footer className="sticky bottom-0 bg-white">
        <div className="h-1.5 bg-gray-200">
          <div className="h-full bg-gray-900 transition-all duration-500" style={{ width: `${progress}%` }} />
        </div>
        <div className="h-20 px-4 sm:px-6 lg:px-10 flex items-center justify-between">
          <button
            type="button"
            onClick={onBack}
            className="text-[15px] font-semibold underline underline-offset-2 px-2 py-2 rounded-lg hover:bg-gray-100"
          >
            Back
          </button>
          <button
            type="button"
            onClick={onNext}
            disabled={nextDisabled}
            className="h-12 px-8 rounded-xl bg-gray-900 hover:bg-black text-white font-semibold transition-colors disabled:bg-gray-300 disabled:cursor-not-allowed"
          >
            {nextLabel}
          </button>
        </div>
      </footer>
    </div>
  );
};

export default HostStepLayout;
