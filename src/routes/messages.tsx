import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";
import { MessagesPage } from "@/components/reader-pages";
import { universeOptions } from "@/lib/universe.functions";
import { metadata } from "@/lib/mythora";
export const Route = createFileRoute("/messages")({
  head: () =>
    metadata(
      "Letters between readers",
      "Private conversations, book exchanges, and new friendships in MYTHORA.",
    ),
  validateSearch: z.object({ reader: z.string().optional() }),
  loader: ({ context }) => context.queryClient.ensureQueryData(universeOptions),
  component: MessagesRoute,
});
function MessagesRoute() {
  const { reader } = Route.useSearch();
  return <MessagesPage initialReader={reader ?? ""} />;
}
