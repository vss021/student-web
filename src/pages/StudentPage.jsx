import React, { useEffect, useState } from "react";
import axios from "axios";

const StudentPage = () => {
  const [assignments, setAssignments] = useState([]);
  const [selectedAssignment, setSelectedAssignment] = useState(null);
  const [showModal, setShowModal] = useState(false);

  useEffect(() => {
    const fetchAssignments = async () => {
      try {
        const response = await axios.get("https://studentdb-v0f4.onrender.com/api/all/assiment");
        setAssignments(response.data?.data || []);
      } catch (error) {
        //console.error("Failed to fetch assignments:", error);
      }
    };

    fetchAssignments();
  }, []);

  const handleRowClick = (assignment) => {
    setSelectedAssignment(assignment);
    setShowModal(true);
  };

  const closeModal = () => {
    setSelectedAssignment(null);
    setShowModal(false);
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return "N/A";
    const date = new Date(dateStr);
    return date.toLocaleDateString("en-GB", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  return (
    <div className="min-h-screen bg-gray-100 p-6">
      <h1 className="text-3xl font-bold text-center text-blue-700 mb-6">Student Dashboard</h1>

      <div className="bg-white rounded-lg shadow-lg p-6">
        <h2 className="text-xl font-semibold mb-4">Your Assignments</h2>
        <table className="w-full text-left border-collapse">
          <thead>
            <tr>
              <th className="border-b p-2">Title</th>
              <th className="border-b p-2">Subject</th>
              <th className="border-b p-2">Created By</th>
              <th className="border-b p-2">Due Date</th>
            </tr>
          </thead>
          <tbody>
            {assignments.map((assignment) => (
              <tr
                key={assignment._id}
                className="cursor-pointer hover:bg-gray-100 transition-all"
                onClick={() => handleRowClick(assignment)}
              >
                <td className="border-b p-2">{assignment.title}</td>
                <td className="border-b p-2">{assignment.subject || "N/A"}</td>
                <td className="border-b p-2">{assignment.createdBy?.name || "N/A"}</td>
                <td className="border-b p-2">{formatDate(assignment.deadline)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Modal */}
      {showModal && selectedAssignment && (
        <div className="fixed inset-0 flex items-center justify-center z-50 bg-black bg-opacity-30">
          <div className="bg-white rounded-xl shadow-xl p-6 w-[90%] max-w-md relative">
            <button
              onClick={closeModal}
              className="absolute top-2 right-4 text-gray-500 hover:text-red-500 text-2xl font-bold"
            >
              ×
            </button>
            <h3 className="text-xl font-bold mb-4 text-blue-700">Assignment Details</h3>
            <div className="space-y-2 text-sm">
              <p><strong>Title:</strong> {selectedAssignment.title}</p>
              <p><strong>Description:</strong> {selectedAssignment.description}</p>
              <p><strong>Subject:</strong> {selectedAssignment.subject}</p>
              <p><strong>Deadline:</strong> {formatDate(selectedAssignment.deadline)}</p>
              <p><strong>Created By:</strong> {selectedAssignment.createdBy?.name || "N/A"}</p>
              <p><strong>Created At:</strong> {formatDate(selectedAssignment.createdAt)}</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default StudentPage;
