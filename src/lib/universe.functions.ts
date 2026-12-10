import { createServerFn } from "@tanstack/react-start";
import { createClient } from "@supabase/supabase-js";
import { queryOptions } from "@tanstack/react-query";
import type { Database } from "@/integrations/supabase/types";
export const getUniverse = createServerFn({ method: "GET" }).handler(async () => {
  const url = process.env["SUPABASE_URL"];
  const key = process.env["SUPABASE_PUBLISHABLE_KEY"];
  if (!url || !key) throw new Error("The library connection is unavailable.");
  const db = createClient<Database>(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
    global: {
      fetch: (input, init) => {
        const h = new Headers(init?.headers);
        if (key.startsWith("sb_") && h.get("Authorization") === `Bearer ${key}`)
          h.delete("Authorization");
        h.set("apikey", key);
        return fetch(input, { ...init, headers: h });
      },
    },
  });
  const [
    books,
    posts,
    listings,
    profiles,
    discussions,
    likes,
    comments,
    reviews,
    followers,
    replies,
  ] = await Promise.all([
    db.from("books").select("*").order("rating", { ascending: false }).limit(100),
    db.from("posts").select("*").order("created_at", { ascending: false }).limit(50),
    db.from("listings").select("*").order("created_at", { ascending: false }).limit(50),
    db.from("profiles").select("*").order("created_at", { ascending: false }).limit(50),
    db.from("discussions").select("*").order("created_at", { ascending: false }).limit(50),
    db.from("likes").select("*").limit(1000),
    db.from("comments").select("*").order("created_at").limit(200),
    db.from("reviews").select("*").order("created_at", { ascending: false }).limit(200),
    db.from("followers").select("*").limit(1000),
    db.from("discussion_replies").select("*").order("created_at").limit(200),
  ]);
  for (const result of [
    books,
    posts,
    listings,
    profiles,
    discussions,
    likes,
    comments,
    reviews,
    followers,
    replies,
  ])
    if (result.error) throw new Error(result.error.message);
  return {
    books: books.data ?? [],
    posts: posts.data ?? [],
    listings: listings.data ?? [],
    profiles: profiles.data ?? [],
    discussions: discussions.data ?? [],
    likes: likes.data ?? [],
    comments: comments.data ?? [],
    reviews: reviews.data ?? [],
    followers: followers.data ?? [],
    replies: replies.data ?? [],
  };
});
export const universeOptions = queryOptions({
  queryKey: ["universe"],
  queryFn: () => getUniverse(),
  staleTime: 30000,
});
