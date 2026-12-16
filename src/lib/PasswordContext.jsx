import React, { createContext, useContext, useState } from 'react';
const PasswordContext = createContext(null);
export function PasswordProvider({ children }) {
  const [unlocked, setUnlocked] = useState(false);
  return <PasswordContext.Provider value={{ unlocked, setUnlocked }}>{children}</PasswordContext.Provider>;
}
export const usePassword = () => useContext(PasswordContext);
