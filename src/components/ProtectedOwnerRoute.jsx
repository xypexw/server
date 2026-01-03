import React from "react";
import { Navigate } from "react-router-dom";
import { useUser } from "@clerk/clerk-react";
import { useAppContext } from "../context/AppContext";

const ProtectedOwnerRoute = ({ children }) => {
  const { isSignedIn, isLoaded } = useUser();
  const { isOwner, userRole } = useAppContext();

  // Wait for Clerk to load
  if (!isLoaded) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-secondary"></div>
      </div>
    );
  }

  // Not signed in -> redirect to home
  if (!isSignedIn) {
    return <Navigate to="/" replace />;
  }

  // Wait for role to be fetched
  if (userRole === null) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-secondary"></div>
      </div>
    );
  }

  // Not an owner/agent -> redirect to home with message
  if (!isOwner) {
    return <Navigate to="/" replace />;
  }

  return children;
};

export default ProtectedOwnerRoute;
