import React, { createContext, useEffect, useState } from "react";
import { BASE_URL } from "../utils/apiPaths";

export const UserContext = createContext();

const UserProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Check for existing user session on mount
  useEffect(() => {
    checkUserSession();
  }, []);

  const checkUserSession = async () => {
    try {
      const token = localStorage.getItem("token");
      if (!token) {
        setLoading(false);
        return;
      }

      console.log("Checking user session...");

      const response = await fetch(`${BASE_URL}/api/auth/profile`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      if (response.ok) {
        const userData = await response.json();
        console.log("User session valid:", userData);
        setUser({ ...userData, token });
      } else {
        console.log("Invalid session, clearing token");
        localStorage.removeItem("token");
        setUser(null);
      }
    } catch (error) {
      console.error("Session check failed:", error);
      localStorage.removeItem("token");
      setUser(null);
    } finally {
      setLoading(false);
    }
  };

  const updateUser = (userData) => {
    console.log("Updating user context:", userData);
    setUser(userData);
    if (userData.token) {
      localStorage.setItem("token", userData.token);
    }
    setLoading(false);
  };

  const clearUser = () => {
    console.log("Clearing user context");
    setUser(null);
    localStorage.removeItem("token");
    setLoading(false);
  };

  const value = {
    user,
    loading,
    updateUser,
    clearUser,
    checkUserSession
  };

  return (
    <UserContext.Provider value={value}>
      {children}
    </UserContext.Provider>
  );
};

export default UserProvider;
