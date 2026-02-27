import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { apiFetch } from "../services/api";

export default function MovieDetail() {
  const { imdbID } = useParams();
  const navigate = useNavigate();

  const [movie, setMovie] = useState(null);
  const [loading, setLoading] = useState(true);
  const [movieError, setMovieError] = useState("");

  // favorite state
  const [favDoc, setFavDoc] = useState(null);
  const [favLoading, setFavLoading] = useState(true);
  const [favSaving, setFavSaving] = useState(false);
  const [favError, setFavError] = useState("");

  // review state
  const [reviews, setReviews] = useState([]);
  const [revLoading, setRevLoading] = useState(true);
  const [revError, setRevError] = useState("");

  // ================================
  // 1️⃣ Fetch movie detail from OMDb
  // ================================
  useEffect(() => {
    async function fetchDetail() {
      setLoading(true);
      setMovieError("");
      try {
        const res = await fetch(
          `https://www.omdbapi.com/?apikey=${import.meta.env.VITE_OMDB_KEY}&i=${imdbID}&plot=full`,
        );
        const data = await res.json();

        if (data.Response === "False") {
          setMovie(null);
          setMovieError(data?.Error || "Movie not found");
        } else {
          setMovie(data);
        }
      } catch (err) {
        console.error(err);
        setMovie(null);
        setMovieError("Failed to load movie details");
      } finally {
        setLoading(false);
      }
    }

    fetchDetail();
  }, [imdbID]);

  // ================================
  // 2️⃣ Check if already in favorites
  // ================================
  useEffect(() => {
    async function checkFav() {
      setFavLoading(true);
      setFavError("");
      try {
        const data = await apiFetch("/api/favorites");
        const found = Array.isArray(data)
          ? data.find((f) => f.imdbID === imdbID)
          : null;

        setFavDoc(found || null);
      } catch (err) {
        console.error(err);
        // kalau user belum login / token invalid, biarkan favDoc null
        setFavDoc(null);
      } finally {
        setFavLoading(false);
      }
    }

    checkFav();
  }, [imdbID]);

  // ================================
  // 3️⃣ Load reviews for this movie
  // ================================
  useEffect(() => {
    async function loadReviews() {
      setRevLoading(true);
      setRevError("");
      setReviews([]);

      try {
        const data = await apiFetch(`/api/reviews/movie/${imdbID}`);
        setReviews(Array.isArray(data) ? data : []);
      } catch (err) {
        console.error(err);
        setReviews([]);
        setRevError("Failed to load reviews");
      } finally {
        setRevLoading(false);
      }
    }

    loadReviews();
  }, [imdbID]);

  const isFav = !!favDoc;
  const favBtnDisabled = favLoading || favSaving;

  // ================================
  // Add to favorites
  // ================================
  const handleAdd = async () => {
    if (!movie?.imdbID || favBtnDisabled) return;

    setFavSaving(true);
    setFavError("");

    try {
      const data = await apiFetch("/api/favorites", {
        method: "POST",
        body: JSON.stringify({
          imdbID: movie.imdbID,
          title: movie.Title,
          year: movie.Year,
          poster: movie.Poster,
        }),
      });

      setFavDoc(data);
    } catch (err) {
      console.error(err);
      const msg =
        err?.data?.message || err?.message || "Failed to add to favorites";
      setFavError(msg);
    } finally {
      setFavSaving(false);
    }
  };

  // ================================
  // Remove from favorites
  // ================================
  const handleRemove = async () => {
    if (!favDoc?._id || favBtnDisabled) return;

    setFavSaving(true);
    setFavError("");

    try {
      await apiFetch(`/api/favorites/${favDoc._id}`, {
        method: "DELETE",
      });

      setFavDoc(null);
    } catch (err) {
      console.error(err);
      const msg =
        err?.data?.message || err?.message || "Failed to remove favorite";
      setFavError(msg);
    } finally {
      setFavSaving(false);
    }
  };

  // ================================
  // Render
  // ================================
  if (loading) return <p style={{ padding: 12 }}>Loading movie...</p>;
  if (!movie) {
    return (
      <div style={{ padding: 12 }}>
        <p role="alert" style={{ color: "crimson" }}>
          {movieError || "No movie found"}
        </p>
        <button onClick={() => navigate(-1)} style={{ marginTop: 8 }}>
          Go Back
        </button>
      </div>
    );
  }

  return (
    <div style={{ padding: 16, maxWidth: 720 }}>
      <h2>{movie.Title}</h2>

      <img
        src={movie.Poster !== "N/A" ? movie.Poster : "/placeholder.svg"}
        alt={movie.Title}
        style={{ maxWidth: 250, marginBottom: 16 }}
        onError={(e) => {
          e.currentTarget.src = "/placeholder.svg";
          e.currentTarget.onerror = null;
        }}
      />

      <p>{movie.Plot}</p>

      <div style={{ marginBottom: 10 }}>
        <button
          onClick={isFav ? handleRemove : handleAdd}
          disabled={favBtnDisabled}
        >
          {favLoading
            ? "Checking..."
            : favSaving
              ? "Saving..."
              : isFav
                ? "Remove from Favorites"
                : "Add to Favorites"}
        </button>

        <button
          onClick={() => navigate("/favourites")}
          style={{ marginLeft: 8 }}
        >
          View Favourites
        </button>
      </div>

      {favError && (
        <p role="alert" style={{ color: "crimson", marginTop: 0 }}>
          {favError}
        </p>
      )}

      {/* ============================= */}
      {/* Reviews Section */}
      {/* ============================= */}
      <h3>Reviews</h3>

      {revLoading ? (
        <p>Loading reviews...</p>
      ) : revError ? (
        <p role="alert" style={{ color: "crimson" }}>
          {revError}
        </p>
      ) : reviews.length === 0 ? (
        <p>No reviews yet.</p>
      ) : (
        <ul>
          {reviews.map((r) => (
            <li key={r._id} style={{ marginBottom: 12 }}>
              <strong>⭐ {r.rating}</strong>

              {r.user?.username ? (
                <span> — {r.user.username}</span>
              ) : r.user?.name ? (
                <span> — {r.user.name}</span>
              ) : null}

              <p style={{ margin: 4 }}>{r.reviewText}</p>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
