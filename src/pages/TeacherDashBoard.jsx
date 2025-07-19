import axios from "axios";
import React, { useEffect, useState } from "react";
import { useSelector } from "react-redux";

const TeacherDashboard = () => {
  const [contents, setContents] = useState([]);
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    deadline: "",
    subject: "",
  });

  const [id, setId] = useState(null);

  const { user } = useSelector((store) => store.user);
  const userId = user?._id;

  useEffect(() => {
    const fetchContents = async () => {
      try {
        const res = await axios.get("https://studentdb-v0f4.onrender.com/api/get");
        setContents(res.data.data || []);
      } catch (err) {
        console.error("Error fetching contents:", err);
      }
    };
    fetchContents();
  }, []);

  const handleChange = (e) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  const handleAddOrUpdate = async () => {
    const { title, description, deadline, subject } = formData;
    if (!title || !description || !deadline || !subject ) {
      alert("Please fill all fields.");
      return;
    }

    try {
      if(id){ 
        const res = await axios.put(`https://studentdb-v0f4.onrender.com/api/${id}`, {
          title,
          description,
          deadline,
          subject,
          userId,
        });
        //console.log("Data Change", res.data);
        const updated = contents.map((item) =>
          item._id === id ? res.data.data : item
      );
      setContents(updated);
      setId(null);
    }else {
      const res = await axios.post("https://studentdb-v0f4.onrender.com/api/add", {
        userId,
        ...formData,
      });
      
      // console.log(res.data.data);
        setContents([...contents, res.data.data]);
      }

      setFormData({ title: "", description: "", deadline: "", subject: "" });
      
    } catch (error) {
      console.error("Add/Update Error:", error);
    }
  };

  const handleEdit = (item) => {
    setFormData({
      title: item.title,
      description: item.description,
      deadline: item.deadline?.split("T")[0], 
      subject: item.subject,
    });
    // //console.log(item._id);
    setId(item._id);
  };

const handleDelete = async (id) => {
  try {
    await axios.delete(`https://studentdb-v0f4.onrender.com/api/delete/${id}`, {
      data: { userId }, 
    });

    setContents((prev) => prev.filter((content) => content._id !== id));
  } catch (error) {
    console.error("Delete Error:", error);
  }
};


  return (
    <div className="min-h-screen bg-gray-100 p-8">
      <h1 className="text-4xl font-bold text-blue-700 mb-8">Teacher Dashboard</h1>

      <div className="bg-white rounded-lg shadow-lg p-6 mb-8">
        <h2 className="text-2xl font-semibold mb-6">
          {id ? "Edit Assignment" : "Add New Assignment"}
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Title</label>
            <input
              type="text"
              name="title"
              value={formData.title}
              onChange={handleChange}
              className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:outline-none"
              placeholder="Enter title"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Subject</label>
            <input
              type="text"
              name="subject"
              value={formData.subject}
              onChange={handleChange}
              className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:outline-none"
              placeholder="Enter subject"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Deadline</label>
            <input
              type="date"
              name="deadline"
              value={formData.deadline}
              onChange={handleChange}
              className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:outline-none"
            />
          </div>

          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
            <textarea
              name="description"
              value={formData.description}
              onChange={handleChange}
              rows="4"
              className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:outline-none"
              placeholder="Write assignment description..."
            />
          </div>
        </div>

        <button
          onClick={handleAddOrUpdate}
          className="mt-6 px-6 py-2 bg-blue-600 text-white font-semibold rounded hover:bg-blue-700 transition"
        >
          {id ? "Update Assignment" : "Add Assignment"}
        </button>
      </div>

      <div className="bg-white rounded-lg shadow-lg p-6">
        <h2 className="text-2xl font-semibold mb-4">All Assignments</h2>
        {contents.length === 0 ? (
          <p className="text-gray-500">No assignments found.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full table-auto border">
              <thead className="bg-gray-200">
                <tr>
                  <th className="p-3 border text-left">Title</th>
                  <th className="p-3 border text-left">Subject</th>
                  <th className="p-3 border text-left">Deadline</th>
                  <th className="p-3 border text-left">Actions</th>
                </tr>
              </thead>
              <tbody>
                {contents.map((content) => (
                  <tr key={content._id} className="hover:bg-gray-50">
                    <td className="p-3 border">{content.title}</td>
                    <td className="p-3 border">{content.subject}</td>
                    <td className="p-3 border">
                      {new Date(content.deadline).toLocaleDateString()}
                    </td>
                    <td className="p-3 border space-x-2">
                      <button
                        onClick={() => handleEdit(content)}
                        className="px-3 py-1 bg-yellow-500 text-white rounded hover:bg-yellow-600"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => handleDelete(content._id)}
                        className="px-3 py-1 bg-red-600 text-white rounded hover:bg-red-700"
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default TeacherDashboard;
