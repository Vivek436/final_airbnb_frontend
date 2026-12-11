import React, { useContext, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { authDataContext } from "../Context/AuthContext";
import { userDataContext } from "../Context/UserContext";
import { showSuccess, showError } from "../utils/showToast";
import AuthLayout, { Field, PasswordInput, inputClass } from "../Component/AuthLayout";

const SignUp = () => {
  const navigate = useNavigate();
  const { serverUrl } = useContext(authDataContext);
  const { setUserData } = useContext(userDataContext);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSignUp = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const result = await axios.post(
        `${serverUrl}/api/auth/signup`,
        { name, email, password },
        { withCredentials: true },
      );
      setUserData(result.data);
      showSuccess("Account created successfully");
      navigate("/");
    } catch (error) {
      showError(error.response?.data?.message || "Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout title="Create your account" subtitle="Join to book stays and host your own place.">
      <form onSubmit={handleSignUp} className="flex flex-col gap-5">
        <Field label="Full name" id="name">
          <input
            id="name"
            type="text"
            autoComplete="name"
            required
            className={inputClass}
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
        </Field>

        <Field label="Email" id="email">
          <input
            id="email"
            type="email"
            autoComplete="email"
            required
            className={inputClass}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </Field>

        <Field label="Password" id="password">
          <PasswordInput
            id="password"
            autoComplete="new-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
          <span className="text-xs text-gray-500">At least 6 characters</span>
        </Field>

        <button
          type="submit"
          className="h-12 mt-2 rounded-xl bg-brand hover:bg-brand-dark text-white font-semibold transition-colors disabled:opacity-60"
          disabled={loading}
        >
          {loading ? "Creating account..." : "Sign up"}
        </button>

        <p className="text-center text-[15px] text-gray-600">
          Already have an account?{" "}
          <button
            type="button"
            className="font-semibold text-gray-900 underline underline-offset-2"
            onClick={() => navigate("/login")}
          >
            Log in
          </button>
        </p>
      </form>
    </AuthLayout>
  );
};

export default SignUp;
