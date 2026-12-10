import { useEffect, useState } from "react";
import { AuthContext } from "./AuthContext";
import { apiRequest } from "../utils/apiRequest";

function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const controller = new AbortController();

    async function loadUser() {
      try {
        const { ok, data } = await apiRequest("me.php", {
          signal: controller.signal,
        });
        if (ok) {
          setUser(data.user);
        }
      } catch (err) {
        if (err.name === "AbortError") return;
        console.error(err);
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    loadUser();
    return () => controller.abort();
  }, []);

  async function submit(path, body) {
    try {
      const { ok, data } = await apiRequest(path, { method: "POST", body });

      if (ok) {
        setUser(data.user);
        return { ok: true };
      }

      return {
        ok: false,
        error: data?.error ?? null,
        errors: data?.errors ?? {},
      };
    } catch (err) {
      console.error(err);
      return {
        ok: false,
        error: "ارتباط با سرور برقرار نشد لطفا دوباره تلاش کنید",
        errors: {},
      };
    }
  }

  function login(email, password) {
    return submit("login.php", { email, password });
  }

  function register(fields) {
    return submit("register.php", fields);
  }

  async function logout() {
    try {
      await apiRequest("logout.php", { method: "POST" });
    } catch (err) {
      console.error(err);
    }
    setUser(null);
  }

  const value = { user, loading, login, register, logout };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export default AuthProvider;