import cover0 from "@/assets/cover-0.asset.json";
import cover1 from "@/assets/cover-1.asset.json";
import cover2 from "@/assets/cover-2.asset.json";
import cover3 from "@/assets/cover-3.asset.json";
import cover4 from "@/assets/cover-4.asset.json";
import cover5 from "@/assets/cover-5.asset.json";
import hero from "@/assets/library.asset.json";
import type { Database } from "@/integrations/supabase/types";
export const heroUrl = hero.url;
export const covers = [cover0.url, cover1.url, cover2.url, cover3.url, cover4.url, cover5.url];
export type Book = Database["public"]["Tables"]["books"]["Row"];
export type Post = Database["public"]["Tables"]["posts"]["Row"];
export type Profile = Database["public"]["Tables"]["profiles"]["Row"];
export type Listing = Database["public"]["Tables"]["listings"]["Row"];
export const genres = [
  "Fantasy",
  "Romance",
  "Dark Fantasy",
  "Mystery",
  "Science Fiction",
  "Classics",
];
export const themes = [
  ["fantasy", "Dark Fantasy", "Fantasy sombre"],
  ["romantic", "Romantic Academia", "Academia romantique"],
  ["gothic", "Gothic Victorian", "Gothique victorien"],
  ["forest", "Enchanted Forest", "Forêt enchantée"],
  ["celestial", "Celestial Dreams", "Rêves célestes"],
  ["light", "Light Academia", "Academia lumineuse"],
] as const;
export const genreFR: Record<string, string> = {
  Fantasy: "Fantasy",
  Romance: "Romance",
  "Dark Fantasy": "Fantasy sombre",
  Mystery: "Mystère",
  "Science Fiction": "Science-fiction",
  Classics: "Classiques",
};
const domainFR: Record<string, string> = {
  ...genreFR,
  Available: "Disponible",
  Reserved: "Réservé",
  Sold: "Vendu",
  Borrowed: "Emprunté",
  "Want to Read": "À lire",
  "Currently Reading": "En cours",
  Finished: "Terminé",
  "Like new": "Comme neuf",
  "Very good": "Très bon",
  Good: "Bon",
  Fair: "Correct",
  Pending: "En attente",
  Accepted: "Accepté",
  Declined: "Refusé",
  Sell: "Vente",
  Free: "Don",
  Lend: "Prêt",
};
export function domainLabel(value: string, language: string) {
  return language === "FR" ? (domainFR[value] ?? value) : value;
}
export function filterBooks(
  books: Book[],
  search: string,
  genre: string,
  language: string,
  rating: number,
  sort: string,
) {
  return books
    .filter(
      (b) =>
        (!genre || b.genre === genre) &&
        (!language || b.language === language) &&
        Number(b.rating) >= rating &&
        `${b.title} ${b.author} ${b.description}`.toLowerCase().includes(search.toLowerCase()),
    )
    .sort((a, b) => (sort === "newest" ? b.year - a.year : Number(b.rating) - Number(a.rating)));
}
export function metadata(title: string, description: string, image?: string) {
  return {
    meta: [
      { title: `${title} — MYTHORA` },
      { name: "description", content: description },
      { property: "og:title", content: `${title} — MYTHORA` },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      ...(image
        ? [
            { property: "og:image", content: image },
            { name: "twitter:image", content: image },
          ]
        : []),
    ],
  };
}
