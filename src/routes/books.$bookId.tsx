import { createFileRoute } from "@tanstack/react-router";
import { BookDetailPage } from "@/components/reader-pages";
import { universeOptions } from "@/lib/universe.functions";
import { metadata, covers } from "@/lib/mythora";
export const Route = createFileRoute("/books/$bookId")({
  loader: ({ context }) => context.queryClient.ensureQueryData(universeOptions),
  head: ({ loaderData, params }) => {
    const book = loaderData?.books.find((b) => b.id === params.bookId);
    return metadata(
      book?.title ?? "Book details",
      book?.description ?? "Discover a new book in the MYTHORA library.",
      book ? covers[book.cover_index] : undefined,
    );
  },
  component: BookRoute,
});
function BookRoute() {
  const { bookId } = Route.useParams();
  return <BookDetailPage bookId={bookId} />;
}
