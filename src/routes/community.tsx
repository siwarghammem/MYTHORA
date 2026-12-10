import { createFileRoute } from "@tanstack/react-router";
import { CommunityPage } from "@/components/reader-pages";
import { universeOptions } from "@/lib/universe.functions";
import { metadata } from "@/lib/mythora";
export const Route = createFileRoute("/community")({
  head: () =>
    metadata(
      "The reading room",
      "Share favorite quotes and reading experiences with the MYTHORA community.",
    ),
  loader: ({ context }) => context.queryClient.ensureQueryData(universeOptions),
  component: CommunityPage,
});
