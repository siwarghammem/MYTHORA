import { createFileRoute } from "@tanstack/react-router";
import { NotificationsPage } from "@/components/reader-pages";
import { universeOptions } from "@/lib/universe.functions";
import { metadata } from "@/lib/mythora";
export const Route = createFileRoute("/notifications")({
  head: () =>
    metadata(
      "Your notifications",
      "Likes, comments, messages, and reader activity in your MYTHORA universe.",
    ),
  loader: ({ context }) => context.queryClient.ensureQueryData(universeOptions),
  component: NotificationsPage,
});
