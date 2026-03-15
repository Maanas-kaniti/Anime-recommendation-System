import React, { useState } from "react";

function AnimeCard({ anime, showScore = false }) {
  const title = anime.title || "Unknown";
  const imgUrl = anime.img_url;
  const [imgFailed, setImgFailed] = useState(false);
  const episodes = anime.episodes;
  const description = anime.description || "";
  const genres = Array.isArray(anime.genres) ? anime.genres : [];
  const rating = anime.rating;
  const year = anime.year;
  const similarityScore = anime.similarity_score;

  const descPreview = description.length > 200 ? description.slice(0, 200) + "…" : description;

  const showImg = imgUrl && !imgFailed;
  const sanitizedImgUrl = imgUrl && (imgUrl.startsWith("http://") || imgUrl.startsWith("https://")) ? imgUrl : null;

  return (
    <div className="anime-card">
      <div className="anime-card-poster">
        {showImg && sanitizedImgUrl ? (
          <img
            src={sanitizedImgUrl}
            alt={title}
            loading="lazy"
            referrerPolicy="no-referrer"
            onError={() => setImgFailed(true)}
          />
        ) : (
          <div className="anime-card-placeholder">
            <span>No image</span>
          </div>
        )}
        <div className="anime-card-overlay">
          <h3 className="anime-card-title">{title}</h3>
          {episodes != null && episodes !== "" && (
            <p className="anime-card-episodes">
              <span className="label">Episodes:</span> {episodes}
            </p>
          )}
          {rating && (
            <p className="anime-card-rating">
              <span className="label">Rating:</span> {rating}
            </p>
          )}
          {year && (
            <p className="anime-card-year">
              <span className="label">Year:</span> {year}
            </p>
          )}
          {genres.length > 0 && (
            <p className="anime-card-genres">
              <span className="label">Genres:</span> {genres.slice(0, 4).join(", ")}
            </p>
          )}
          {descPreview && (
            <p className="anime-card-description">{descPreview}</p>
          )}
          {showScore && similarityScore !== undefined && (
            <p className="anime-card-score">Match: {(similarityScore * 100).toFixed(0)}%</p>
          )}
        </div>
      </div>
      <p className="anime-card-label">{title}</p>
    </div>
  );
}

export default AnimeCard;
