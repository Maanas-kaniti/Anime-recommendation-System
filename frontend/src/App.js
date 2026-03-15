import React, { useState, useEffect } from "react";
import axios from "axios";
import AnimeCard from "./components/AnimeCard";
import "./App.css";

const API_BASE = "http://localhost:5000";
const ANIMES_PER_PAGE = 24;

function App() {
  const [searchTerm, setSearchTerm] = useState("");
  const [recommendations, setRecommendations] = useState([]);
  const [animeTitles, setAnimeTitles] = useState([]);
  const [browseAnime, setBrowseAnime] = useState([]);
  const [totalAnime, setTotalAnime] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const [browseLoading, setBrowseLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showRecommendations, setShowRecommendations] = useState(false);
  const [filters, setFilters] = useState({
    ratings: [],
    genres: [],
    types: [],
    subdub: [],
  });
  const [activeFilter, setActiveFilter] = useState({
    rating: "",
    genre: "",
    type: "",
    subdub: "",
  });

  const handleSearch = async (title) => {
    const query = (title ?? searchTerm).trim();
    if (!query) {
      setError("Please enter an anime title.");
      return;
    }
    setSearchTerm(query);
    setLoading(true);
    setError(null);
    setRecommendations([]);
    setShowRecommendations(true);
    try {
      const response = await axios.get(
        `${API_BASE}/api/recommend?title=${encodeURIComponent(query)}`
      );
      if (response.data && Array.isArray(response.data)) {
        setRecommendations(response.data);
      } else if (response.data?.error) {
        setError(response.data.error);
        setRecommendations([]);
      } else {
        setRecommendations([]);
      }
    } catch (err) {
      const msg = err.response?.data?.error || err.message || "Failed to fetch recommendations. Please try again.";
      setError(msg);
      setRecommendations([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    axios
      .get(`${API_BASE}/api/animes/titles`)
      .then((res) => {
        if (Array.isArray(res.data)) setAnimeTitles(res.data);
      })
      .catch((e) => console.error("Failed to fetch anime titles", e));
  }, []);

  useEffect(() => {
    axios
      .get(`${API_BASE}/api/animes/filters`)
      .then((res) => {
        if (res.data && typeof res.data === "object") {
          setFilters({
            ratings: res.data.ratings || [],
            genres: res.data.genres || [],
            types: res.data.types || [],
            subdub: res.data.subdub || [],
          });
        }
      })
      .catch((e) => console.error("Failed to fetch filters", e));
  }, []);

  useEffect(() => {
    setBrowseLoading(true);
    const params = new URLSearchParams({
      page: String(currentPage),
      limit: String(ANIMES_PER_PAGE),
    });
    if (activeFilter.rating) params.set("rating", activeFilter.rating);
    if (activeFilter.genre) params.set("genre", activeFilter.genre);
    if (activeFilter.type) params.set("type", activeFilter.type);
    if (activeFilter.subdub) params.set("subdub", activeFilter.subdub);
    axios
      .get(`${API_BASE}/api/animes?${params.toString()}`)
      .then((res) => {
        if (res.data?.animes) {
          setBrowseAnime(res.data.animes);
          setTotalAnime(res.data.total ?? 0);
        }
      })
      .catch((e) => {
        console.error("Failed to fetch anime page", e);
        setBrowseAnime([]);
      })
      .finally(() => setBrowseLoading(false));
  }, [currentPage, activeFilter.rating, activeFilter.genre, activeFilter.type, activeFilter.subdub]);

  const handleFilterChange = (key, value) => {
    setActiveFilter((prev) => ({ ...prev, [key]: value }));
    setCurrentPage(1);
  };

  const clearFilters = () => {
    setActiveFilter({ rating: "", genre: "", type: "", subdub: "" });
    setCurrentPage(1);
  };

  const hasActiveFilters =
    activeFilter.rating || activeFilter.genre || activeFilter.type || activeFilter.subdub;

  return (
    <div className="app crunchy-theme">
      <header className="header">
        <div className="header-inner">
          <h1 className="logo">AnimeHub</h1>
          <div className="search-box">
            <input
              list="anime-list"
              type="text"
              placeholder="Search an anime to get recommendations..."
              value={searchTerm}
              onChange={(e) => {
                setSearchTerm(e.target.value);
                setError(null);
              }}
              onKeyDown={(e) => e.key === "Enter" && handleSearch()}
              className="search-input"
            />
            <datalist id="anime-list">
              {animeTitles.map((title) => (
                <option key={title} value={title} />
              ))}
            </datalist>
            <button
              type="button"
              onClick={() => handleSearch()}
              className="search-btn"
              disabled={loading}
            >
              {loading ? "Searching…" : "Search"}
            </button>
          </div>
        </div>
      </header>

      <main className="main">
        {error && (
          <div className="banner error-banner">
            {error}
          </div>
        )}

        {showRecommendations && (recommendations.length > 0 || loading) && (
          <section className="section recommendations-section">
            <h2 className="section-title">
              {loading ? "Finding recommendations…" : "Recommended for you"}
            </h2>
            {!loading && recommendations.length > 0 && (
              <div className="anime-grid">
                {recommendations.map((anime, index) => (
                  <AnimeCard
                    key={anime._id || `${anime.title}-${index}`}
                    anime={anime}
                    showScore
                  />
                ))}
              </div>
            )}
          </section>
        )}

        <section className="section browse-section">
          <h2 className="section-title">
            Browse all anime
            {totalAnime > 0 && (
              <span className="section-count"> ({totalAnime.toLocaleString()} total)</span>
            )}
          </h2>

          <div className="filter-bar">
            <div className="filter-group">
              <label htmlFor="filter-rating">Rating</label>
              <select
                id="filter-rating"
                className="filter-select"
                value={activeFilter.rating}
                onChange={(e) => handleFilterChange("rating", e.target.value)}
              >
                <option value="">All</option>
                {filters.ratings.map((r) => (
                  <option key={r} value={r}>
                    {r}
                  </option>
                ))}
              </select>
            </div>
            <div className="filter-group">
              <label htmlFor="filter-genre">Genre</label>
              <select
                id="filter-genre"
                className="filter-select"
                value={activeFilter.genre}
                onChange={(e) => handleFilterChange("genre", e.target.value)}
              >
                <option value="">All</option>
                {filters.genres.map((g) => (
                  <option key={g} value={g}>
                    {g}
                  </option>
                ))}
              </select>
            </div>
            <div className="filter-group">
              <label htmlFor="filter-type">Type</label>
              <select
                id="filter-type"
                className="filter-select"
                value={activeFilter.type}
                onChange={(e) => handleFilterChange("type", e.target.value)}
              >
                <option value="">All</option>
                {filters.types.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>
            {filters.subdub.length > 0 && (
              <div className="filter-group">
                <label htmlFor="filter-subdub">Sub / Dub</label>
                <select
                  id="filter-subdub"
                  className="filter-select"
                  value={activeFilter.subdub}
                  onChange={(e) => handleFilterChange("subdub", e.target.value)}
                >
                  <option value="">All</option>
                  {filters.subdub.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>
            )}
            {hasActiveFilters && (
              <button type="button" className="filter-clear-btn" onClick={clearFilters}>
                Clear filters
              </button>
            )}
          </div>

          {browseLoading ? (
            <div className="browse-loading">Loading…</div>
          ) : (
            <>
              <div className="anime-grid">
                {browseAnime.map((anime) => (
                  <AnimeCard
                    key={anime._id || anime.title}
                    anime={anime}
                    showScore={false}
                  />
                ))}
              </div>
              {totalAnime > ANIMES_PER_PAGE && (
                <div className="pagination">
                  <button
                    type="button"
                    className="pagination-btn"
                    disabled={currentPage <= 1 || browseLoading}
                    onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                  >
                    Previous
                  </button>
                  <span className="pagination-info">
                    Page {currentPage} of {Math.ceil(totalAnime / ANIMES_PER_PAGE)}
                  </span>
                  <button
                    type="button"
                    className="pagination-btn"
                    disabled={
                      currentPage >= Math.ceil(totalAnime / ANIMES_PER_PAGE) ||
                      browseLoading
                    }
                    onClick={() =>
                      setCurrentPage((p) =>
                        Math.min(Math.ceil(totalAnime / ANIMES_PER_PAGE), p + 1)
                      )
                    }
                  >
                    Next
                  </button>
                </div>
              )}
            </>
          )}
        </section>
      </main>
    </div>
  );
}

export default App;
