import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAppContext } from "../context/AppContext";

const Admin = () => {
  const { api, userRole } = useAppContext();
  const navigate = useNavigate();
  const [users, setUsers] = useState([]);
  const [stats, setStats] = useState({});
  const [loading, setLoading] = useState(true);
  const [filterRole, setFilterRole] = useState("");

  useEffect(() => {
    if (userRole && userRole !== "ADMIN") {
      navigate("/");
      return;
    }
    if (userRole === "ADMIN") {
      fetchData();
    }
  }, [userRole]);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [usersRes, statsRes] = await Promise.all([
        api.getAdminUsers({ page: 0, size: 50, role: filterRole }),
        api.getAdminStats(),
      ]);
      setUsers(usersRes.content || []);
      setStats(statsRes);
    } catch (error) {
      console.error("Failed to fetch admin data:", error);
      alert("Failed to load admin data: " + error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleRoleChange = async (userId, newRole) => {
    if (!confirm(`Change this user's role to ${newRole}?`)) return;
    
    try {
      await api.updateUserRole(userId, newRole);
      fetchData(); // Refresh
    } catch (error) {
      alert("Failed to update role: " + error.message);
    }
  };

  if (userRole === null) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-secondary"></div>
      </div>
    );
  }

  if (userRole !== "ADMIN") {
    return null;
  }

  return (
    <div className="bg-gradient-to-r from-[#fffbee] to-white min-h-screen py-16 pt-28">
      <div className="max-padd-container">
        <h2 className="h2 mb-6">Admin Dashboard</h2>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <div className="bg-white p-4 rounded-xl shadow">
            <h3 className="text-2xl font-bold">{stats.totalUsers || 0}</h3>
            <p className="text-gray-500">Total Users</p>
          </div>
          <div className="bg-white p-4 rounded-xl shadow">
            <h3 className="text-2xl font-bold text-blue-600">{stats.regularUsers || 0}</h3>
            <p className="text-gray-500">Regular Users</p>
          </div>
          <div className="bg-white p-4 rounded-xl shadow">
            <h3 className="text-2xl font-bold text-green-600">{stats.totalAgents || 0}</h3>
            <p className="text-gray-500">Agents</p>
          </div>
          <div className="bg-white p-4 rounded-xl shadow">
            <h3 className="text-2xl font-bold text-purple-600">{stats.totalAdmins || 0}</h3>
            <p className="text-gray-500">Admins</p>
          </div>
        </div>

        {/* Filter */}
        <div className="mb-4 flex gap-4 items-center">
          <label className="font-semibold">Filter by Role:</label>
          <select
            value={filterRole}
            onChange={(e) => {
              setFilterRole(e.target.value);
            }}
            className="border rounded px-3 py-2"
          >
            <option value="">All Roles</option>
            <option value="USER">USER</option>
            <option value="AGENT">AGENT</option>
            <option value="ADMIN">ADMIN</option>
          </select>
          <button
            onClick={fetchData}
            className="bg-secondary text-white px-4 py-2 rounded hover:bg-secondary/80"
          >
            Apply
          </button>
        </div>

        {/* Users Table */}
        {loading ? (
          <div className="flex justify-center py-8">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-secondary"></div>
          </div>
        ) : (
          <div className="bg-white rounded-xl shadow overflow-hidden">
            <table className="w-full">
              <thead className="bg-secondary text-white">
                <tr>
                  <th className="px-4 py-3 text-left">ID</th>
                  <th className="px-4 py-3 text-left">Name</th>
                  <th className="px-4 py-3 text-left">Email</th>
                  <th className="px-4 py-3 text-left">Current Role</th>
                  <th className="px-4 py-3 text-left">Change Role</th>
                </tr>
              </thead>
              <tbody>
                {users.map((user) => (
                  <tr key={user.id} className="border-b hover:bg-gray-50">
                    <td className="px-4 py-3">{user.id}</td>
                    <td className="px-4 py-3">{user.name || "-"}</td>
                    <td className="px-4 py-3 text-sm">{user.email}</td>
                    <td className="px-4 py-3">
                      <span
                        className={`px-2 py-1 rounded-full text-xs font-semibold ${
                          user.role === "ADMIN"
                            ? "bg-purple-100 text-purple-700"
                            : user.role === "AGENT"
                            ? "bg-green-100 text-green-700"
                            : "bg-gray-100 text-gray-700"
                        }`}
                      >
                        {user.role}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <select
                        value={user.role}
                        onChange={(e) => handleRoleChange(user.id, e.target.value)}
                        className="border rounded px-2 py-1 text-sm"
                      >
                        <option value="USER">USER</option>
                        <option value="AGENT">AGENT</option>
                        <option value="ADMIN">ADMIN</option>
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {users.length === 0 && (
              <div className="text-center py-8 text-gray-500">No users found</div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default Admin;
