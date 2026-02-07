import React, { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { getDecks } from "./flashcardsService";

export default function DecksList() {
  const { courseId, unitId } = useParams();
  const [decks, setDecks] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!courseId || !unitId) return;
    getDecks(courseId, unitId)
      .then(setDecks)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [courseId, unitId]);

  if (!courseId || !unitId) return <div style={{ padding: 24 }}>Missing unit.</div>;
  if (loading) return <div style={{ padding: 24 }}>Loading decks…</div>;
  if (!decks.length) return <div style={{ padding: 24 }}>No decks in this unit.</div>;

  return (
    <div style={{ maxWidth: 640, margin: "0 auto", padding: 24 }}>
      <Link
        to={`/flashcards/course/${courseId}`}
        style={{ display: "inline-block", marginBottom: 16, color: "#1E3A8A", textDecoration: "underline" }}
      >
        ← Back to units
      </Link>
      <h2 style={{ marginBottom: 8 }}>Decks</h2>
      <p style={{ opacity: 0.8, marginBottom: 24 }}>Choose a deck</p>
      <ul style={{ listStyle: "none", padding: 0, margin: 0 }}>
        {decks.map((deck) => (
          <li key={deck.id} style={{ marginBottom: 8 }}>
            <Link
              to={`/flashcards/course/${courseId}/unit/${unitId}/deck/${deck.id}`}
              style={{
                display: "block",
                padding: "14px 18px",
                borderRadius: 12,
                border: "2px solid #1E3A8A",
                background: "white",
                color: "#1E3A8A",
                fontWeight: 600,
                textDecoration: "none",
              }}
            >
              {deck.title ?? deck.id}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
