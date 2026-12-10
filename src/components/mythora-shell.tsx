import { Link } from "@tanstack/react-router";
import { useState } from "react";
import {
  BookOpen,
  Moon,
  Sun,
  Palette,
  Bell,
  Menu,
  X,
  ChevronDown,
  Check,
  Sparkles,
  LogOut,
  UserRound,
  MessageCircle,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useUniverse } from "./universe-provider";
import { themes } from "@/lib/mythora";
import { supabase } from "@/integrations/supabase/client";
export function MythoraHeader() {
  const { t, language, setLanguage, theme, setTheme, user } = useUniverse();
  const [palette, setPalette] = useState(false);
  const [mobile, setMobile] = useState(false);
  return (
    <header className="site-header">
      <Link to="/" className="brand" aria-label="MYTHORA home">
        <BookOpen />
        <span>MYTHORA</span>
      </Link>
      <nav
        aria-label={t("Main navigation", "Navigation principale")}
        className={`nav-links ${mobile ? "mobile-open" : ""}`}
        onClick={() => setMobile(false)}
      >
        <Link to="/">{t("Home", "Accueil")}</Link>
        <Link to="/library">{t("Library", "Bibliothèque")}</Link>
        <Link to="/community">{t("Community", "Communauté")}</Link>
        <Link to="/marketplace">{t("Marketplace", "Marché")}</Link>
        <Link to="/discussions">{t("Discussions", "Discussions")}</Link>
        <Link to="/messages">{t("Messages", "Messages")}</Link>
      </nav>
      <div className="header-tools">
        <Button
          variant="ghost"
          size="icon"
          title={t("Choose your atmosphere", "Choisir votre atmosphère")}
          aria-label={t("Choose your atmosphere", "Choisir votre atmosphère")}
          onClick={() => setPalette(!palette)}
          className="icon-btn"
        >
          <Palette size={17} />
        </Button>
        <Button
          variant="ghost"
          onClick={() => setLanguage(language === "EN" ? "FR" : "EN")}
          title={t("Change language", "Changer la langue")}
          className="text-xs icon-btn px-2"
        >
          {language}
          <ChevronDown size={10} />
        </Button>
        <Button
          variant="ghost"
          size="icon"
          asChild
          title={t("Notifications", "Notifications")}
          className="icon-btn"
        >
          <Link to="/notifications" aria-label={t("Notifications", "Notifications")}>
            <Bell size={16} />
          </Link>
        </Button>
        {user ? (
          <>
            <Button variant="ghost" size="icon" asChild title={t("My profile", "Mon profil")}>
              <Link to="/profile">
                <UserRound />
              </Link>
            </Button>
            <Button
              variant="ghost"
              size="icon"
              title={t("Sign out", "Déconnexion")}
              onClick={() => void supabase.auth.signOut()}
            >
              <LogOut />
            </Button>
          </>
        ) : (
          <Button variant="outline" size="sm" asChild className="header-signin">
            <Link to="/auth">
              {t("Join the universe", "Rejoindre l’univers")}
              <Sparkles size={12} />
            </Link>
          </Button>
        )}
        <Button
          variant="ghost"
          size="icon"
          className="mobile-menu-btn"
          aria-label={t("Open navigation", "Ouvrir le menu")}
          onClick={() => setMobile(!mobile)}
        >
          {mobile ? <X /> : <Menu />}
        </Button>
      </div>
      {palette && (
        <div className="menu-panel">
          <div className="eyebrow mb-4">
            <Moon size={14} />
            {t("Your atmosphere", "Votre atmosphère")}
          </div>
          {themes.map(([id, en, fr]) => (
            <Button
              key={id}
              variant={theme === id ? "secondary" : "ghost"}
              className="theme-option"
              onClick={() => {
                setTheme(id);
                setPalette(false);
              }}
            >
              {id === "light" ? <Sun size={15} /> : <Sparkles size={15} />}
              <span className="flex-1 text-left">{t(en, fr)}</span>
              {theme === id && <Check size={14} />}
            </Button>
          ))}
        </div>
      )}
    </header>
  );
}
export function MythoraFooter() {
  const { t } = useUniverse();
  return (
    <footer className="site-footer">
      <Link to="/" className="brand text-xl">
        <BookOpen size={23} />
        MYTHORA
      </Link>
      <span>
        {t("Enter the world between the pages.", "Entrez dans le monde entre les pages.")}
      </span>
      <div className="flex gap-5">
        <Link to="/community">{t("Community", "Communauté")}</Link>
        <Link to="/library">{t("Discover books", "Découvrir des livres")}</Link>
        <span>© 2026 MYTHORA</span>
      </div>
    </footer>
  );
}
