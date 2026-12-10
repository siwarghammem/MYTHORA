import { createFileRoute } from "@tanstack/react-router";
import { ProfilePage } from "@/components/reader-pages";
import { universeOptions } from "@/lib/universe.functions";
import { metadata } from "@/lib/mythora";
export const Route = createFileRoute("/profile")({
  head: () =>
    metadata(
      "My reading universe",
      "Your favorite books, reading shelf, biography, and publications.",
    ),
  loader: ({ context }) => context.queryClient.ensureQueryData(universeOptions),
  component: ProfilePage,
});
