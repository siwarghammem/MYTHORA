import { createFileRoute } from "@tanstack/react-router";
import { ProfilePage } from "@/components/reader-pages";
import { universeOptions } from "@/lib/universe.functions";
import { metadata } from "@/lib/mythora";
export const Route = createFileRoute("/readers/$readerId")({
  loader: ({ context }) => context.queryClient.ensureQueryData(universeOptions),
  head: ({ loaderData, params }) => {
    const p = loaderData?.profiles.find((p) => p.id === params.readerId);
    return metadata(
      p?.display_name ?? "Reader profile",
      p?.bio || "Meet a kindred reader in the MYTHORA universe.",
    );
  },
  component: ReaderRoute,
});
function ReaderRoute() {
  const { readerId } = Route.useParams();
  return <ProfilePage readerId={readerId} />;
}
