import React from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";

import Home from "./pages/Home.jsx";
import Siginup from "./pages/SiginUp.jsx";
import Login from "./pages/Login.jsx";
import TeacherDashboard from "./pages/TeacherDashBoard.jsx";
import PrivateRoute from "./compents/PrivateRoute.jsx";
import StudentPage from './pages/StudentPage.jsx'
const App = () => {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/signup" element={<Siginup />} />
        <Route path="/login" element={<Login />} />

        <Route
          path="/student"
          element={
            <PrivateRoute allowedRoles={["student"]}>
              <StudentPage />
            </PrivateRoute>
          }
        />
        <Route
          path="/teacher"
          element={
            <PrivateRoute allowedRoles={["teacher"]}>
              <TeacherDashboard />
            </PrivateRoute>
          }
        />
      </Routes>
    </Router>
  );
};

export default App;
