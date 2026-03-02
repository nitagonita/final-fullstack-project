// src/pages/Results.jsx
import { useEffect, useMemo } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import Section from "../components/Section.jsx";
import MovieGrid from "../components/MovieGrid.jsx";
import SkeletonGrid from "../components/SkeletonGrid.jsx";
import { useLocalStorage } from "../hooks/useLocalStorage.js";
import { useFetch } from "../hooks/useFetch.js";
import { omdbSearch } from "../services/omdb.js";
import { useAuth } from "../context/AuthContext.jsx";

export default function Results() {
  const nav = useNavigate();
  const [params, setParams] = useSearchParams();
  const { user, loadingAuth } = useAuth();

  /**
   * ⚠️ IMPORTANT:
   * Jangan return sebelum hooks.
   * Kita bikin uid "loading" sementara agar hooks selalu kepanggil konsisten.
   */
  const uid = loadingAuth ? "loading" : user?._id || "guest";

  // ✅ per-user key untuk recent searches
  const recentKey = `recent-searches_${uid}`;
  const [recent, setRecent] = useLocalStorage(recentKey, []);

  // ambil query dari URL: /results?q=batman&page=1
  const q = (params.get("q") || "").trim();
  const page = Number(params.get("page") || "1");

  // fetch hanya kalau q ada
  const url = q ? omdbSearch(q, page) : null;
  const { data, loading, error } = useFetch(url, [url]);

  // simpan ke Recent Searches (tunggu auth selesai supaya key tidak jadi guest)
  useEffect(() => {
    if (loadingAuth) return;
    if (!q) return;

    setRecent((prev) => {
      const next = [q, ...prev.filter((x) => x !== q)].slice(0, 10);
      return next;
    });
  }, [loadingAuth, q, setRecent]);

  // bersihkan hasil: buang Poster N/A
  const items = useMemo(() => {
    const list = data?.Search || [];
    return list.filter((m) => m.Poster && m.Poster !== "N/A");
  }, [data]);

  const totalResults = Number(data?.totalResults || 0);
  const totalPages = totalResults ? Math.ceil(totalResults / 10) : 0;

  function goToPage(nextPage) {
    const p = Math.max(1, nextPage);
    setParams({ q, page: String(p) });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  return (
    <section>
      <h1>Results</h1>

      <div style={{ margin: "10px 0 14px", display: "flex", gap: 10 }}>
        <button className="btn" onClick={() => nav("/search")}>
          ← Back to Search
        </button>

        {!!q && (
          <small style={{ opacity: 0.7, alignSelf: "center" }}>
            Query: <strong>{q}</strong> • Page {page}
            {totalPages ? ` / ${totalPages}` : ""}
          </small>
        )}
      </div>

      {/* Kalau user masuk /results tanpa q */}
      {!q ? (
        <p>
          No query. Go to <Link to="/search">Search</Link>.
        </p>
      ) : loading ? (
        <SkeletonGrid />
      ) : error ? (
        <p role="alert">
          Failed to load results{" "}
          <small style={{ opacity: 0.7 }}>
            ({String(error?.message || error)})
          </small>
        </p>
      ) : data?.Response === "False" ? (
        <p>
          No results for <strong>{q}</strong>.{" "}
          <small style={{ opacity: 0.7 }}>{data?.Error}</small>
        </p>
      ) : (
        <>
          <Section
            title={
              <>
                Showing results for: <strong>{q}</strong>
              </>
            }
          >
            <MovieGrid items={items} />
          </Section>

          <div style={{ display: "flex", gap: 10, margin: "16px 0" }}>
            <button
              className="btn"
              disabled={page <= 1}
              onClick={() => goToPage(page - 1)}
            >
              Prev
            </button>

            <button
              className="btn"
              disabled={totalPages ? page >= totalPages : items.length < 10}
              onClick={() => goToPage(page + 1)}
            >
              Next
            </button>
          </div>

          <Section title="Recent Searches">
            {!recent.length ? (
              <p>No recent searches.</p>
            ) : (
              <ul>
                {recent.map((s) => (
                  <li key={s}>
                    <Link to={`/results?q=${encodeURIComponent(s)}&page=1`}>
                      {s}
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </Section>
        </>
      )}
    </section>
  );
}
