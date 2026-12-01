"use client";

import { useState } from "react";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);

  function submit(e: React.FormEvent) {
    e.preventDefault();
    // await api.login(email, password);
    setError("Connexion indisponible : l’accès au serveur est désactivé.");
  }

  return (
    <main id="main" tabIndex={-1} className="flex min-h-screen items-center justify-center px-4 py-12">
      <div className="w-full max-w-md">
        <p className="mb-6 text-center text-2xl font-bold">
          <span aria-hidden="true" className="mr-2 inline-block rounded border-2 border-text bg-primary px-1.5">
            ✍
          </span>
          Devis&nbsp;Signés
        </p>
        <form onSubmit={submit} className="panel space-y-5">
          <h1 className="text-2xl font-bold">Connexion</h1>

          {error && (
            <p role="alert" className="rounded-md border-2 border-danger bg-danger-soft p-3 font-semibold">
              {error}
            </p>
          )}

          <div>
            <label htmlFor="email" className="field-label">E-mail</label>
            <input id="email" type="email" required autoComplete="email" className="input" value={email} onChange={(e) => setEmail(e.target.value)} />
          </div>
          <div>
            <label htmlFor="password" className="field-label">Mot de passe</label>
            <input id="password" type="password" required autoComplete="current-password" className="input" value={password} onChange={(e) => setPassword(e.target.value)} />
          </div>

          <button type="submit" className="btn btn-primary w-full">
            Se connecter
          </button>
        </form>
      </div>
    </main>
  );
}
