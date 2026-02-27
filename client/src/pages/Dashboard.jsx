import { useEffect, useState } from "react";
import { apiFetch } from "../services/api";

const MIN_CHARS = 8;

export default function Dashboard() {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [imdbID, setImdbID] = useState("");
  const [rating, setRating] = useState(5);
  const [reviewText, setReviewText] = useState("");
  const [saving, setSaving] = useState(false);

  // autocomplete state
  const [query, setQuery] = useState("");
  const [suggestions, setSuggestions] = useState([]);
  const [suggestLoading, setSuggestLoading] = useState(false);
  const [suggestError, setSuggestError] = useState("");

  // edit state
  const [editingId, setEditingId] = useState(null);
  const [editRating, setEditRating] = useState(5);
  const [editText, setEditText] = useState("");
  const [updating, setUpdating] = useState(false);
  const [deletingId, setDeletingId] = useState(null);

  async function loadReviews() {
    try {
      setError("");
      const data = await apiFetch("/api/reviews");
      setReviews(data);
    } catch (err) {
      setError(err.message || "Failed to load reviews");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadReviews();
  }, []);

  // ==========================
  // AUTOCOMPLETE SEARCH (min 8 chars input)
  // ==========================
  useEffect(() => {
    async function search() {
      setSuggestError("");

      // 1) clean: trim + collapse spaces + remove "(Year)" at end
      const cleaned = query
        .trim()
        .replace(/\s+/g, " ")
        .replace(/\s*\(.*\)\s*$/, "");

      // 2) tetap pakai rule min 8 untuk INPUT user
      if (cleaned.length < MIN_CHARS) {
        setSuggestions([]);
        return;
      }

      // 3) OMDb sering gagal untuk kata kedua yang kepotong:
      //    "batman b" -> kita ubah searchTerm jadi "batman"
      let searchTerm = cleaned;
      const parts = cleaned.split(" ");
      if (parts.length >= 2) {
        const last = parts[parts.length - 1];
        if (last.length < 3) {
          parts.pop();
          searchTerm = parts.join(" ");
        }
      }

      // kalau searchTerm jadi kosong, stop
      if (searchTerm.length < 2) {
        setSuggestions([]);
        return;
      }

      setSuggestLoading(true);

      try {
        const url = `https://www.omdbapi.com/?apikey=${
          import.meta.env.VITE_OMDB_KEY
        }&s=${encodeURIComponent(searchTerm)}&page=1`;

        const res = await fetch(url);
        const data = await res.json();

        if (data.Response === "False") {
          setSuggestions([]);
          setSuggestError(data.Error || "No results");
        } else {
          const arr = Array.isArray(data.Search) ? data.Search : [];
          setSuggestions(arr.slice(0, 8));
          if (arr.length === 0) setSuggestError("No results");
        }
      } catch (err) {
        setSuggestions([]);
        setSuggestError("Network error");
      } finally {
        setSuggestLoading(false);
      }
    }

    const t = setTimeout(search, 350);
    return () => clearTimeout(t);
  }, [query]);

  async function handleCreate(e) {
    e.preventDefault();
    setSaving(true);
    setError("");

    try {
      if (!imdbID) {
        throw new Error("Please choose a movie from suggestions.");
      }

      const omdbRes = await fetch(
        `https://www.omdbapi.com/?apikey=${import.meta.env.VITE_OMDB_KEY}&i=${imdbID}`,
      );
      const omdb = await omdbRes.json();

      if (omdb.Response === "False") {
        throw new Error("Movie not found.");
      }

      await apiFetch("/api/reviews", {
        method: "POST",
        body: JSON.stringify({
          imdbID,
          movieTitle: omdb.Title,
          rating: Number(rating),
          reviewText,
        }),
      });

      setImdbID("");
      setQuery("");
      setSuggestions([]);
      setSuggestError("");
      setRating(5);
      setReviewText("");

      await loadReviews();
    } catch (err) {
      setError(err.message || "Failed to create review");
    } finally {
      setSaving(false);
    }
  }

  function startEdit(r) {
    setEditingId(r._id);
    setEditRating(r.rating);
    setEditText(r.reviewText || "");
  }

  function cancelEdit() {
    setEditingId(null);
    setEditRating(5);
    setEditText("");
  }

  async function saveEdit(id) {
    setUpdating(true);
    setError("");
    try {
      await apiFetch(`/api/reviews/${id}`, {
        method: "PUT",
        body: JSON.stringify({
          rating: Number(editRating),
          reviewText: editText,
        }),
      });
      setEditingId(null);
      await loadReviews();
    } catch (err) {
      setError(err.message || "Failed to update review");
    } finally {
      setUpdating(false);
    }
  }

  async function deleteReview(id) {
    const ok = window.confirm("Delete this review?");
    if (!ok) return;

    setDeletingId(id);
    setError("");
    try {
      await apiFetch(`/api/reviews/${id}`, { method: "DELETE" });
      await loadReviews();
    } catch (err) {
      setError(err.message || "Failed to delete review");
    } finally {
      setDeletingId(null);
    }
  }

  if (loading) return <p style={{ padding: 16 }}>Loading reviews...</p>;

  const cleanedForCount = query
    .trim()
    .replace(/\s+/g, " ")
    .replace(/\s*\(.*\)\s*$/, "");
  const count = cleanedForCount.length;

  return (
    <div style={{ padding: 16, maxWidth: 720 }}>
      <h1>My Reviews</h1>

      {error && <p style={{ color: "crimson" }}>{error}</p>}

      <h2 style={{ marginTop: 24 }}>Add Review</h2>
      <form onSubmit={handleCreate} style={{ marginBottom: 24 }}>
        <div style={{ display: "grid", gap: 10 }}>
          <label>
            Movie:
            <input
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setImdbID(""); // reset pilihan kalau user mengetik ulang
              }}
              placeholder='Type at least 8 chars (contoh: "batman b")'
              required
            />
          </label>

          <p style={{ margin: 0, fontSize: 12, color: "#666" }}>
            Characters: {count}/{MIN_CHARS}
          </p>

          {count > 0 && count < MIN_CHARS && (
            <p style={{ margin: 0, fontSize: 12, color: "#666" }}>
              Type at least {MIN_CHARS} characters to see suggestions.
            </p>
          )}

          {suggestLoading && <p style={{ margin: 0 }}>Searching...</p>}

          {suggestError && (
            <p style={{ margin: 0, fontSize: 12, color: "crimson" }}>
              {suggestError}
            </p>
          )}

          {suggestions.length > 0 && (
            <div
              style={{ border: "1px solid #ddd", padding: 8, borderRadius: 8 }}
            >
              {suggestions.map((m) => (
                <button
                  key={m.imdbID}
                  type="button"
                  onClick={() => {
                    setImdbID(m.imdbID);
                    setQuery(`${m.Title} (${m.Year})`);
                    setSuggestions([]);
                    setSuggestError("");
                  }}
                  style={{
                    display: "block",
                    width: "100%",
                    textAlign: "left",
                    padding: "6px 8px",
                    marginBottom: 4,
                    cursor: "pointer",
                  }}
                >
                  {m.Title} ({m.Year})
                </button>
              ))}
            </div>
          )}

          <label>
            Rating (1–5):
            <select
              value={rating}
              onChange={(e) => setRating(e.target.value)}
              style={{ marginLeft: 8 }}
            >
              {[1, 2, 3, 4, 5].map((n) => (
                <option key={n} value={n}>
                  {n}
                </option>
              ))}
            </select>
          </label>

          <textarea
            value={reviewText}
            onChange={(e) => setReviewText(e.target.value)}
            placeholder="Review text (optional)"
            rows={3}
          />

          <button type="submit" disabled={saving}>
            {saving ? "Saving..." : "Create Review"}
          </button>
        </div>
      </form>

      <h2>Review List</h2>
      {reviews.length === 0 ? (
        <p>No reviews yet.</p>
      ) : (
        <ul style={{ paddingLeft: 18 }}>
          {reviews.map((r) => (
            <li key={r._id} style={{ marginBottom: 16 }}>
              <div style={{ display: "flex", justifyContent: "space-between" }}>
                <div>
                  <strong>{r.movieTitle}</strong> ⭐ {r.rating}
                </div>
                <div style={{ display: "flex", gap: 8 }}>
                  {editingId === r._id ? (
                    <>
                      <button
                        onClick={() => saveEdit(r._id)}
                        disabled={updating}
                        type="button"
                      >
                        {updating ? "Saving..." : "Save"}
                      </button>
                      <button onClick={cancelEdit} type="button">
                        Cancel
                      </button>
                    </>
                  ) : (
                    <>
                      <button onClick={() => startEdit(r)} type="button">
                        Edit
                      </button>
                      <button
                        onClick={() => deleteReview(r._id)}
                        type="button"
                        disabled={deletingId === r._id}
                      >
                        {deletingId === r._id ? "Deleting..." : "Delete"}
                      </button>
                    </>
                  )}
                </div>
              </div>

              {editingId === r._id ? (
                <div style={{ marginTop: 10, display: "grid", gap: 8 }}>
                  <label>
                    Rating:
                    <select
                      value={editRating}
                      onChange={(e) => setEditRating(e.target.value)}
                      style={{ marginLeft: 8 }}
                    >
                      {[1, 2, 3, 4, 5].map((n) => (
                        <option key={n} value={n}>
                          {n}
                        </option>
                      ))}
                    </select>
                  </label>

                  <textarea
                    value={editText}
                    onChange={(e) => setEditText(e.target.value)}
                    rows={3}
                  />
                </div>
              ) : (
                <p style={{ marginTop: 6 }}>{r.reviewText}</p>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
