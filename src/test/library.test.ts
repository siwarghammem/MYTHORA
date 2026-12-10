import { describe, expect, it } from "vitest";
import { filterBooks, type Book } from "@/lib/mythora";

const books: Book[] = [
  {
    id: "fourth-wing",
    title: "Fourth Wing",
    author: "Rebecca Yarros",
    genre: "Fantasy",
    language: "EN",
    rating: 4.8,
    year: 2023,
    description: "Dragon riders at a war college",
    cover_index: 1,
    created_at: "2026-12-10",
  },
  {
    id: "dune",
    title: "Dune",
    author: "Frank Herbert",
    genre: "Science Fiction",
    language: "EN",
    rating: 4.6,
    year: 1965,
    description: "A desert planet",
    cover_index: 5,
    created_at: "2026-12-10",
  },
  {
    id: "pride-fr",
    title: "Orgueil et Préjugés",
    author: "Jane Austen",
    genre: "Classics",
    language: "FR",
    rating: 4.4,
    year: 1813,
    description: "Une romance classique",
    cover_index: 0,
    created_at: "2026-12-10",
  },
];
describe("Book discovery", () => {
  it("searches by title", () =>
    expect(filterBooks(books, "fourth", "", "", 0, "popular").map((b) => b.id)).toEqual([
      "fourth-wing",
    ]));
  it("searches by author", () =>
    expect(filterBooks(books, "HERBERT", "", "", 0, "popular").map((b) => b.id)).toEqual(["dune"]));
  it("searches description keywords", () =>
    expect(filterBooks(books, "dragon", "", "", 0, "popular").map((b) => b.id)).toEqual([
      "fourth-wing",
    ]));
  it("filters a genre", () =>
    expect(filterBooks(books, "", "Science Fiction", "", 0, "popular").map((b) => b.id)).toEqual([
      "dune",
    ]));
  it("filters French books", () =>
    expect(filterBooks(books, "", "", "FR", 0, "popular").map((b) => b.id)).toEqual(["pride-fr"]));
  it("filters by minimum rating", () =>
    expect(filterBooks(books, "", "", "", 4.5, "rating").map((b) => b.id)).toEqual([
      "fourth-wing",
      "dune",
    ]));
  it("sorts newest publication first", () =>
    expect(filterBooks(books, "", "", "", 0, "newest").map((b) => b.year)).toEqual([
      2023, 1965, 1813,
    ]));
});
