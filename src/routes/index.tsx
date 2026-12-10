import { createFileRoute } from "@tanstack/react-router";
import { HomePage } from "@/components/home-page";
import { universeOptions } from "@/lib/universe.functions";
import { metadata, heroUrl } from "@/lib/mythora";
export const Route = createFileRoute("/")({
  head: () =>
    metadata(
      "The universe of book lovers",
      "Where Every Story Opens a New Universe. Discover extraordinary books, share your reading journey, and find your community.",
      heroUrl,
    ),
  loader: ({ context }) => context.queryClient.ensureQueryData(universeOptions),
  component: HomePage,
});
