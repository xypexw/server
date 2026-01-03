import React, { createContext, useContext, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useUser } from "@clerk/clerk-react";
import { useApi } from "../services/api";

const AppContext = createContext();

export const AppContextProvider = ({ children }) => {
  const currency = import.meta.env.VITE_CURRENCY || "VNĐ";
  const navigate = useNavigate();
  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const { user, isSignedIn } = useUser();
  const [showAgencyReg, setShowAgencyReg] = useState(false);
  const [userRole, setUserRole] = useState(null); // USER, AGENT, ADMIN
  const [userProfile, setUserProfile] = useState(null);
  const api = useApi();

  // Check if user is owner/agent
  const isOwner = userRole === "AGENT" || userRole === "ADMIN";

  const getProperties = async (params = {}) => {
    setLoading(true);
    setError(null);
    try {
      const response = await api.getProperties(params);
      setProperties(response.content || []);
      return response;
    } catch (err) {
      console.error("Failed to fetch properties:", err);
      setError(err.message);
      setProperties([]);
    } finally {
      setLoading(false);
    }
  };

  // Fetch user profile and role when signed in
  const fetchUserProfile = async () => {
    if (isSignedIn) {
      try {
        const profile = await api.getProfile();
        setUserProfile(profile);
        setUserRole(profile.role);
      } catch (err) {
        console.error("Failed to fetch user profile:", err);
      }
    } else {
      setUserProfile(null);
      setUserRole(null);
    }
  };

  useEffect(() => {
    getProperties();
  }, []);

  useEffect(() => {
    fetchUserProfile();
  }, [isSignedIn]);

  const value = {
    navigate,
    properties,
    loading,
    error,
    currency,
    user,
    showAgencyReg,
    setShowAgencyReg,
    isOwner,
    userRole,
    userProfile,
    fetchUserProfile,
    getProperties,
    api
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};

export const useAppContext = () => useContext(AppContext);