
import React, { useState } from "react";
import { Cpu } from "lucide-react";

export default function Login({ onLogin }) {
  const [isSignup, setIsSignup] = useState(false);

  const [form, setForm] = useState({
    full_name: "",
    email: "",
    username: "",
    password: "",
  });

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  // Handle input changes
  const handleChange = (e) => {
    const { name, value } = e.target;

    setError("");

    // Auto-generate username from email
    if (name === "email") {
      setForm((prev) => ({
        ...prev,
        email: value,
        username: value.split("@")[0],
      }));
    } else {
      setForm((prev) => ({
        ...prev,
        [name]: value,
      }));
    }
  };

  // Login API
  const handleLogin = async () => {
    if (!form.email || !form.password) {
      setError("All fields are required");
      return;
    }

    try {
      setLoading(true);

      const response = await fetch(
        "http://localhost:5000/api/auth/login",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            login: form.email, // username OR email
            password: form.password,
          }),
        }
      );

      const data = await response.json();

      if (data.success) {
        localStorage.setItem(
          "token",
          data.token
        );

        localStorage.setItem(
          "user",
          JSON.stringify(data.user)
        );

        onLogin(data.user);

      } else {
        setError(data.message);
      }

    } catch (err) {
      console.log(err);
      setError("Server error");
    } finally {
      setLoading(false);
    }
  };

  // Signup API
  const handleSignup = async () => {
    try {
      setLoading(true);

      const response = await fetch(
        "http://localhost:5000/api/auth/signup",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            full_name: form.full_name,
            email: form.email,
            username: form.username,
            password: form.password,
          }),
        }
      );

      const data = await response.json();

      console.log("Signup Response:", data);

      if (response.ok && data.success) {
        alert("Account created successfully");

        setForm({
          full_name: "",
          email: "",
          username: "",
          password: "",
        });

        setError(""); // clear previous error
        setIsSignup(false);

      } else {
        setError(data.message || "Signup failed");
      }

    } catch (err) {
      console.log("Signup Error:", err);
      setError("Server error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-[#0f1220] flex items-center justify-center">

      <div className="w-full max-w-md bg-[#1a1d2e] p-8 rounded-2xl shadow-2xl border border-white/[0.05]">

        {/* Logo */}
        <div className="flex items-center justify-center gap-2 mb-6">
          <Cpu className="h-7 w-7 text-violet-500" />

          <span className="text-2xl font-bold tracking-widest bg-gradient-to-r from-violet-300 to-violet-500 text-transparent bg-clip-text">
            FinTrack
          </span>
        </div>

        <h2 className="text-center text-lg text-slate-300 mb-6">
          {isSignup
            ? "Create your account"
            : "Login to your account"}
        </h2>

        <form
          onSubmit={(e) => {
            e.preventDefault();

            if (isSignup) {
              handleSignup();
            } else {
              handleLogin();
            }
          }}
        >
          <div className="flex flex-col gap-4">

            {/* Name only for signup */}
            {isSignup && (
              <input
                type="text"
                name="full_name"
                placeholder="Full Name"
                value={form.full_name}
                onChange={handleChange}
                className="px-4 py-2 rounded-lg bg-[#0f1220] text-slate-200 border border-white/[0.08] focus:outline-none focus:border-violet-500"
              />
            )}

            {/* Email */}
            <input
              type="text"
              name="email"
              placeholder={
                isSignup ? "Email" : "Email / Username"
              }
              value={form.email}
              onChange={handleChange}
              className="px-4 py-2 rounded-lg bg-[#0f1220] text-slate-200 border border-white/[0.08] focus:outline-none focus:border-violet-500"
            />

            {/* Auto username for signup */}
            {isSignup && (
              <input
                type="text"
                value={form.username}
                readOnly
                placeholder="Username"
                className="px-4 py-2 rounded-lg bg-gray-700 text-gray-300 cursor-not-allowed"
              />
            )}

            {/* Password */}
            <input
              type="password"
              name="password"
              placeholder="Password"
              value={form.password}
              onChange={handleChange}
              className="px-4 py-2 rounded-lg bg-[#0f1220] text-slate-200 border border-white/[0.08] focus:outline-none focus:border-violet-500"
            />

          </div>

          {/* Error */}
          {error && (
            <p className="text-red-400 text-sm mt-3 text-center">
              {error}
            </p>
          )}

          {/* Submit button */}
          <button
            type="submit"
            disabled={loading}
            className={`mt-6 w-full py-2.5 rounded-lg font-semibold transition-all
            ${loading
                ? "bg-yellow-500 text-black cursor-not-allowed animate-pulse"
                : "bg-gradient-to-r from-violet-500 to-purple-600 text-white hover:from-violet-600 hover:to-purple-700"
              }`}
          >
            {loading
              ? "Please wait..."
              : isSignup
                ? "Sign Up"
                : "Login"}
          </button>

          {/* OR section */}
          <div className="mt-6">

            <div className="flex items-center gap-3">
              <hr className="flex-1 border-gray-700" />

              <span className="text-gray-400 text-sm">
                OR
              </span>

              <hr className="flex-1 border-gray-700" />
            </div>

            <p className="mt-4 text-center text-gray-400 text-sm">
              {isSignup
                ? "Already have an account?"
                : "Don't have an account?"}

              <button
                type="button"
                onClick={() => {
                  setError("");

                  setForm({
                    full_name: "",
                    email: "",
                    username: "",
                    password: "",
                  });

                  setIsSignup(!isSignup);
                }}
                className="ml-2 text-violet-400 hover:text-violet-300 hover:underline"
              >
                {isSignup
                  ? "Login"
                  : "Sign Up"}
              </button>
            </p>

          </div>
        </form>

      </div>
    </div>
  );
}