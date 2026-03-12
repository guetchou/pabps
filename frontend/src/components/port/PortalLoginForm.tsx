"use client";

import { useEffect, useMemo, useState } from "react";
import { KeyRound, LogOut, ShieldCheck, UserCog } from "lucide-react";
import {
  getPortalMe,
  getPortalWorkspace,
  portalLogin,
  portalLogout,
} from "@/lib/api";
import type { PortalUser, PortalWorkspace } from "@/types";

const TOKEN_KEY = "pabps_portal_token";

function primaryRoleForWorkspace(role: PortalUser["role"]): "armateur" | "chargeur" | "passager" {
  if (role === "admin") return "armateur";
  return role;
}

export default function PortalLoginForm() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [user, setUser] = useState<PortalUser | null>(null);
  const [workspace, setWorkspace] = useState<PortalWorkspace | null>(null);
  const [token, setToken] = useState<string>("");

  const canSubmit = useMemo(
    () => username.trim().length > 0 && password.length > 0 && !loading,
    [username, password, loading]
  );

  useEffect(() => {
    const savedToken = window.localStorage.getItem(TOKEN_KEY);
    if (!savedToken) return;

    setLoading(true);
    setToken(savedToken);
    getPortalMe(savedToken)
      .then(async (me) => {
        setUser(me);
        const space = primaryRoleForWorkspace(me.role);
        const roleWorkspace = await getPortalWorkspace(space, savedToken);
        setWorkspace(roleWorkspace);
      })
      .catch(() => {
        window.localStorage.removeItem(TOKEN_KEY);
        setToken("");
      })
      .finally(() => setLoading(false));
  }, []);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!canSubmit) return;

    setLoading(true);
    setError(null);
    try {
      const response = await portalLogin(username.trim(), password);
      setToken(response.token);
      setUser(response.user);
      window.localStorage.setItem(TOKEN_KEY, response.token);

      const roleWorkspace = await getPortalWorkspace(
        primaryRoleForWorkspace(response.user.role),
        response.token
      );
      setWorkspace(roleWorkspace);
      setPassword("");
    } catch {
      setError("Connexion impossible. Vérifiez vos identifiants.");
    } finally {
      setLoading(false);
    }
  }

  async function handleLogout() {
    if (!token) return;
    setLoading(true);
    try {
      await portalLogout(token);
    } catch {
      // Ignorer l'erreur de logout distant et nettoyer localement.
    } finally {
      window.localStorage.removeItem(TOKEN_KEY);
      setToken("");
      setUser(null);
      setWorkspace(null);
      setLoading(false);
    }
  }

  return (
    <section className="rounded-2xl border border-cyan-100 bg-white p-6 md:p-8">
      <div className="flex items-center gap-2 mb-4 text-cyan-800">
        <ShieldCheck className="w-5 h-5" />
        <h2 className="text-xl font-bold text-pabps-navy-800">Connexion Sécurisée</h2>
      </div>

      {!user ? (
        <form onSubmit={handleSubmit} className="space-y-4 max-w-xl">
          <div>
            <label className="form-label" htmlFor="portal-username">
              Identifiant
            </label>
            <input
              id="portal-username"
              type="text"
              className="form-input"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              autoComplete="username"
              required
            />
          </div>

          <div>
            <label className="form-label" htmlFor="portal-password">
              Mot de passe
            </label>
            <input
              id="portal-password"
              type="password"
              className="form-input"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="current-password"
              required
            />
          </div>

          {error && (
            <p className="text-sm text-rose-700 bg-rose-50 border border-rose-200 rounded-lg px-3 py-2">
              {error}
            </p>
          )}

          <button type="submit" className="btn-primary" disabled={!canSubmit}>
            <KeyRound className="w-4 h-4" />
            {loading ? "Connexion..." : "Se connecter"}
          </button>
        </form>
      ) : (
        <div className="space-y-5">
          <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
            Connecté en tant que <strong>{user.username}</strong> ({user.role_label})
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <article className="rounded-xl border border-pabps-gray-200 p-4">
              <p className="text-xs uppercase tracking-wider text-pabps-gray-500 mb-2">Profil métier</p>
              <div className="flex items-center gap-2 text-pabps-navy-800 font-semibold">
                <UserCog className="w-4 h-4" />
                {user.role_label}
              </div>
              <p className="text-sm text-pabps-gray-600 mt-2">
                Espaces autorisés: {user.allowed_spaces.join(", ")}
              </p>
            </article>

            {workspace && (
              <article className="rounded-xl border border-cyan-200 bg-cyan-50/40 p-4">
                <p className="text-xs uppercase tracking-wider text-cyan-800 mb-2">
                  Espace actif
                </p>
                <h3 className="font-semibold text-pabps-navy-800 mb-2">{workspace.title}</h3>
                <ul className="text-sm text-pabps-gray-700 space-y-1">
                  {workspace.modules.map((module) => (
                    <li key={module}>• {module}</li>
                  ))}
                </ul>
              </article>
            )}
          </div>

          <button type="button" className="btn-secondary" onClick={handleLogout} disabled={loading}>
            <LogOut className="w-4 h-4" />
            Se déconnecter
          </button>
        </div>
      )}
    </section>
  );
}
