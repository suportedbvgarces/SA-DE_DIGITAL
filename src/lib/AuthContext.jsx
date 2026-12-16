import React, { createContext, useContext, useState } from 'react';
const AuthContext = createContext(null);
export function AuthProvider({ children }) {
  const [user] = useState({ id: 'admin', role: 'admin' });
  return (<AuthContext.Provider value={{ user, isAuthenticated: true, isLoadingAuth: false, isLoadingPublicSettings: false, authError: null, authChecked: true, checkUserAuth: () => {}, navigateToLogin: () => {} }}>{children}</AuthContext.Provider>);
}
export const useAuth = () => useContext(AuthContext);
