import { useState, type ReactNode, type FormEvent } from "react";
import { Link } from "@tanstack/react-router";
import { useSuspenseQuery, useQuery } from "@tanstack/react-query";
import {
  Search,
  BookOpen,
  Heart,
  MessageCircle,
  ArrowRight,
  Send,
  Plus,
  Star,
  Users,
  Share2,
  ImagePlus,
  Bell,
  Mail,
  Feather,
  Check,
  Sparkles,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { useUniverse, uploadImage } from "./universe-provider";
import { BookCard, BookCover } from "./book-card";
import { universeOptions } from "@/lib/universe.functions";
import { filterBooks, genres, genreFR, domainLabel, type Post, type Listing } from "@/lib/mythora";
import { supabase } from "@/integrations/supabase/client";
export function PageHeading({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle: string;
  children?: ReactNode;
}) {
  return (
    <div className="page-heading">
      <div className="eyebrow">
        <Sparkles size={12} />
        MYTHORA
      </div>
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <h1>{title}</h1>
        {children}
      </div>
      <p>{subtitle}</p>
    </div>
  );
}
export function SignInPrompt() {
  const { t } = useUniverse();
  return (
    <div className="empty-state">
      <BookOpen size={35} />
      <h2 className="text-3xl text-foreground">
        {t("Your next chapter starts here", "Votre prochain chapitre commence ici")}
      </h2>
      <p>
        {t(
          "Sign in to save books, share stories, and connect with readers.",
          "Connectez-vous pour enregistrer des livres, publier et rencontrer des lecteurs.",
        )}
      </p>
      <Button asChild className="mt-5">
        <Link to="/auth">
          {t("Join MYTHORA", "Rejoindre MYTHORA")}
          <ArrowRight />
        </Link>
      </Button>
    </div>
  );
}
export function ReaderImage({
  path,
  alt,
  className,
}: {
  path: string | null;
  alt: string;
  className?: string;
}) {
  const { data } = useQuery({
    queryKey: ["image", path],
    enabled: !!path,
    queryFn: async () => {
      if (!path) return null;
      if (path.startsWith("https://")) return path;
      const result = await supabase.storage.from("reader-images").createSignedUrl(path, 3600);
      return result.data?.signedUrl ?? null;
    },
    staleTime: 3000000,
  });
  return data ? <img src={data} alt={alt} className={className} /> : null;
}
export function LibraryPage({ initialGenre = "" }: { initialGenre?: string }) {
  const { t, language } = useUniverse();
  const { data } = useSuspenseQuery(universeOptions);
  const [search, setSearch] = useState("");
  const [genre, setGenre] = useState(initialGenre);
  const [lang, setLang] = useState("");
  const [rating, setRating] = useState(0);
  const [sort, setSort] = useState("popular");
  const books = filterBooks(data.books, search, genre, lang, rating, sort);
  return (
    <main className="page-content animate-enter">
      <PageHeading
        title={t("The enchanted library", "La bibliothèque enchantée")}
        subtitle={t(
          "Beyond every cover, another world is waiting. Find the story that calls to you.",
          "Derrière chaque couverture, un autre monde vous attend. Trouvez l’histoire qui vous appelle.",
        )}
      />
      <div className="filter-bar">
        <div className="search-wrap">
          <Search />
          <input
            aria-label={t("Search books", "Rechercher des livres")}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={t(
              "Search books, authors, or a little magic…",
              "Livres, auteurs ou un peu de magie…",
            )}
          />
        </div>
        <select
          aria-label={t("Genre", "Genre")}
          value={genre}
          onChange={(e) => setGenre(e.target.value)}
        >
          <option value="">{t("All genres", "Tous les genres")}</option>
          {genres.map((g) => (
            <option key={g} value={g}>
              {language === "FR" ? genreFR[g] : g}
            </option>
          ))}
        </select>
        <select
          aria-label={t("Book language", "Langue du livre")}
          value={lang}
          onChange={(e) => setLang(e.target.value)}
        >
          <option value="">{t("All languages", "Toutes les langues")}</option>
          <option>EN</option>
          <option>FR</option>
        </select>
        <select
          aria-label={t("Minimum rating", "Note minimale")}
          value={rating}
          onChange={(e) => setRating(Number(e.target.value))}
        >
          <option value="0">{t("All ratings", "Toutes les notes")}</option>
          <option value="4">4+ ★</option>
          <option value="4.5">4.5+ ★</option>
        </select>
        <select
          aria-label={t("Sort books", "Trier les livres")}
          value={sort}
          onChange={(e) => setSort(e.target.value)}
        >
          <option value="popular">{t("Most popular", "Les plus populaires")}</option>
          <option value="newest">{t("Newest", "Les plus récents")}</option>
          <option value="rating">{t("Highest rated", "Les mieux notés")}</option>
        </select>
      </div>
      <p className="text-xs text-muted-foreground mb-6">
        {books.length} {t("stories to discover", "histoires à découvrir")}
      </p>
      {books.length ? (
        <div className="book-grid library-grid">
          {books.map((b) => (
            <BookCard key={b.id} book={b} />
          ))}
        </div>
      ) : (
        <div className="empty-state">
          <Search size={30} />
          {t(
            "No books match your search. Try another world.",
            "Aucun livre ne correspond. Essayez un autre monde.",
          )}
        </div>
      )}
    </main>
  );
}
export function BookDetailPage({ bookId }: { bookId: string }) {
  const { t, user, requireUser, refresh, reading, language } = useUniverse();
  const { data } = useSuspenseQuery(universeOptions);
  const book = data.books.find((b) => b.id === bookId);
  const [review, setReview] = useState("");
  const [stars, setStars] = useState(5);
  const [busy, setBusy] = useState(false);
  if (!book)
    return (
      <main className="page-content">
        <PageHeading
          title={t("Book not found", "Livre introuvable")}
          subtitle={t(
            "This story is not in our library.",
            "Cette histoire ne figure pas dans notre bibliothèque.",
          )}
        />
        <Link to="/library">{t("Return to library", "Retour à la bibliothèque")}</Link>
      </main>
    );
  const saved = reading.find((r) => r.book_id === bookId);
  const save = async (status: string, favorite: boolean) => {
    const u = requireUser();
    if (!u) return;
    const r = await supabase
      .from("reading_lists")
      .upsert({ user_id: u.id, book_id: bookId, status, favorite });
    if (r.error) {
      toast.error(r.error.message);
      return;
    }
    await refresh();
    toast.success(
      t("Your reading shelf is updated.", "Votre bibliothèque personnelle est à jour."),
    );
  };
  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const u = requireUser();
    if (!u) return;
    setBusy(true);
    const r = await supabase
      .from("reviews")
      .upsert(
        { user_id: u.id, book_id: bookId, rating: stars, body: review.trim() },
        { onConflict: "user_id,book_id" },
      );
    setBusy(false);
    if (r.error) {
      toast.error(r.error.message);
      return;
    }
    setReview("");
    await refresh();
    toast.success(t("Your review is published.", "Votre avis est publié."));
  };
  return (
    <main className="page-content animate-enter">
      <div className="pt-8">
        <Link to="/library" className="subtle-link">
          ← {t("Back to the library", "Retour à la bibliothèque")}
        </Link>
      </div>
      <div className="detail-layout">
        <BookCover book={book} />
        <div>
          <span className="genre-pill">{domainLabel(book.genre, language)}</span>
          <h1>{book.title}</h1>
          <p className="text-lg">
            {book.author} · {book.year}
          </p>
          <div className="flex items-center gap-2 text-gold">
            <Star size={16} fill="currentColor" />
            {book.rating}{" "}
            <span className="text-muted-foreground">{t("reader rating", "note des lecteurs")}</span>
          </div>
          <p>{book.description}</p>
          <div className="detail-actions">
            <Button
              onClick={() => void save(saved?.status ?? "Want to Read", !saved?.favorite)}
              variant={saved?.favorite ? "default" : "outline"}
            >
              <Heart fill={saved?.favorite ? "currentColor" : "none"} />
              {saved?.favorite
                ? t("Favorited", "Favori")
                : t("Add to favorites", "Ajouter aux favoris")}
            </Button>
            <select
              aria-label={t("Reading status", "Statut de lecture")}
              value={saved?.status ?? ""}
              onChange={(e) => void save(e.target.value, saved?.favorite ?? false)}
            >
              <option value="" disabled>
                {t("Add to reading list", "Ajouter à ma liste")}
              </option>
              {["Want to Read", "Currently Reading", "Finished"].map((s, i) => (
                <option key={s} value={s}>
                  {t(s, ["À lire", "En cours", "Terminé"][i] ?? s)}
                </option>
              ))}
            </select>
          </div>
          {!user && (
            <Button variant="link" asChild>
              <Link to="/auth">
                {t(
                  "Sign in to keep your stories close",
                  "Connectez-vous pour garder vos histoires",
                )}
              </Link>
            </Button>
          )}
        </div>
      </div>
      <section className="mt-12">
        <h2 className="text-3xl">{t("Reader reflections", "Impressions des lecteurs")}</h2>
        <div className="feed-list mt-6">
          {data.reviews
            .filter((r) => r.book_id === bookId)
            .map((r) => (
              <article className="post-card" key={r.id}>
                <span className="text-gold">{"★".repeat(r.rating)}</span>
                <p>{r.body}</p>
                <small className="text-muted-foreground">
                  {data.profiles.find((p) => p.id === r.user_id)?.display_name ??
                    t("Reader", "Lecteur")}
                </small>
              </article>
            ))}
        </div>
        {user ? (
          <form onSubmit={(e) => void submit(e)} className="form-stack mt-7">
            <h3 className="text-2xl">{t("Leave your review", "Donnez votre avis")}</h3>
            <select
              aria-label={t("Your rating", "Votre note")}
              value={stars}
              onChange={(e) => setStars(Number(e.target.value))}
            >
              {[5, 4, 3, 2, 1].map((n) => (
                <option value={n} key={n}>
                  {n} ★
                </option>
              ))}
            </select>
            <textarea
              aria-label={t("Your review", "Votre avis")}
              required
              maxLength={4000}
              value={review}
              onChange={(e) => setReview(e.target.value)}
              placeholder={t(
                "What stayed with you after the last page?",
                "Que vous reste-t-il après la dernière page ?",
              )}
            />
            <Button disabled={busy || !review.trim()} className="justify-self-start" type="submit">
              <Feather />
              {t("Publish review", "Publier mon avis")}
            </Button>
          </form>
        ) : (
          <SignInPrompt />
        )}
      </section>
    </main>
  );
}
export function PostCard({ post }: { post: Post }) {
  const { data } = useSuspenseQuery(universeOptions);
  const { t, user, requireUser, refresh, language } = useUniverse();
  const [expanded, setExpanded] = useState(false);
  const [comment, setComment] = useState("");
  const [parent, setParent] = useState<string | null>(null);
  const likes = data.likes.filter((l) => l.post_id === post.id);
  const liked = likes.some((l) => l.user_id === user?.id);
  const comments = data.comments.filter((c) => c.post_id === post.id);
  const like = async () => {
    const u = requireUser();
    if (!u) return;
    const r = liked
      ? await supabase.from("likes").delete().eq("user_id", u.id).eq("post_id", post.id)
      : await supabase.from("likes").insert({ user_id: u.id, post_id: post.id });
    if (r.error) toast.error(r.error.message);
    else await refresh();
  };
  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const u = requireUser();
    if (!u) return;
    const r = await supabase
      .from("comments")
      .insert({ user_id: u.id, post_id: post.id, body: comment.trim(), parent_id: parent });
    if (r.error) {
      toast.error(r.error.message);
      return;
    }
    setComment("");
    setParent(null);
    await refresh();
  };
  const follow = async () => {
    const u = requireUser();
    if (!u || !post.user_id) return;
    const exists = data.followers.some(
      (f) => f.user_id === u.id && f.following_id === post.user_id,
    );
    const r = exists
      ? await supabase
          .from("followers")
          .delete()
          .eq("user_id", u.id)
          .eq("following_id", post.user_id)
      : await supabase.from("followers").insert({ user_id: u.id, following_id: post.user_id });
    if (r.error) toast.error(r.error.message);
    else await refresh();
  };
  return (
    <article className="post-card">
      <div className="post-author">
        <div className="avatar">{post.display_name.charAt(0)}</div>
        <div>
          {post.user_id ? (
            <Link to="/readers/$readerId" params={{ readerId: post.user_id }}>
              {post.display_name}
            </Link>
          ) : (
            post.display_name
          )}
          <small>
            {new Date(post.created_at).toLocaleDateString()} · {domainLabel(post.genre, language)}
          </small>
        </div>
        {post.user_id && post.user_id !== user?.id && (
          <Button className="ml-auto" size="sm" variant="ghost" onClick={() => void follow()}>
            {data.followers.some((f) => f.user_id === user?.id && f.following_id === post.user_id)
              ? t("Following", "Abonné")
              : t("Follow", "Suivre")}
          </Button>
        )}
      </div>
      <p>{post.body}</p>
      <ReaderImage
        path={post.image_url}
        alt={t("Publication image", "Image de la publication")}
        className="w-full max-h-96 object-contain rounded"
      />
      <div className="post-actions">
        <Button
          variant="ghost"
          size="sm"
          aria-label={t("Like publication", "Aimer la publication")}
          onClick={() => void like()}
          className={liked ? "text-rose" : ""}
        >
          <Heart fill={liked ? "currentColor" : "none"} />
          {likes.length}
        </Button>
        <Button variant="ghost" size="sm" onClick={() => setExpanded(!expanded)}>
          <MessageCircle />
          {comments.length} {t("Comments", "Commentaires")}
        </Button>
        <Button
          variant="ghost"
          size="sm"
          className="ml-auto"
          onClick={async () => {
            try {
              await navigator.clipboard.writeText(
                `${window.location.origin}/community?post=${post.id}`,
              );
              toast.success(t("Publication link copied.", "Lien de la publication copié."));
            } catch {
              toast.error(t("Unable to copy the link.", "Impossible de copier le lien."));
            }
          }}
        >
          <Share2 />
          {t("Share", "Partager")}
        </Button>
      </div>
      {expanded && (
        <div className="mt-4 space-y-3">
          {comments.map((c) => (
            <div key={c.id} className={c.parent_id ? "ml-6 border-l pl-3" : "border-t pt-3"}>
              <span className="text-xs text-gold">
                {data.profiles.find((p) => p.id === c.user_id)?.display_name ??
                  t("Reader", "Lecteur")}
              </span>
              <p className="!my-1">{c.body}</p>
              <Button
                variant="link"
                size="sm"
                onClick={() => {
                  setParent(c.id);
                  setComment("");
                }}
              >
                {t("Reply", "Répondre")}
              </Button>
            </div>
          ))}
          {parent && (
            <p className="text-xs">
              {t("Replying to a comment", "Réponse à un commentaire")}{" "}
              <Button variant="ghost" size="sm" onClick={() => setParent(null)}>
                ×
              </Button>
            </p>
          )}
          <form className="flex gap-2" onSubmit={(e) => void submit(e)}>
            <input
              required
              maxLength={2000}
              aria-label={t("Write a comment", "Écrire un commentaire")}
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder={t("Add your thoughts…", "Partagez vos pensées…")}
            />
            <Button
              type="submit"
              size="icon"
              disabled={!comment.trim()}
              aria-label={t("Send comment", "Envoyer le commentaire")}
            >
              <Send />
            </Button>
          </form>
          {!user && (
            <Link to="/auth" className="subtle-link mt-3">
              {t("Sign in to join the conversation", "Connectez-vous pour participer")}
            </Link>
          )}
        </div>
      )}
    </article>
  );
}
export function CommunityPage() {
  const { t, user, requireUser, refresh, language } = useUniverse();
  const { data } = useSuspenseQuery(universeOptions);
  const [body, setBody] = useState("");
  const [genre, setGenre] = useState("");
  const [kind, setKind] = useState("");
  const [postGenre, setPostGenre] = useState("Fantasy");
  const [postKind, setPostKind] = useState("Discussion");
  const [file, setFile] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const u = requireUser();
    if (!u) return;
    setBusy(true);
    try {
      const image_url = file ? await uploadImage(file, u.id) : null;
      const profile = data.profiles.find((p) => p.id === u.id);
      const r = await supabase.from("posts").insert({
        user_id: u.id,
        display_name: profile?.display_name ?? "Reader",
        body: body.trim(),
        genre: postGenre,
        kind: postKind,
        image_url,
      });
      if (r.error) throw r.error;
      setBody("");
      setFile(null);
      await refresh();
      toast.success(t("Your story is shared.", "Votre histoire est partagée."));
    } catch (e) {
      toast.error(e instanceof Error ? e.message : String(e));
    } finally {
      setBusy(false);
    }
  };
  return (
    <main className="page-content animate-enter">
      <PageHeading
        title={t("The reading room", "Le salon de lecture")}
        subtitle={t(
          "For the quotes you underline, the characters you love, and the stories you cannot stop talking about.",
          "Pour les citations que vous soulignez, les personnages que vous aimez et les histoires que vous partagez.",
        )}
      />
      <div className="content-columns">
        <div>
          {user ? (
            <form onSubmit={(e) => void submit(e)} className="post-card form-stack mb-6">
              <textarea
                required
                maxLength={5000}
                aria-label={t("Your publication", "Votre publication")}
                value={body}
                onChange={(e) => setBody(e.target.value)}
                placeholder={t("What story is on your mind?", "Quelle histoire vous habite ?")}
              />
              <div className="flex flex-wrap gap-3">
                <select
                  aria-label={t("Publication genre", "Genre de publication")}
                  value={postGenre}
                  onChange={(e) => setPostGenre(e.target.value)}
                >
                  {genres.map((g) => (
                    <option key={g} value={g}>
                      {domainLabel(g, language)}
                    </option>
                  ))}
                </select>
                <select
                  aria-label={t("Publication type", "Type de publication")}
                  value={postKind}
                  onChange={(e) => setPostKind(e.target.value)}
                >
                  {["Discussion", "Quote", "Review"].map((k, i) => (
                    <option key={k} value={k}>
                      {t(k, ["Discussion", "Citation", "Avis"][i] ?? k)}
                    </option>
                  ))}
                </select>
                <label className="cursor-pointer flex gap-2 items-center text-xs text-gold">
                  <ImagePlus size={18} />
                  {file?.name ?? t("Add an image", "Ajouter une image")}
                  <input
                    className="hidden"
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    onChange={(e) => setFile(e.target.files?.[0] ?? null)}
                  />
                </label>
                <Button type="submit" disabled={busy || !body.trim()} className="ml-auto">
                  <Feather />
                  {busy ? t("Publishing…", "Publication…") : t("Publish", "Publier")}
                </Button>
              </div>
            </form>
          ) : (
            <div className="flex items-center justify-between border p-5 mb-6 gap-3">
              <span className="text-muted-foreground text-xs">
                {t(
                  "Your voice belongs in this story.",
                  "Votre voix fait partie de cette histoire.",
                )}
              </span>
              <Button asChild size="sm">
                <Link to="/auth">{t("Join the community", "Rejoindre la communauté")}</Link>
              </Button>
            </div>
          )}
          <div className="filter-bar">
            <select
              value={genre}
              aria-label={t("Filter genre", "Filtrer par genre")}
              onChange={(e) => setGenre(e.target.value)}
            >
              <option value="">{t("All genres", "Tous les genres")}</option>
              {genres.map((g) => (
                <option value={g} key={g}>
                  {language === "FR" ? genreFR[g] : g}
                </option>
              ))}
            </select>
            <select
              value={kind}
              aria-label={t("Filter publication type", "Filtrer les publications")}
              onChange={(e) => setKind(e.target.value)}
            >
              <option value="">{t("All publications", "Toutes les publications")}</option>
              {["Discussion", "Quote", "Review"].map((k, i) => (
                <option value={k} key={k}>
                  {t(k, ["Discussion", "Citation", "Avis"][i] ?? k)}
                </option>
              ))}
            </select>
          </div>
          <div className="feed-list">
            {data.posts
              .filter((p) => (!genre || p.genre === genre) && (!kind || p.kind === kind))
              .map((p) => (
                <PostCard post={p} key={p.id} />
              ))}
          </div>
        </div>
        <aside>
          <div className="side-note">
            <h3>{t("A little bookish magic", "Un peu de magie littéraire")}</h3>
            <p>
              {t(
                "Be kind. Celebrate different perspectives. Mark spoilers before sharing. There is a place here for every kind of reader.",
                "Soyez bienveillant. Accueillez les différents points de vue. Signalez les spoilers. Chaque lecteur a sa place ici.",
              )}
            </p>
          </div>
          <div className="side-note">
            <h3>{t("Kindred spirits", "Âmes sœurs")}</h3>
            {data.profiles.length ? (
              data.profiles.slice(0, 5).map((p) => (
                <Link
                  className="flex gap-3 items-center py-3"
                  key={p.id}
                  to="/readers/$readerId"
                  params={{ readerId: p.id }}
                >
                  <div className="avatar">{p.display_name.charAt(0)}</div>
                  <span>{p.display_name}</span>
                  <ArrowRight size={12} className="ml-auto text-gold" />
                </Link>
              ))
            ) : (
              <p>
                {t(
                  "The first chapter of our community is yours to write.",
                  "Le premier chapitre de notre communauté vous appartient.",
                )}
              </p>
            )}
          </div>
          <div className="side-note">
            <h3>{t("The reading circles", "Les cercles de lecture")}</h3>
            <Link to="/discussions" className="subtle-link">
              {t("Discover discussions", "Découvrir les discussions")}
              <ArrowRight size={13} />
            </Link>
          </div>
        </aside>
      </div>
    </main>
  );
}
export function MarketplacePage() {
  const { t, user, requireUser, refresh, language } = useUniverse();
  const { data } = useSuspenseQuery(universeOptions);
  const [search, setSearch] = useState("");
  const [kind, setKind] = useState("");
  const [status, setStatus] = useState("");
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const u = requireUser();
    if (!u) return;
    const form = e.currentTarget;
    const f = new FormData(form);
    setBusy(true);
    try {
      const image_url = file ? await uploadImage(file, u.id) : null;
      const r = await supabase.from("listings").insert({
        user_id: u.id,
        title: String(f.get("title")).trim(),
        description: String(f.get("description")).trim(),
        condition: String(f.get("condition")),
        price: Number(f.get("price")),
        location: String(f.get("location")).trim(),
        kind: String(f.get("kind")),
        image_url,
      });
      if (r.error) throw r.error;
      form.reset();
      setOpen(false);
      await refresh();
      toast.success(t("Your book listing is published.", "Votre annonce est publiée."));
    } catch (e) {
      toast.error(e instanceof Error ? e.message : String(e));
    } finally {
      setBusy(false);
    }
  };
  const request = async (l: Listing) => {
    const u = requireUser();
    if (!u) return;
    const r = await supabase.from("exchange_requests").insert({ user_id: u.id, listing_id: l.id });
    if (r.error) toast.error(r.error.message);
    else {
      toast.success(
        t(
          "Your request has been sent to the owner.",
          "Votre demande a été envoyée au propriétaire.",
        ),
      );
      await refresh();
    }
  };
  return (
    <main className="page-content animate-enter">
      <PageHeading
        title={t("Stories deserve a second chapter", "Les histoires méritent une seconde vie")}
        subtitle={t(
          "Pass on a beloved book. Find a beautiful edition. Let good stories find new homes.",
          "Transmettez un livre aimé. Trouvez une belle édition. Offrez une nouvelle vie aux histoires.",
        )}
      >
        <Button
          onClick={() => {
            if (requireUser()) setOpen(!open);
          }}
        >
          <Plus />
          {t("List a book", "Proposer un livre")}
        </Button>
      </PageHeading>
      {open && (
        <form onSubmit={(e) => void submit(e)} className="post-card form-stack mb-8">
          <h2 className="text-3xl">
            {t("Give your book a new home", "Offrez une nouvelle vie à votre livre")}
          </h2>
          <label>
            {t("Book title", "Titre du livre")}
            <input name="title" required maxLength={200} />
          </label>
          <label>
            {t("Description", "Description")}
            <textarea name="description" required maxLength={3000} />
          </label>
          <div className="flex gap-3 flex-wrap">
            <label>
              {t("Offer type", "Type d’offre")}
              <select name="kind">
                <option value="Sell">{t("Sell", "Vendre")}</option>
                <option value="Free">{t("Free", "Donner")}</option>
                <option value="Lend">{t("Lend", "Prêter")}</option>
              </select>
            </label>
            <label>
              {t("Condition", "État")}
              <select name="condition">
                {["Like new", "Very good", "Good", "Fair"].map((s, i) => (
                  <option key={s} value={s}>
                    {t(s, ["Comme neuf", "Très bon", "Bon", "Correct"][i] ?? s)}
                  </option>
                ))}
              </select>
            </label>
            <label>
              {t("Price (€)", "Prix (€)")}
              <input type="number" name="price" min="0" step="0.01" defaultValue="0" required />
            </label>
            <label>
              {t("Location", "Localisation")}
              <input name="location" required maxLength={200} />
            </label>
          </div>
          <input
            type="file"
            aria-label={t("Book photo", "Photo du livre")}
            accept="image/jpeg,image/png,image/webp"
            onChange={(e) => setFile(e.target.files?.[0] ?? null)}
          />
          <Button type="submit" disabled={busy} className="justify-self-start">
            {t("Publish listing", "Publier l’annonce")}
          </Button>
        </form>
      )}
      <div className="filter-bar">
        <div className="search-wrap">
          <Search />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            aria-label={t("Search listings", "Rechercher des annonces")}
            placeholder={t("Find a book or a location…", "Cherchez un livre ou un lieu…")}
          />
        </div>
        <select
          value={kind}
          onChange={(e) => setKind(e.target.value)}
          aria-label={t("Offer type", "Type d’offre")}
        >
          <option value="">{t("All offers", "Toutes les offres")}</option>
          {["Sell", "Free", "Lend"].map((s, i) => (
            <option key={s} value={s}>
              {t(s, ["Vente", "Don", "Prêt"][i] ?? s)}
            </option>
          ))}
        </select>
        <select
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          aria-label={t("Listing status", "Statut de l’annonce")}
        >
          <option value="">{t("All statuses", "Tous les statuts")}</option>
          {["Available", "Reserved", "Sold", "Borrowed"].map((s, i) => (
            <option key={s} value={s}>
              {t(s, ["Disponible", "Réservé", "Vendu", "Emprunté"][i] ?? s)}
            </option>
          ))}
        </select>
      </div>
      <div className="listing-grid">
        {data.listings
          .filter(
            (l) =>
              (!kind || l.kind === kind) &&
              (!status || l.status === status) &&
              `${l.title} ${l.location} ${l.description}`
                .toLowerCase()
                .includes(search.toLowerCase()),
          )
          .map((l) => (
            <article className="listing" key={l.id}>
              {l.image_url ? (
                <ReaderImage
                  path={l.image_url}
                  alt={l.title}
                  className="w-full h-52 object-contain"
                />
              ) : (
                <BookCover
                  book={{ title: l.title, author: "MYTHORA", cover_index: l.cover_index }}
                />
              )}
              <h3>{l.title}</h3>
              <div className="flex justify-between gap-3">
                <strong className="text-gold">
                  {Number(l.price) === 0
                    ? t(
                        l.kind === "Lend" ? "For lending" : "Free",
                        l.kind === "Lend" ? "À prêter" : "Gratuit",
                      )
                    : `€${Number(l.price).toFixed(2)}`}
                </strong>
                <span className="genre-pill">{domainLabel(l.status, language)}</span>
              </div>
              <p>
                {domainLabel(l.condition, language)} · {l.location}
              </p>
              <p>{l.description}</p>
              {l.user_id === user?.id ? (
                <select
                  aria-label={t("Update listing status", "Modifier le statut")}
                  value={l.status}
                  onChange={async (e) => {
                    const r = await supabase
                      .from("listings")
                      .update({ status: e.target.value })
                      .eq("id", l.id);
                    if (r.error) toast.error(r.error.message);
                    else await refresh();
                  }}
                >
                  {["Available", "Reserved", "Sold", "Borrowed"].map((s) => (
                    <option key={s} value={s}>
                      {domainLabel(s, language)}
                    </option>
                  ))}
                </select>
              ) : l.user_id ? (
                <div className="flex flex-wrap gap-2">
                  <Button variant="outline" size="sm" asChild>
                    <Link to="/messages" search={{ reader: l.user_id }}>
                      <MessageCircle />
                      {t("Contact reader", "Contacter le lecteur")}
                    </Link>
                  </Button>
                  <Button
                    size="sm"
                    disabled={l.status !== "Available"}
                    onClick={() => void request(l)}
                  >
                    {t("Request book", "Demander le livre")}
                  </Button>
                </div>
              ) : (
                <span className="text-xs text-muted-foreground">
                  {t(
                    "Editorial example · not for purchase",
                    "Exemple éditorial · non disponible à l’achat",
                  )}
                </span>
              )}
            </article>
          ))}
      </div>
    </main>
  );
}
export function DiscussionsPage() {
  const { data } = useSuspenseQuery(universeOptions);
  const { t, requireUser, user, refresh, language } = useUniverse();
  const [active, setActive] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  const [body, setBody] = useState("");
  const [search, setSearch] = useState("");
  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const u = requireUser();
    if (!u) return;
    const f = new FormData(e.currentTarget);
    const r = await supabase.from("discussions").insert({
      user_id: u.id,
      title: String(f.get("title")).trim(),
      body: String(f.get("body")).trim(),
      genre: String(f.get("genre")),
    });
    if (r.error) toast.error(r.error.message);
    else {
      setOpen(false);
      await refresh();
    }
  };
  const reply = async (e: FormEvent) => {
    e.preventDefault();
    const u = requireUser();
    if (!u || !active) return;
    const r = await supabase
      .from("discussion_replies")
      .insert({ user_id: u.id, discussion_id: active, body: body.trim() });
    if (r.error) toast.error(r.error.message);
    else {
      setBody("");
      await refresh();
    }
  };
  return (
    <main className="page-content">
      <PageHeading
        title={t("The reading circles", "Les cercles de lecture")}
        subtitle={t(
          "Pull up a chair. There is always another story to talk about.",
          "Prenez place. Il y a toujours une autre histoire à partager.",
        )}
      >
        <Button
          onClick={() => {
            if (requireUser()) setOpen(!open);
          }}
        >
          <Plus />
          {t("Start a discussion", "Lancer une discussion")}
        </Button>
      </PageHeading>
      {open && (
        <form className="post-card form-stack mb-6" onSubmit={(e) => void submit(e)}>
          <input
            name="title"
            aria-label={t("Discussion title", "Titre de la discussion")}
            placeholder={t("Discussion title", "Titre de la discussion")}
            required
            maxLength={200}
          />
          <textarea
            name="body"
            aria-label={t("Discussion body", "Votre discussion")}
            placeholder={t("Start the conversation…", "Commencez la conversation…")}
            required
            maxLength={5000}
          />
          <select name="genre">
            {genres.map((g) => (
              <option key={g} value={g}>
                {domainLabel(g, language)}
              </option>
            ))}
          </select>
          <Button type="submit">{t("Publish discussion", "Publier la discussion")}</Button>
        </form>
      )}
      <div className="search-wrap mb-6">
        <Search />
        <input
          aria-label={t("Search discussions", "Rechercher des discussions")}
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder={t("Find your reading circle…", "Trouvez votre cercle de lecture…")}
        />
      </div>
      {data.discussions
        .filter((d) => `${d.title} ${d.body}`.toLowerCase().includes(search.toLowerCase()))
        .map((d) => (
          <article className="discussion-row" key={d.id}>
            <div className="flex justify-between items-center gap-3">
              <div>
                <span className="genre-pill">{domainLabel(d.genre, language)}</span>
                <h3 className="!mt-3">{d.title}</h3>
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setActive(active === d.id ? null : d.id)}
              >
                <MessageCircle />
                {data.replies.filter((r) => r.discussion_id === d.id).length}{" "}
                {t("Replies", "Réponses")}
              </Button>
            </div>
            <p>{d.body}</p>
            {active === d.id && (
              <div className="feed-list mt-6">
                {data.replies
                  .filter((r) => r.discussion_id === d.id)
                  .map((r) => (
                    <div className="post-card" key={r.id}>
                      <span className="text-gold text-xs">
                        {data.profiles.find((p) => p.id === r.user_id)?.display_name ??
                          t("Reader", "Lecteur")}
                      </span>
                      <p>{r.body}</p>
                    </div>
                  ))}
                {user ? (
                  <form onSubmit={(e) => void reply(e)} className="flex gap-3">
                    <input
                      aria-label={t("Your reply", "Votre réponse")}
                      required
                      maxLength={2000}
                      value={body}
                      onChange={(e) => setBody(e.target.value)}
                      placeholder={t("Add to the conversation…", "Participez à la conversation…")}
                    />
                    <Button
                      type="submit"
                      disabled={!body.trim()}
                      aria-label={t("Send reply", "Envoyer la réponse")}
                    >
                      <Send />
                    </Button>
                  </form>
                ) : (
                  <SignInPrompt />
                )}
              </div>
            )}
          </article>
        ))}
    </main>
  );
}
export function MessagesPage({ initialReader = "" }: { initialReader?: string }) {
  const { t, user, refresh } = useUniverse();
  const { data: universe } = useSuspenseQuery(universeOptions);
  const [reader, setReader] = useState(initialReader);
  const [body, setBody] = useState("");
  const [busy, setBusy] = useState(false);
  const { data: messages = [] } = useQuery({
    queryKey: ["private", "messages", user?.id],
    enabled: !!user,
    refetchInterval: user ? 5000 : false,
    queryFn: async () => {
      const r = await supabase
        .from("messages")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(200);
      if (r.error) throw r.error;
      return r.data.reverse();
    },
  });
  const send = async (e: FormEvent) => {
    e.preventDefault();
    if (!user || !reader) return;
    setBusy(true);
    const r = await supabase
      .from("messages")
      .insert({ sender_id: user.id, recipient_id: reader, body: body.trim() });
    setBusy(false);
    if (r.error) toast.error(r.error.message);
    else {
      setBody("");
      await refresh();
    }
  };
  const contacts = universe.profiles.filter((p) => p.id !== user?.id);
  return (
    <main className="page-content">
      <PageHeading
        title={t("Letters between readers", "Lettres entre lecteurs")}
        subtitle={t(
          "A recommendation, a book exchange, a new friendship. Keep the conversation going.",
          "Une recommandation, un échange de livres, une amitié. Poursuivez la conversation.",
        )}
      />
      {!user ? (
        <SignInPrompt />
      ) : (
        <div className="chat-layout">
          <aside className="chat-sidebar">
            <h2 className="text-2xl mb-5">{t("Conversations", "Conversations")}</h2>
            {contacts.map((p) => (
              <Button
                key={p.id}
                className="w-full justify-start mb-2"
                variant={reader === p.id ? "secondary" : "ghost"}
                onClick={() => setReader(p.id)}
              >
                <span className="avatar !w-7 !h-7">{p.display_name.charAt(0)}</span>
                {p.display_name}
              </Button>
            ))}
            {!contacts.length && (
              <p className="text-muted-foreground text-xs leading-6">
                {t(
                  "Other readers will appear here when they join MYTHORA.",
                  "Les autres lecteurs apparaîtront ici lorsqu’ils rejoindront MYTHORA.",
                )}
              </p>
            )}
          </aside>
          <div className="chat-body">
            {reader ? (
              <>
                <h2 className="text-2xl border-b pb-4">
                  {contacts.find((p) => p.id === reader)?.display_name ?? t("Reader", "Lecteur")}
                </h2>
                <div className="chat-messages">
                  {messages
                    .filter(
                      (m) =>
                        (m.sender_id === reader && m.recipient_id === user.id) ||
                        (m.sender_id === user.id && m.recipient_id === reader),
                    )
                    .map((m) => (
                      <div
                        key={m.id}
                        className={`chat-bubble ${m.sender_id === user.id ? "mine" : ""}`}
                      >
                        {m.body}
                        <small>{new Date(m.created_at).toLocaleString()}</small>
                      </div>
                    ))}
                </div>
                <form className="flex gap-3" onSubmit={(e) => void send(e)}>
                  <input
                    required
                    maxLength={5000}
                    value={body}
                    onChange={(e) => setBody(e.target.value)}
                    aria-label={t("Write a message", "Écrire un message")}
                    placeholder={t("Write your letter…", "Écrivez votre lettre…")}
                  />
                  <Button
                    type="submit"
                    disabled={busy || !body.trim()}
                    aria-label={t("Send message", "Envoyer le message")}
                  >
                    <Send />
                  </Button>
                </form>
              </>
            ) : (
              <div className="empty-state">
                <Mail size={38} />
                <h3 className="text-3xl">
                  {t("Begin a conversation", "Commencez une conversation")}
                </h3>
                <p>
                  {t(
                    "Choose a reader to send your first letter.",
                    "Choisissez un lecteur pour envoyer votre première lettre.",
                  )}
                </p>
              </div>
            )}
          </div>
        </div>
      )}
    </main>
  );
}
export function ProfilePage({ readerId }: { readerId?: string }) {
  const { t, user, reading, refresh, language } = useUniverse();
  const { data } = useSuspenseQuery(universeOptions);
  const id = readerId ?? user?.id;
  const profile = data.profiles.find((p) => p.id === id);
  const own = id === user?.id;
  const [edit, setEdit] = useState(false);
  const [busy, setBusy] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!user) return;
    const f = new FormData(e.currentTarget);
    setBusy(true);
    try {
      const avatar_url = file ? await uploadImage(file, user.id) : profile?.avatar_url;
      const r = await supabase
        .from("profiles")
        .update({
          display_name: String(f.get("name")).trim(),
          bio: String(f.get("bio")).trim(),
          favorite_genres: f.getAll("genres").map(String),
          ...(avatar_url ? { avatar_url } : {}),
        })
        .eq("id", user.id);
      if (r.error) throw r.error;
      setEdit(false);
      await refresh();
      toast.success(t("Your profile is updated.", "Votre profil est à jour."));
    } catch (e) {
      toast.error(e instanceof Error ? e.message : String(e));
    } finally {
      setBusy(false);
    }
  };
  const { data: requests = [] } = useQuery({
    queryKey: ["private", "requests", user?.id],
    enabled: !!user && own,
    queryFn: async () => {
      const r = await supabase
        .from("exchange_requests")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(100);
      if (r.error) throw r.error;
      return r.data;
    },
  });
  return (
    <main className="page-content">
      <PageHeading
        title={profile?.display_name ?? t("My reading universe", "Mon univers de lecture")}
        subtitle={
          profile?.bio ||
          t(
            "A life told in books, stories, and a little magic.",
            "Une vie faite de livres, d’histoires et d’un peu de magie.",
          )
        }
      >
        <div className="avatar !w-20 !h-20 !text-4xl">
          {profile?.avatar_url ? (
            <ReaderImage path={profile.avatar_url} alt={profile.display_name} />
          ) : (
            (profile?.display_name.charAt(0) ?? "M")
          )}
        </div>
        {own && user && (
          <Button variant="outline" onClick={() => setEdit(!edit)}>
            {t("Edit profile", "Modifier le profil")}
          </Button>
        )}
      </PageHeading>
      {!id ? (
        <SignInPrompt />
      ) : !profile ? (
        <div className="empty-state">{t("Reader not found.", "Lecteur introuvable.")}</div>
      ) : (
        <>
          {edit && (
            <form className="form-stack post-card mb-7" onSubmit={(e) => void submit(e)}>
              <label>
                {t("Display name", "Nom affiché")}
                <input name="name" required maxLength={60} defaultValue={profile.display_name} />
              </label>
              <label>
                {t("Biography", "Biographie")}
                <textarea name="bio" maxLength={1000} defaultValue={profile.bio} />
              </label>
              <div className="flex gap-3 flex-wrap">
                {genres.map((g) => (
                  <label key={g} className="!flex items-center gap-2">
                    <input
                      className="!w-4"
                      type="checkbox"
                      name="genres"
                      value={g}
                      defaultChecked={profile.favorite_genres.includes(g)}
                    />
                    {domainLabel(g, language)}
                  </label>
                ))}
              </div>
              <input
                type="file"
                aria-label={t("Profile picture", "Photo de profil")}
                accept="image/jpeg,image/png,image/webp"
                onChange={(e) => setFile(e.target.files?.[0] ?? null)}
              />
              <Button type="submit" disabled={busy} className="justify-self-start">
                <Check />
                {t("Save profile", "Enregistrer le profil")}
              </Button>
            </form>
          )}
          <div className="flex gap-6 mb-7 text-muted-foreground">
            <span>
              {data.followers.filter((f) => f.following_id === id).length}{" "}
              {t("followers", "abonnés")}
            </span>
            <span>
              {data.followers.filter((f) => f.user_id === id).length}{" "}
              {t("following", "abonnements")}
            </span>
            {own && (
              <span>
                {reading.filter((r) => r.status === "Finished").length}{" "}
                {t("books finished", "livres terminés")}
              </span>
            )}
          </div>
          <div className="flex gap-2 mb-8">
            {profile.favorite_genres.map((g) => (
              <span key={g} className="genre-pill">
                {domainLabel(g, language)}
              </span>
            ))}
          </div>
          {own && (
            <>
              <h2 className="text-3xl mb-6">
                {t("My reading shelf", "Ma bibliothèque personnelle")}
              </h2>
              {reading.length ? (
                <div className="book-grid mb-10">
                  {reading.map((r) => {
                    const b = data.books.find((b) => b.id === r.book_id);
                    return b ? (
                      <div key={r.book_id}>
                        <BookCard book={b} />
                        <span className="genre-pill inline-block mt-3">
                          {domainLabel(r.status, language)}
                        </span>
                      </div>
                    ) : null;
                  })}
                </div>
              ) : (
                <p className="text-muted-foreground mb-8">
                  {t(
                    "Your shelf is waiting for its first story.",
                    "Votre bibliothèque attend sa première histoire.",
                  )}{" "}
                  <Link to="/library" className="text-gold">
                    {t("Explore books", "Explorer les livres")} →
                  </Link>
                </p>
              )}
            </>
          )}
          <h2 className="text-3xl mb-6">{t("Publications", "Publications")}</h2>
          <div className="feed-list">
            {data.posts
              .filter((p) => p.user_id === id)
              .map((p) => (
                <PostCard key={p.id} post={p} />
              ))}
          </div>
          <h2 className="text-3xl my-8">{t("Listed books", "Livres proposés")}</h2>
          {data.listings
            .filter((l) => l.user_id === id)
            .map((l) => (
              <div key={l.id} className="notification">
                <span>{l.title}</span>
                <span>{domainLabel(l.status, language)}</span>
                <Link to="/marketplace" className="text-gold">
                  {t("View listing", "Voir l’annonce")} →
                </Link>
              </div>
            ))}
          {own && requests.length > 0 && (
            <>
              <h2 className="text-3xl my-8">{t("Book exchange requests", "Demandes d’échange")}</h2>
              {requests.map((r) => {
                const listing = data.listings.find((l) => l.id === r.listing_id);
                return (
                  <div key={r.id} className="notification">
                    <div>
                      {listing?.title}
                      <small className="block text-muted-foreground mt-2">
                        {domainLabel(r.status, language)}
                      </small>
                    </div>
                    {listing?.user_id === user?.id && r.status === "Pending" && (
                      <div className="flex gap-3">
                        {["Accepted", "Declined"].map((s) => (
                          <Button
                            key={s}
                            size="sm"
                            variant={s === "Accepted" ? "default" : "outline"}
                            onClick={async () => {
                              if (!listing) return;
                              const result = await supabase
                                .from("exchange_requests")
                                .update({ status: s })
                                .eq("id", r.id);
                              if (result.error) {
                                toast.error(result.error.message);
                                return;
                              }
                              if (s === "Accepted") {
                                const result = await supabase
                                  .from("listings")
                                  .update({ status: "Reserved" })
                                  .eq("id", listing.id);
                                if (result.error) toast.error(result.error.message);
                              }
                              await refresh();
                            }}
                          >
                            {t(s, s === "Accepted" ? "Accepter" : "Refuser")}
                          </Button>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
            </>
          )}
        </>
      )}
    </main>
  );
}
export function NotificationsPage() {
  const { t, user, refresh } = useUniverse();
  const { data = [] } = useQuery({
    queryKey: ["private", "notifications", user?.id],
    enabled: !!user,
    refetchInterval: user ? 10000 : false,
    queryFn: async () => {
      const r = await supabase
        .from("notifications")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(100);
      if (r.error) throw r.error;
      return r.data;
    },
  });
  return (
    <main className="page-content">
      <PageHeading
        title={t("Echoes in your universe", "Les échos de votre univers")}
        subtitle={t(
          "The little moments that connect your story to someone else’s.",
          "Ces petits instants qui relient votre histoire à celle d’un autre.",
        )}
      />
      {!user ? (
        <SignInPrompt />
      ) : data.length ? (
        data.map((n) => (
          <div key={n.id} className="notification">
            <Bell size={18} className="text-gold" />
            <div className="flex-1">
              <p>
                {t(
                  n.body,
                  {
                    messages: "Vous avez un nouveau message",
                    followers: "Un lecteur vous suit",
                    likes: "Un lecteur a aimé votre publication",
                    comments: "Un lecteur a commenté votre publication",
                    exchange_requests: "Une nouvelle demande de livre",
                  }[n.kind] ?? "Une nouvelle activité dans votre univers",
                )}
              </p>
              <small className="text-muted-foreground">
                {new Date(n.created_at).toLocaleString()}
              </small>
            </div>
            <Button
              variant="ghost"
              size="icon"
              disabled={n.read}
              aria-label={t("Mark as read", "Marquer comme lu")}
              onClick={async () => {
                const r = await supabase
                  .from("notifications")
                  .update({ read: true })
                  .eq("id", n.id);
                if (r.error) toast.error(r.error.message);
                else await refresh();
              }}
            >
              <Check />
            </Button>
          </div>
        ))
      ) : (
        <div className="empty-state">
          <Bell size={35} />
          <h3 className="text-3xl">{t("A quiet moment", "Un moment de calme")}</h3>
          <p>
            {t(
              "Your notifications will appear here as your story unfolds.",
              "Vos notifications apparaîtront ici au fil de votre histoire.",
            )}
          </p>
        </div>
      )}
    </main>
  );
}
