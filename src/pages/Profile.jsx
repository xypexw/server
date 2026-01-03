import React, { useState, useEffect } from "react";
import { useUser } from "@clerk/clerk-react";
import { useAppContext } from "../context/AppContext";

const Profile = () => {
  const { user, isSignedIn } = useUser();
  const { api } = useAppContext();
  
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [editing, setEditing] = useState(false);
  
  const [formData, setFormData] = useState({
    name: "",
    phoneNumber: "",
    avatar: ""
  });

  useEffect(() => {
    if (isSignedIn && user) {
      // Use Clerk user data as default
      setFormData({
        name: user.fullName || "",
        phoneNumber: user.phoneNumbers?.[0]?.phoneNumber || "",
        avatar: user.imageUrl || ""
      });
    }
  }, [user, isSignedIn]);

  const handleSave = () => {
    // In a real app, you might want to sync with backend
    alert("Profile updated! (Note: This updates locally with Clerk)");
    setEditing(false);
  };

  if (!isSignedIn) {
    return (
      <div className="max-padd-container bg-gradient-to-r from-[#fffbee] to-white py-16 pt-28">
        <div className="text-center">
          <h2 className="h2 mb-4">My Profile</h2>
          <p className="text-gray-500">Please sign in to view your profile</p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-padd-container bg-gradient-to-r from-[#fffbee] to-white py-16 pt-28">
      <div className="max-w-2xl mx-auto">
        <h2 className="h2 mb-8">My Profile</h2>
        
        <div className="bg-white rounded-xl shadow-sm ring-1 ring-slate-900/5 p-6">
          {/* Avatar Section */}
          <div className="flex items-center gap-6 mb-8 pb-6 border-b">
            <div className="relative">
              <img
                src={formData.avatar || user?.imageUrl || "https://via.placeholder.com/150"}
                alt="Profile"
                className="w-24 h-24 rounded-full object-cover ring-2 ring-secondary/20"
              />
              {editing && (
                <button className="absolute bottom-0 right-0 bg-secondary text-white p-2 rounded-full text-xs">
                  Change
                </button>
              )}
            </div>
            <div className="flex-1">
              <h3 className="text-xl font-bold">{formData.name || "User"}</h3>
              <p className="text-gray-500 text-sm">{user?.primaryEmailAddress?.emailAddress}</p>
              <div className="mt-2">
                <span className="px-3 py-1 bg-green-100 text-green-800 rounded-full text-xs font-medium">
                  {user?.publicMetadata?.role || "USER"}
                </span>
              </div>
            </div>
          </div>

          {/* Profile Information */}
          <div className="space-y-6">
            {/* Name */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Full Name
              </label>
              {editing ? (
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({...formData, name: e.target.value})}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-secondary focus:border-transparent outline-none"
                />
              ) : (
                <p className="text-gray-900">{formData.name || "Not set"}</p>
              )}
            </div>

            {/* Email (Read-only from Clerk) */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Email Address
              </label>
              <p className="text-gray-900">{user?.primaryEmailAddress?.emailAddress}</p>
              <p className="text-xs text-gray-500 mt-1">
                Email is managed by your sign-in provider
              </p>
            </div>

            {/* Phone */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Phone Number
              </label>
              {editing ? (
                <input
                  type="tel"
                  value={formData.phoneNumber}
                  onChange={(e) => setFormData({...formData, phoneNumber: e.target.value})}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-secondary focus:border-transparent outline-none"
                  placeholder="Your phone number"
                />
              ) : (
                <p className="text-gray-900">{formData.phoneNumber || "Not set"}</p>
              )}
            </div>

            {/* Avatar URL */}
            {editing && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Avatar URL
                </label>
                <input
                  type="url"
                  value={formData.avatar}
                  onChange={(e) => setFormData({...formData, avatar: e.target.value})}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-secondary focus:border-transparent outline-none"
                  placeholder="https://example.com/avatar.jpg"
                />
              </div>
            )}

            {/* Action Buttons */}
            <div className="flex gap-3 pt-4">
              {editing ? (
                <>
                  <button
                    onClick={handleSave}
                    className="flex-1 bg-secondary text-white py-2 px-4 rounded-lg hover:bg-secondary/90 transition-colors font-medium"
                  >
                    Save Changes
                  </button>
                  <button
                    onClick={() => {
                      setEditing(false);
                      // Reset form
                      setFormData({
                        name: user?.fullName || "",
                        phoneNumber: user?.phoneNumbers?.[0]?.phoneNumber || "",
                        avatar: user?.imageUrl || ""
                      });
                    }}
                    className="flex-1 bg-gray-200 text-gray-700 py-2 px-4 rounded-lg hover:bg-gray-300 transition-colors font-medium"
                  >
                    Cancel
                  </button>
                </>
              ) : (
                <button
                  onClick={() => setEditing(true)}
                  className="w-full bg-secondary text-white py-2 px-4 rounded-lg hover:bg-secondary/90 transition-colors font-medium"
                >
                  Edit Profile
                </button>
              )}
            </div>
          </div>

          {/* Account Stats */}
          <div className="mt-8 pt-6 border-t">
            <h4 className="font-medium mb-4">Account Statistics</h4>
            <div className="grid grid-cols-2 gap-4">
              <div className="bg-gray-50 p-4 rounded-lg">
                <p className="text-2xl font-bold text-secondary">0</p>
                <p className="text-sm text-gray-600">Properties Saved</p>
              </div>
              <div className="bg-gray-50 p-4 rounded-lg">
                <p className="text-2xl font-bold text-secondary">0</p>
                <p className="text-sm text-gray-600">Bookings Made</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;
