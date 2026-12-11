import React, { createContext, useContext, useEffect, useState } from "react";
import axios from "axios";
import { authDataContext } from "./AuthContext";

export const userDataContext = createContext();

const UserContext = ({ children }) => {
  const { serverUrl } = useContext(authDataContext);
  const [userData, setUserData] = useState(null);
  // Jab tak current user fetch ho raha hai, protected routes redirect na karein
  const [userLoading, setUserLoading] = useState(true);

  const getCurrentUser = async () => {
    try {
      const result = await axios.get(serverUrl + "/api/user/currentuser", {
        withCredentials: true,
      });
      setUserData(result.data);
    } catch {
      setUserData(null);
    } finally {
      setUserLoading(false);
    }
  };

  useEffect(() => {
    getCurrentUser();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const value = {
    userData,
    setUserData,
    userLoading,
    getCurrentUser,
  };

  return <userDataContext.Provider value={value}>{children}</userDataContext.Provider>;
};

export default UserContext;
