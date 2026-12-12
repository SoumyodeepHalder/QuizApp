import { createContext, useContext, useEffect, useState } from "react";
import { api, tokenStore } from "./api.js";

const AuthContext = createContext(null);
export const useAuth = () => useContext(AuthContext);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(Boolean(tokenStore.get()));

  useEffect(() => {
    const expire = () => { tokenStore.set(null); setUser(null); };
    window.addEventListener("session-expired", expire);
    if (tokenStore.get()) {
      api("auth/me/").then(setUser).catch(() => {}).finally(() => setLoading(false));
    }
    return () => window.removeEventListener("session-expired", expire);
  }, []);

  async function authenticate(path, form) {
    const data = await api(path, form);
    tokenStore.set(data.token);
    setUser(data.user);
  }

  const value = {
    user,
    loading,
    login: (form) => authenticate("auth/login/", form),
    signup: (form) => authenticate("auth/signup/", form),
    logout: async () => {
      await api("auth/logout/", {}).catch(() => {});
      tokenStore.set(null);
      setUser(null);
    },
  };
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
