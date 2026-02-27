const BASE = "http://localhost:5000/api/favorites";

export async function getFavorites() {
  const res = await fetch(BASE);
  if (!res.ok) throw new Error("Failed to load favorites");
  return res.json();
}

export async function addFavorite(movie) {
  const res = await fetch(BASE, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(movie),
  });

  // kalau sudah ada (duplicate imdbID)
  if (res.status === 400) {
    const data = await res.json().catch(() => ({}));
    throw new Error(data.message || "Already in favorites");
  }

  if (!res.ok) throw new Error("Failed to add favorite");
  return res.json();
}

export async function deleteFavorite(imdbID) {
  const res = await fetch(`${BASE}/${imdbID}`, { method: "DELETE" });
  if (!res.ok) throw new Error("Failed to delete favorite");
  return res.json();
}
