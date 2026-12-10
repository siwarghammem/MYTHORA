import { Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import {
  ArrowRight,
  BookOpen,
  Sparkles,
  Users,
  Heart,
  Swords,
  Feather,
  Orbit,
  Search,
  Castle,
  Quote,
  Star,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useUniverse } from "./universe-provider";
import { universeOptions } from "@/lib/universe.functions";
import { heroUrl, genres, genreFR } from "@/lib/mythora";
import { BookCard } from "./book-card";
const genreIcons = [Swords, Heart, Castle, Search, Orbit, Feather];
export function HomePage() {
  const { t, language } = useUniverse();
  const { data } = useSuspenseQuery(universeOptions);
  const featured = [
    "acotar",
    "fourth-wing",
    "night-circus",
    "shadow-bone",
    "addie-larue",
    "dune",
  ].flatMap((id) => {
    const b = data.books.find((x) => x.id === id);
    return b ? [b] : [];
  });
  return (
    <main className="animate-enter">
      <section className="hero">
        <img
          className="hero-image"
          src={heroUrl}
          alt={t(
            "A candlelit magical library overlooking a moonlit castle",
            "Une bibliothèque enchantée face à un château au clair de lune",
          )}
        />
        <div className="hero-content">
          <div className="eyebrow">
            <Sparkles size={13} />
            {t("A sanctuary for the story-obsessed", "Un refuge pour les amoureux des histoires")}
          </div>
          <h1 className="hero-title">
            {t("Where Every Story", "Chaque histoire")}
            <br />
            {t("Opens a", "ouvre un")} <em>{t("New Universe.", "nouvel univers.")}</em>
          </h1>
          <p className="hero-description">
            {t(
              "Some worlds are too beautiful to leave behind. Discover your next favorite book, find your kind of people, and lose yourself in a universe of stories.",
              "Certains mondes sont trop beaux pour être oubliés. Découvrez votre prochain livre préféré, rencontrez vos semblables et plongez dans un univers d’histoires.",
            )}
          </p>
          <div className="hero-actions">
            <Button asChild>
              <Link to="/library">
                <BookOpen size={15} />
                {t("Explore the library", "Explorer la bibliothèque")}
                <ArrowRight size={14} />
              </Link>
            </Button>
            <Button variant="outline" asChild>
              <Link to="/community">
                <Users size={15} />
                {t("Find your community", "Trouver votre communauté")}
              </Link>
            </Button>
          </div>
          <div className="hero-note">
            <span className="flex -space-x-1">
              <span className="avatar !w-6 !h-6 !text-xs">M</span>
              <span className="avatar !w-6 !h-6 !text-xs">A</span>
              <span className="avatar !w-6 !h-6 !text-xs">L</span>
            </span>
            {t(
              "For readers. Dreamers. And everyone in between.",
              "Pour les lecteurs, les rêveurs et tous les autres.",
            )}
            <Star size={10} />
          </div>
        </div>
        <div className="hero-sigil">
          ✧ {t("THE WORLD BETWEEN THE PAGES", "LE MONDE ENTRE LES PAGES")} ✧
        </div>
      </section>
      <div className="stats-band">
        <div className="stat">
          <strong>{data.books.length}</strong>
          <span>{t("Stories to discover", "Histoires à découvrir")}</span>
        </div>
        <div className="stat">
          <strong>{data.profiles.length}</strong>
          <span>{t("Readers in our universe", "Lecteurs dans notre univers")}</span>
        </div>
        <div className="stat">
          <strong>{data.posts.length}</strong>
          <span>{t("Stories shared", "Publications partagées")}</span>
        </div>
        <div className="stat">
          <strong>6</strong>
          <span>{t("Worlds to call home", "Mondes à explorer")}</span>
        </div>
      </div>
      <section className="page-section">
        <div className="section-head">
          <div>
            <div className="eyebrow">
              <Sparkles size={11} />
              {t("Between the pages", "Entre les pages")}
            </div>
            <h2>{t("Stories worth falling into", "Des histoires où se perdre")}</h2>
            <p>
              {t(
                "Extraordinary worlds. Unforgettable characters. Your next obsession.",
                "Des mondes extraordinaires. Des personnages inoubliables. Votre prochaine passion.",
              )}
            </p>
          </div>
          <Link className="subtle-link" to="/library">
            {t("View all books", "Tous les livres")}
            <ArrowRight size={13} />
          </Link>
        </div>
        <div className="book-grid">
          {featured.map((book) => (
            <BookCard key={book.id} book={book} />
          ))}
        </div>
      </section>
      <section className="page-section !pt-2">
        <div className="section-head">
          <div>
            <div className="eyebrow">{t("Follow your curiosity", "Suivez votre curiosité")}</div>
            <h2>{t("Choose your escape", "Choisissez votre évasion")}</h2>
          </div>
        </div>
        <div className="genre-grid">
          {genres.map((genre, i) => {
            const Icon = genreIcons[i] ?? BookOpen;
            return (
              <Link to="/library" search={{ genre }} className="genre-tile" key={genre}>
                <Icon size={25} strokeWidth={1.1} />
                <span>{language === "FR" ? genreFR[genre] : genre}</span>
              </Link>
            );
          })}
        </div>
      </section>
      <section className="community-band">
        <div className="page-section">
          <div className="section-head">
            <div>
              <div className="eyebrow">
                <Users size={12} />
                {t("You are among your people", "Vous êtes parmi les vôtres")}
              </div>
              <h2>{t("Whispers from the community", "Échos de la communauté")}</h2>
              <p>
                {t(
                  "A shared quote. A new perspective. A conversation that stays with you.",
                  "Une citation partagée. Un nouveau regard. Une conversation inoubliable.",
                )}
              </p>
            </div>
            <Link to="/community" className="subtle-link">
              {t("Join the conversation", "Rejoindre la conversation")}
              <ArrowRight size={13} />
            </Link>
          </div>
          <div className="feed-grid">
            {data.posts.slice(0, 3).map((post) => (
              <article key={post.id} className="post-card">
                <div className="post-author">
                  <div className="avatar">{post.display_name.charAt(0)}</div>
                  <div>
                    {post.display_name}
                    <small>{t("From the reading room", "Depuis le salon de lecture")}</small>
                  </div>
                  <Quote size={17} className="text-gold ml-auto" />
                </div>
                <p>{post.body}</p>
                <Link className="subtle-link" to="/community">
                  {t("Read & respond", "Lire et répondre")}
                  <ArrowRight size={12} />
                </Link>
              </article>
            ))}
          </div>
        </div>
      </section>
      <section className="page-section">
        <div className="section-head">
          <div>
            <div className="eyebrow">
              <Heart size={12} />
              {t("One more chapter", "Encore un chapitre")}
            </div>
            <h2>{t("Your next literary love", "Votre prochain amour littéraire")}</h2>
          </div>
          <Link to="/library" className="subtle-link">
            {t("Discover more", "En découvrir plus")}
            <ArrowRight size={13} />
          </Link>
        </div>
        <div className="book-grid">
          {data.books.slice(0, 6).map((book) => (
            <BookCard book={book} key={book.id} />
          ))}
        </div>
      </section>
      <section className="join-band">
        <Sparkles size={25} className="text-gold mx-auto" />
        <h2>
          {t("Every reader belongs somewhere.", "Chaque lecteur a sa place.")}
          <br />
          <span className="text-gold">
            {t("Your universe is waiting.", "Votre univers vous attend.")}
          </span>
        </h2>
        <p>
          {t(
            "Keep your favorite stories close, meet kindred spirits, and let your next chapter begin.",
            "Gardez vos histoires préférées, rencontrez des âmes sœurs et commencez votre prochain chapitre.",
          )}
        </p>
        <Button asChild>
          <Link to="/auth">
            {t("Become part of MYTHORA", "Rejoindre MYTHORA")}
            <ArrowRight />
          </Link>
        </Button>
      </section>
    </main>
  );
}
