import { createFileRoute } from "@tanstack/react-router";
import { MarketplacePage } from "@/components/reader-pages";
import { universeOptions } from "@/lib/universe.functions";
import { metadata } from "@/lib/mythora";
export const Route = createFileRoute("/marketplace")({
  head: () =>
    metadata("Book exchange & marketplace", "Buy, sell, lend, and give beloved books a new home."),
  loader: ({ context }) => context.queryClient.ensureQueryData(universeOptions),
  component: MarketplacePage,
});
