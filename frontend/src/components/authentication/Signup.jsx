import React, { useState } from "react";
import bg from "/images/login.signup-bg.png?url";
import api from "../../../api";
import { Link, useNavigate } from "react-router-dom";

const Signup = () => {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    username: "",
    email: "",
    password: "",
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const res = await api.post("/signup", formData);

      setSuccess("Account Created Successfully, redirecting to Login page...");
      console.log(res)
      setTimeout(() => {
        navigate("/login");
      }, 1500);
    } catch (error) {
      if (error.response) {
        setError(error.response.data.message);
      } else {
        setError("Signup failed. Try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex justify-center items-center w-full h-screen bg-gray-950 px-4">
      <div className="flex flex-row bg-[#0A0F1F] text-white w-full max-w-212.5 h-137.5 border border-gray-800 rounded-2xl overflow-hidden shadow-2xl">
        {/* Left Side Form */}
        <div className="flex flex-col justify-center w-full md:w-1/2 p-8 md:p-12 bg-[#111827]">
          <h1 className="text-3xl font-bold mb-6 text-center">Signup</h1>

          {error && <p className="text-red-500 text-center mb-3">{error}</p>}

          {success && (
            <p className="text-green-500 text-center mb-3">{success}</p>
          )}

          <form className="flex flex-col gap-4" onSubmit={handleSubmit}>
            <input
              type="text"
              placeholder="Username"
              name="username"
              className="w-full p-3 rounded-lg bg-gray-800 border border-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
              value={formData.username}
              onChange={handleChange}
              required
            />

            <input
              type="email"
              placeholder="Email Address"
              name="email"
              className="w-full p-3 rounded-lg bg-gray-800 border border-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
              value={formData.email}
              onChange={handleChange}
              required
            />

            <input
              type="password"
              placeholder="Password"
              name="password"
              className="w-full p-3 rounded-lg bg-gray-800 border border-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
              value={formData.password}
              onChange={handleChange}
              required
            />

            <button
              className="mt-4 w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 rounded-lg shadow-lg transition disabled:opacity-50"
              type="submit"
              disabled={loading}
            >
              {loading ? "Creating Account..." : "Create Account"}
            </button>

          
          </form>

          <Link to="/login" className="mt-6 text-sm text-gray-400 text-center">
            Already have an account?{" "}
            <span className="text-blue-400 hover:underline">Log in</span>
          </Link>
        </div>

        {/* Right Side Image */}
        <div className="hidden md:block w-1/2">
          <img
            src={bg}
            alt="Signup Illustration"
            className="w-full h-full object-cover"
          />
        </div>
      </div>
    </div>
  );
};

export default Signup;
