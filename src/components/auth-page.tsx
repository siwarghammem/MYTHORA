import { useState, useEffect, type FormEvent } from "react";
import { Link } from "@tanstack/react-router";
import { BookOpen, Mail, ArrowRight, Check } from "lucide-react";
import { LovableMark } from "@lovable.dev/cloud-auth-js/react";
import { Button } from "@/components/ui/button";
import { useUniverse } from "./universe-provider";
import { supabase } from "@/integrations/supabase/client";
import { lovable } from "@/integrations/lovable";
import { toast } from "sonner";
export function AuthPage() {
  const { t, user } = useUniverse();
  const [mode, setMode] = useState<"login" | "signup" | "forgot">("login");
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState("");
  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    setBusy(true);
    setError("");
    const email = String(f.get("email"));
    const password = String(f.get("password"));
    try {
      if (mode === "signup") {
        const r = await supabase.auth.signUp({
          email,
          password,
          options: {
            emailRedirectTo: window.location.origin,
            data: { display_name: String(f.get("name")).trim() },
          },
        });
        if (r.error) throw r.error;
        setDone(true);
      } else if (mode === "forgot") {
        const r = await supabase.auth.resetPasswordForEmail(email, {
          redirectTo: `${window.location.origin}/reset-password`,
        });
        if (r.error) throw r.error;
        setDone(true);
      } else {
        const r = await supabase.auth.signInWithPassword({ email, password });
        if (r.error) throw r.error;
        toast.success(t("Welcome back to your universe.", "Bienvenue dans votre univers."));
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setBusy(false);
    }
  };
  const social = async (provider: "google" | "lovable") => {
    setBusy(true);
    try {
      const r = await lovable.auth.signInWithOAuth(provider, {
        redirect_uri: window.location.origin,
      });
      if (r.error) setError(r.error.message);
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setBusy(false);
    }
  };
  return (
    <main className="page-content">
      <div className="auth-panel">
        <BookOpen className="text-gold" size={32} />
        <h1>
          {user
            ? t("Welcome to MYTHORA", "Bienvenue dans MYTHORA")
            : mode === "signup"
              ? t("Your story starts here", "Votre histoire commence ici")
              : mode === "forgot"
                ? t("Find your way back", "Retrouvez votre chemin")
                : t("Welcome back, dreamer", "Bon retour, rêveur")}
        </h1>
        <p>
          {t(
            "A world of stories. A community of kindred spirits. A place to call your own.",
            "Un monde d’histoires. Une communauté d’âmes sœurs. Un lieu à vous.",
          )}
        </p>
        {user ? (
          <div className="form-stack mt-6">
            <p className="text-gold flex items-center gap-2">
              <Check />
              {t("You are signed in.", "Vous êtes connecté.")}
            </p>
            <Button asChild>
              <Link to="/profile">
                {t("Visit my universe", "Visiter mon univers")}
                <ArrowRight />
              </Link>
            </Button>
            <Button variant="outline" asChild>
              <Link to="/library">{t("Explore books", "Explorer les livres")}</Link>
            </Button>
          </div>
        ) : done ? (
          <div className="py-6">
            <Mail className="text-gold mb-4" />
            <h2 className="text-3xl">{t("Check your email", "Consultez vos emails")}</h2>
            <p>
              {mode === "signup"
                ? t(
                    "Confirm your email to open your reader account. You will be signed in after confirmation.",
                    "Confirmez votre email pour ouvrir votre compte. Vous serez connecté après confirmation.",
                  )
                : t(
                    "If an account exists, a password reset link is on its way.",
                    "Si ce compte existe, un lien de réinitialisation vous sera envoyé.",
                  )}
            </p>
            <Button
              variant="link"
              onClick={() => {
                setDone(false);
                setMode("login");
              }}
            >
              {t("Back to sign in", "Retour à la connexion")}
            </Button>
          </div>
        ) : (
          <>
            <form onSubmit={(e) => void submit(e)} className="form-stack mt-6">
              {mode === "signup" && (
                <label>
                  {t("Display name", "Nom affiché")}
                  <input
                    name="name"
                    autoComplete="nickname"
                    required
                    minLength={2}
                    maxLength={60}
                  />
                </label>
              )}
              <label>
                {t("Email address", "Adresse email")}
                <input type="email" name="email" required autoComplete="email" />
              </label>
              {mode !== "forgot" && (
                <label>
                  {t("Password", "Mot de passe")}
                  <input
                    name="password"
                    type="password"
                    minLength={8}
                    required
                    autoComplete={mode === "signup" ? "new-password" : "current-password"}
                  />
                </label>
              )}
              {error && (
                <p className="text-destructive" role="alert">
                  {error}
                </p>
              )}
              <Button disabled={busy} type="submit">
                {busy
                  ? t("Opening your universe…", "Ouverture de votre univers…")
                  : mode === "signup"
                    ? t("Create my account", "Créer mon compte")
                    : mode === "forgot"
                      ? t("Send reset link", "Envoyer le lien")
                      : t("Sign in", "Se connecter")}
                <ArrowRight />
              </Button>
            </form>
            {mode === "login" && (
              <Button
                variant="link"
                size="sm"
                className="!px-0 mt-3"
                onClick={() => {
                  setMode("forgot");
                  setError("");
                }}
              >
                {t("Forgot your password?", "Mot de passe oublié ?")}
              </Button>
            )}
            {mode !== "forgot" && (
              <div className="form-stack mt-5">
                <Button
                  variant="outline"
                  disabled={busy}
                  className="google-signin"
                  onClick={() => void social("google")}
                >
                  <svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24">
                    <path
                      fill="#4285F4"
                      d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"
                    />
                    <path
                      fill="#34A853"
                      d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z"
                    />
                    <path
                      fill="#FBBC05"
                      d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z"
                    />
                    <path
                      fill="#EA4335"
                      d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z"
                    />
                  </svg>
                  {t("Continue with Google", "Continuer avec Google")}
                </Button>
                <Button variant="outline" disabled={busy} onClick={() => void social("lovable")}>
                  <LovableMark />
                  {t("Continue with Lovable", "Continuer avec Lovable")}
                </Button>
              </div>
            )}
            <div className="text-center mt-6 text-xs text-muted-foreground">
              {mode === "signup"
                ? t("Already part of the story?", "Déjà membre de l’histoire ?")
                : t("New to this universe?", "Nouveau dans cet univers ?")}{" "}
              <Button
                variant="link"
                size="sm"
                onClick={() => {
                  setMode(mode === "signup" ? "login" : "signup");
                  setError("");
                }}
              >
                {mode === "signup"
                  ? t("Sign in", "Se connecter")
                  : t("Create an account", "Créer un compte")}
              </Button>
            </div>
          </>
        )}
      </div>
    </main>
  );
}
export function ResetPasswordPage() {
  const { t, user } = useUniverse();
  const [recovery, setRecovery] = useState(false);
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState("");
  useEffect(() => {
    setRecovery(window.location.hash.includes("type=recovery"));
    const { data } = supabase.auth.onAuthStateChange((event) => {
      if (event === "PASSWORD_RECOVERY") setRecovery(true);
    });
    return () => data.subscription.unsubscribe();
  }, []);
  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const password = String(f.get("password"));
    if (password !== String(f.get("confirm"))) {
      setError(t("Passwords must match.", "Les mots de passe doivent correspondre."));
      return;
    }
    setBusy(true);
    const r = await supabase.auth.updateUser({ password });
    setBusy(false);
    if (r.error) setError(r.error.message);
    else setDone(true);
  };
  return (
    <main className="page-content">
      <div className="auth-panel">
        <BookOpen className="text-gold" />
        <h1>{t("A fresh chapter", "Un nouveau chapitre")}</h1>
        {done ? (
          <>
            <p>{t("Your password has been updated.", "Votre mot de passe a été mis à jour.")}</p>
            <Button asChild>
              <Link to="/auth">{t("Return to your account", "Retour à votre compte")}</Link>
            </Button>
          </>
        ) : recovery && user ? (
          <form className="form-stack" onSubmit={(e) => void submit(e)}>
            <label>
              {t("New password", "Nouveau mot de passe")}
              <input
                type="password"
                name="password"
                required
                minLength={8}
                autoComplete="new-password"
              />
            </label>
            <label>
              {t("Confirm password", "Confirmer le mot de passe")}
              <input
                type="password"
                name="confirm"
                required
                minLength={8}
                autoComplete="new-password"
              />
            </label>
            {error && (
              <p role="alert" className="text-destructive">
                {error}
              </p>
            )}
            <Button type="submit" disabled={busy}>
              {t("Set new password", "Enregistrer le mot de passe")}
            </Button>
          </form>
        ) : (
          <>
            <p>
              {t(
                "Open the password recovery link from your email to set a new password.",
                "Ouvrez le lien de réinitialisation envoyé par email pour définir votre mot de passe.",
              )}
            </p>
            <Button asChild variant="outline">
              <Link to="/auth">{t("Request a new link", "Demander un nouveau lien")}</Link>
            </Button>
          </>
        )}
      </div>
    </main>
  );
}
