import React, { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { getDeckCards, getVideoById } from "./flashcardsService";

export default function Flashcards() {
  const { courseId, unitId, deckId } = useParams();

  const [cards, setCards] = useState([]);
  const [index, setIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);

  const [video, setVideo] = useState(null);
  const [loadingCards, setLoadingCards] = useState(true);

  const card = cards[index];

  // 1) Load cards
  useEffect(() => {
    if (!courseId || !unitId || !deckId) return;
    (async () => {
      setLoadingCards(true);
      const data = await getDeckCards({ courseId, unitId, deckId });
      setCards(data);
      setIndex(0);
      setFlipped(false);
      setLoadingCards(false);
    })();
  }, [courseId, unitId, deckId]);

  // 2) Load video for current card
  useEffect(() => {
    (async () => {
      if (!card?.videoId) {
        setVideo(null);
        return;
      }
      const v = await getVideoById(card.videoId);
      if (v?.published === false) setVideo(null);
      else setVideo(v);
    })();
  }, [card?.videoId]);

  function next() {
    setIndex((i) => Math.min(i + 1, cards.length - 1));
    setFlipped(false);
  }

  function prev() {
    setIndex((i) => Math.max(i - 1, 0));
    setFlipped(false);
  }

  if (!courseId || !unitId || !deckId) {
    return (
      <div style={{ padding: 24 }}>
        Missing deck. <Link to="/flashcards">Go to units</Link>
      </div>
    );
  }
  if (loadingCards) return <div style={{ padding: 24 }}>Loading…</div>;
  if (!cards.length) return <div style={{ padding: 24 }}>No cards found.</div>;

  return (
    <div style={{ maxWidth: 820, margin: "0 auto", padding: 24 }}>
      <Link
        to={`/flashcards/course/${courseId}/unit/${unitId}`}
        style={{ display: "inline-block", marginBottom: 12, color: "#1E3A8A", textDecoration: "underline" }}
      >
        ← Back to decks
      </Link>
      {/* Header */}
      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 12 }}>
        <h2 style={{ margin: 0 }}>Flashcards</h2>
        <div style={{ opacity: 0.8 }}>
          {index + 1} / {cards.length}
        </div>
      </div>

      {/* Flashcard: words on one side, video on the other — same 16:9 size, border fully visible */}
      <div
        onClick={() => setFlipped((f) => !f)}
        style={{
          position: "relative",
          width: "100%",
          aspectRatio: "16/9",
          cursor: "pointer",
          perspective: 1000,
          zIndex: 0,
          isolation: "isolate",
        }}
      >
        <div
          style={{
            position: "relative",
            width: "100%",
            height: "100%",
            transformStyle: "preserve-3d",
            transform: flipped ? "rotateY(180deg)" : "rotateY(0deg)",
            transition: "transform 0.5s ease",
          }}
        >
          {/* Front: words — same size as video side, border inside so it’s not clipped */}
          <div
            style={{
              position: "absolute",
              inset: 0,
              boxSizing: "border-box",
              backfaceVisibility: "hidden",
              WebkitBackfaceVisibility: "hidden",
              borderRadius: 16,
              border: "2px solid #1E3A8A",
              background: "white",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              padding: 28,
            }}
          >
            <div style={{ fontSize: 12, opacity: 0.7, marginBottom: 8 }}>ENGLISH</div>
            <div style={{ fontSize: 44, fontWeight: 800 }}>{card.english}</div>
            <div style={{ fontSize: 14, opacity: 0.8, marginTop: 12 }}>GLOSS: {card.gloss}</div>
            <div style={{ fontSize: 13, opacity: 0.5, marginTop: 16 }}>click to see video</div>
          </div>

          {/* Back: video — same size; border inside so it’s not clipped */}
          <div
            style={{
              position: "absolute",
              inset: 0,
              boxSizing: "border-box",
              backfaceVisibility: "hidden",
              WebkitBackfaceVisibility: "hidden",
              transform: "rotateY(180deg)",
              borderRadius: 16,
              border: "2px solid #1E3A8A",
              overflow: "hidden",
              background: "#000",
            }}
          >
            {video?.sourceType === "youtube" && video?.youtubeUrl ? (
              <iframe
                title="ASL video"
                width="100%"
                height="100%"
                style={{ border: 0 }}
                src={`https://www.youtube.com/embed/${extractYouTubeId(video.youtubeUrl)}`}
                allowFullScreen
              />
            ) : (
              <div
                style={{
                  width: "100%",
                  height: "100%",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  color: "rgba(255,255,255,0.7)",
                  fontSize: 16,
                }}
              >
                No video for this card
              </div>
            )}
            <div
              style={{
                position: "absolute",
                bottom: 8,
                left: 0,
                right: 0,
                textAlign: "center",
                fontSize: 12,
                color: "rgba(255,255,255,0.6)",
              }}
            >
              click to see word
            </div>
          </div>
        </div>
      </div>

      {/* Controls */}
      <div style={{ display: "flex", gap: 10, marginTop: 18, position: "relative", zIndex: 1 }}>
        <button
          onClick={prev}
          disabled={index === 0}
          style={btnStyle}
        >
          ← Back
        </button>

        <button
          onClick={() => setFlipped((f) => !f)}
          style={{ ...btnStyle, background: "#1E3A8A", color: "white" }}
        >
          Flip
        </button>

        <button
          onClick={next}
          disabled={index === cards.length - 1}
          style={btnStyle}
        >
          Next →
        </button>
      </div>
    </div>
  );
}

const btnStyle = {
  flex: 1,
  padding: "12px 14px",
  borderRadius: 12,
  border: "2px solid #1E3A8A",
  background: "white",
  fontWeight: 800,
  textDecoration: "underline",
  cursor: "pointer",
};

function extractYouTubeId(url) {
  try {
    const u = new URL(url);
    if (u.hostname.includes("youtu.be")) return u.pathname.replace("/", "");
    if (u.searchParams.get("v")) return u.searchParams.get("v");
    const parts = u.pathname.split("/");
    const embedIndex = parts.findIndex((p) => p === "embed");
    if (embedIndex !== -1 && parts[embedIndex + 1]) return parts[embedIndex + 1];
  } catch { /* empty */ }
  return "";
}
