import { useState } from "react";
import { useNavigate } from "react-router-dom";

export default function Search() {
  const navigate = useNavigate();
  const [query, setQuery] = useState("");

  function go() {
    const q = query.trim();
    console.log("[Search] go()", { q });
    if (!q) return;
    navigate(`/results?q=${encodeURIComponent(q)}&page=1`);
  }

  function handleSubmit(e) {
    e.preventDefault();
    console.log("[Search] submit");
    go();
  }

  return (
    <section style={{ padding: 16 }}>
      <h1>Search Movies</h1>

      <form
        onSubmit={handleSubmit}
        style={{ display: "flex", gap: 10, marginTop: 12 }}
      >
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="e.g. batman"
          autoFocus
          style={{
            flex: 1,
            padding: "12px 14px",
            fontSize: 16,
            color: "#111",
            backgroundColor: "#fff",
            caretColor: "#111",
            border: "1px solid #999",
            borderRadius: 10,
          }}
        />

        <button
          type="submit"
          onClick={go} // fallback kalau submit ke-block
          style={{
            padding: "12px 14px",
            borderRadius: 10,
            border: "1px solid #999",
            background: "#fff",
            cursor: "pointer",
          }}
        >
          Search
        </button>
      </form>

      <p style={{ marginTop: 10, fontSize: 14 }}>
        LIVE: <strong>{query || "(empty)"}</strong>
      </p>
    </section>
  );
}
