import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import {
  TOKEN_KEY,
  getMe,
  loginUser,
  registerUser,
  updateUserProfile,
  deleteMyAccount,
} from "../api/client.js";
import { defaultProfile, saveProfile } from "../utils/profile.js";

const AuthContext = createContext({
  user: null,
  isAuthenticated: false,
  loading: true,
  login: async () => {},
  register: async () => {},
  logout: () => {},
  refreshUser: async () => {},
  updateProfile: async () => {},
  deleteAccount: async () => {},
});

function syncLocalProfile(u) {
  if (!u) return;
  saveProfile({
    ...defaultProfile,
    name: u.name || "",
    email: u.email || "",
    phone: u.phone || "",
    bloodGroup: u.blood_group || "",
    height: u.height || "",
    weight: u.weight || "",
    dob: u.dob || "",
    gender: u.gender || "",
  });
}

function clearLocalProfile() {
  try {
    localStorage.removeItem("mediscan.profile");
  } catch {
    /* ignore */
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const refreshUser = useCallback(async () => {
    const token = localStorage.getItem(TOKEN_KEY);
    if (!token) {
      setUser(null);
      setLoading(false);
      return null;
    }
    try {
      const me = await getMe();
      setUser(me);
      syncLocalProfile(me);
      return me;
    } catch {
      localStorage.removeItem(TOKEN_KEY);
      setUser(null);
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshUser();
  }, [refreshUser]);

  const login = useCallback(async (credentials) => {
    const data = await loginUser(credentials);
    localStorage.setItem(TOKEN_KEY, data.access_token);
    setUser(data.user);
    syncLocalProfile(data.user);
    return data.user;
  }, []);

  const register = useCallback(async (payload) => {
    const data = await registerUser(payload);
    localStorage.setItem(TOKEN_KEY, data.access_token);
    setUser(data.user);
    syncLocalProfile(data.user);
    return data.user;
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem(TOKEN_KEY);
    clearLocalProfile();
    setUser(null);
  }, []);

  const updateProfile = useCallback(async (payload) => {
    const updated = await updateUserProfile(payload);
    setUser(updated);
    syncLocalProfile(updated);
    return updated;
  }, []);

  const deleteAccount = useCallback(async () => {
    await deleteMyAccount();
    localStorage.removeItem(TOKEN_KEY);
    clearLocalProfile();
    setUser(null);
  }, []);

  const value = useMemo(
    () => ({
      user,
      isAuthenticated: Boolean(user),
      loading,
      login,
      register,
      logout,
      refreshUser,
      updateProfile,
      deleteAccount,
    }),
    [user, loading, login, register, logout, refreshUser, updateProfile, deleteAccount]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext);
}
