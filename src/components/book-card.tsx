import { Link } from "@tanstack/react-router";
import { Star } from "lucide-react";
import { covers, genreFR, type Book } from "@/lib/mythora";
import { useUniverse } from "./universe-provider";
export function BookCover({ book }: { book: Pick<Book, "title" | "author" | "cover_index"> }) {
  return (
    <div className="book-cover">
      <img
        src={covers[book.cover_index] ?? covers[0]}
        alt={`${book.title} — ${book.author}`}
        loading="lazy"
      />
      <div className="cover-type">
        {book.title}
        <small>{book.author}</small>
      </div>
    </div>
  );
}
export function BookCard({ book }: { book: Book }) {
  const { language } = useUniverse();
  return (
    <article>
      <Link to="/books/$bookId" params={{ bookId: book.id }}>
        <BookCover book={book} />
        <div className="book-info">
          <h3>{book.title}</h3>
          <p>{book.author}</p>
          <div className="book-meta">
            <span className="flex items-center gap-1">
              <Star size={10} fill="currentColor" />
              {Number(book.rating).toFixed(1)}
            </span>
            <span className="genre-pill">
              {language === "FR" ? genreFR[book.genre] : book.genre}
            </span>
          </div>
        </div>
      </Link>
    </article>
  );
}
