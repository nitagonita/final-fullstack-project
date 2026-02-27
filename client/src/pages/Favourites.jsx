import { Link } from "react-router-dom";
import { useEffect, useState } from "react";
import { apiFetch } from "../services/api";

export default function Favourites() {
  const [favs, setFavs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [removingId, setRemovingId] = useState(null);
  const [removeError, setRemoveError] = useState("");

  async function loadFavs() {
    try {
      setError("");
      setRemoveError("");
      setLoading(true);

      const data = await apiFetch("/api/favorites"); // token otomatis dari apiFetch
      setFavs(Array.isArray(data) ? data : []);
    } catch (e) {
      const msg = e?.data?.message || e?.message || "Failed to load favourites";
      setError(msg);
      setFavs([]);
    } finally {
      setLoading(false);
    }
  }

  async function removeFav(mongoId) {
    if (removingId) return; // prevent spam click while removing one item

    try {
      setRemoveError("");
      setRemovingId(mongoId);

      await apiFetch(`/api/favorites/${mongoId}`, { method: "DELETE" });
      setFavs((prev) => prev.filter((f) => f._id !== mongoId));
    } catch (e) {
      const msg =
        e?.data?.message || e?.message || "Failed to remove favourite";
      setRemoveError(msg);
    } finally {
      setRemovingId(null);
    }
  }

  useEffect(() => {
    loadFavs();
  }, []);

  if (loading) {
    return (
      <section>
        <h1>Favourites</h1>
        <p>Loading...</p>
      </section>
    );
  }

  if (error) {
    return (
      <section>
        <h1>Favourites</h1>
        <p style={{ color: "crimson" }}>{error}</p>
        <button onClick={loadFavs}>Retry</button>
      </section>
    );
  }

  if (!favs.length) {
    return (
      <section>
        <h1>Favourites</h1>
        <p>No favourites yet.</p>
        <p style={{ fontSize: 12, opacity: 0.7 }}>
          Tip: klik “Add to Favorites” di halaman detail lalu kembali ke sini.
        </p>
      </section>
    );
  }

  return (
    <section>
      <h1>Favourites</h1>

      {removeError && (
        <p role="alert" style={{ color: "crimson", marginTop: 0 }}>
          {removeError}
        </p>
      )}

      <ul className="grid">
        {favs.map((m) => (
          <li key={m._id} className="card">
            <Link to={`/movie/${m.imdbID}`}>
              <img
                src={
                  m.poster && m.poster !== "N/A" ? m.poster : "/placeholder.svg"
                }
                alt={m.title}
                loading="lazy"
                onError={(e) => {
                  e.currentTarget.src = "/placeholder.svg";
                  e.currentTarget.onerror = null;
                }}
              />
              <h3>
                {m.title} {m.year ? `(${m.year})` : ""}
              </h3>
            </Link>

            <button
              onClick={() => removeFav(m._id)}
              disabled={removingId === m._id}
            >
              {removingId === m._id ? "Removing..." : "Remove"}
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
