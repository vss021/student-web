import React from "react";
import { Link } from "react-router-dom";

const Home = () => {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-white px-4">
      {/* Title */}
      <h1 className="text-5xl font-bold text-blue-700 mb-6 text-center">
        📘 Assignment Management Portal
      </h1>

      {/* Subtitle */}
      <p className="text-gray-600 text-lg text-center max-w-xl mb-8">
        Seamless collaboration between Students and Teachers. Submit
        assignments, review tasks, and track progress—all in one place.
      </p>

      {/* Action Buttons */}
      <div className="flex gap-6 flex-wrap justify-center">
        <Link to="login">
          <button className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg shadow-md transition">
            Login
          </button>
        </Link>
        <Link to="/signup">
          <button className="bg-green-600 hover:bg-green-700 text-white px-6 py-3 rounded-lg shadow-md transition">
            Create Account
          </button>
        </Link>
      </div>

      {/* Footer */}
      <footer className="absolute bottom-4 text-sm text-gray-500">
        © {new Date().getFullYear()} EduAssign. All Rights Reserved.
      </footer>
    </div>
  );
};

export default Home;
