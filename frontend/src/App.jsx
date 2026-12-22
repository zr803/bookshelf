import { useState } from "react";

const API_URL = "http://localhost:8000";

export default function App() {
  const [query, setQuery] = useState("");
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSearch(e) {
    e.preventDefault();
    if (!query.trim()) return;
    setLoading(true);
    setError("");
    try {
      const res = await fetch(`${API_URL}/search?q=${encodeURIComponent(query)}`);
      if (!res.ok) throw new Error("Search failed");
      setBooks(await res.json());
    } catch {
      setError("Couldn't search for books. Try again in a moment.");
      setBooks([]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <main style={{ maxWidth: 700, margin: "0 auto", padding: 24 }}>
      <h1>Book Recommender</h1>
      <form onSubmit={handleSearch}>
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search by title or author"
          style={{ width: "70%", padding: 8 }}
        />
        <button type="submit" style={{ padding: 8 }}>Search</button>
      </form>

      {loading && <p>Searching...</p>}
      {error && <p style={{ color: "crimson" }}>{error}</p>}

      <ul style={{ listStyle: "none", padding: 0 }}>
        {books.map((book) => (
          <li key={book.id} style={{ display: "flex", gap: 12, margin: "16px 0" }}>
            {book.cover_url ? (
              <img src={book.cover_url} alt="" width={60} />
            ) : (
              <div style={{ width: 60, height: 90, background: "#ddd" }} />
            )}
            <div>
              <strong>{book.title}</strong>
              <div>{book.author}</div>
              {book.year && <small>First published {book.year}</small>}
            </div>
          </li>
        ))}
      </ul>
    </main>
  );
}