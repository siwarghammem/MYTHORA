import { createFileRoute } from "@tanstack/react-router";
import { DiscussionsPage } from "@/components/reader-pages";
import { universeOptions } from "@/lib/universe.functions";
import { metadata } from "@/lib/mythora";
export const Route = createFileRoute("/discussions")({
  head: () =>
    metadata(
      "Reading circles",
      "Conversations about fantasy worlds, beloved authors, and your next read.",
    ),
  loader: ({ context }) => context.queryClient.ensureQueryData(universeOptions),
  component: DiscussionsPage,
});
