import { createContext, useContext, useState, useEffect, ReactNode } from "react";

interface User {
  id: number;
  email: string;
  name: string;
  role: string;
  status: string;
}

interface AuthContextType {
  user: User | null;
  login: (email: string, password: string) => Promise<boolean>;
  signup: (email: string, password: string, name: string) => Promise<boolean>;
  logout: () => void;
  isAuthenticated: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used within an AuthProvider");
  return context;
};

interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider = ({ children }: AuthProviderProps) => {
  const [user, setUser] = useState<User | null>(null);
  const API = "http://localhost:8081/api/auth";

  // Load user on refresh
  useEffect(() => {
    const saved = localStorage.getItem("music_user");
    if (saved) setUser(JSON.parse(saved));
  }, []);

  // ---------------- SIGNUP ----------------
  const signup = async (email: string, password: string, name: string): Promise<boolean> => {
    try {
      const response = await fetch(`${API}/signup`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          email,
          password,
          role: "student",    // default role
          status: "active",   // default status
        }),
      });

      if (!response.ok) return false;

      const data = await response.json();
      if (!data) return false;

      const userData: User = {
        id: data.id,
        email: data.email,
        name: data.name,
        role: data.role,
        status: data.status,
      };

      setUser(userData);
      localStorage.setItem("music_user", JSON.stringify(userData));

      return true;
    } catch (err) {
      console.error("Signup error:", err);
      return false;
    }
  };

  // ---------------- LOGIN ----------------
  const login = async (email: string, password: string): Promise<boolean> => {
    try {
      const response = await fetch(`${API}/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      if (!response.ok) return false;

      const data = await response.json();
      if (!data) return false;

      const userData: User = {
        id: data.id,
        email: data.email,
        name: data.name,
        role: data.role,
        status: data.status,
      };

      setUser(userData);
      localStorage.setItem("music_user", JSON.stringify(userData));

      return true;
    } catch (err) {
      console.error("Login error:", err);
      return false;
    }
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem("music_user");
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        login,
        signup,
        logout,
        isAuthenticated: !!user,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};