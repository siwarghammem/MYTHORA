import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";
import { LibraryPage } from "@/components/reader-pages";
import { universeOptions } from "@/lib/universe.functions";
import { metadata } from "@/lib/mythora";
export const Route = createFileRoute("/library")({
  head: () =>
    metadata(
      "The enchanted library",
      "Explore fantasy, romance, mystery, science fiction and classics. Find your next favorite book.",
    ),
  validateSearch: z.object({ genre: z.string().optional() }),
  loader: ({ context }) => context.queryClient.ensureQueryData(universeOptions),
  component: LibraryRoute,
});
function LibraryRoute() {
  const { genre } = Route.useSearch();
  return <LibraryPage initialGenre={genre ?? ""} />;
}
