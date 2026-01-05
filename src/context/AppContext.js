import React, { createContext, useState, useEffect } from "react";

export const AppContext = createContext();

export const AppProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(false); 

  const showLoading = () => setLoading(true);
  const hideLoading = () => setLoading(false);

  return (
    <AppContext.Provider
      value={{
        user,
        setUser,
        loading,
        setLoading,
        showLoading,
        hideLoading,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};