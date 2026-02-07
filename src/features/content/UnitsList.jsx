import React, { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { getUnits } from "./flashcardsService";

const DEFAULT_COURSE_ID = "asl1101";

export default function UnitsList() {
  const { courseId = DEFAULT_COURSE_ID } = useParams();
  const [units, setUnits] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getUnits(courseId)
      .then(setUnits)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [courseId]);

  if (loading) return <div style={{ padding: 24 }}>Loading units…</div>;
  if (!units.length) return <div style={{ padding: 24 }}>No units found.</div>;

  return (
    <div style={{ maxWidth: 640, margin: "0 auto", padding: 24 }}>
      <h2 style={{ marginBottom: 8 }}>Flashcards</h2>
      <p style={{ opacity: 0.8, marginBottom: 24 }}>Choose a unit</p>
      <ul style={{ listStyle: "none", padding: 0, margin: 0 }}>
        {units.map((unit) => (
          <li key={unit.id} style={{ marginBottom: 8 }}>
            <Link
              to={`/flashcards/course/${courseId}/unit/${unit.id}`}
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
              {unit.title ?? unit.id}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
