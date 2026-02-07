import { useEffect, useState } from "react";
import { Routes, Route, Navigate, Link } from "react-router-dom";
import { loadPublicCoursePage } from "../features/content/publicPageService";
import UnitsList from "../features/content/UnitsList";
import DecksList from "../features/content/DecksList";
import Flashcards from "../features/content/Flashcards";

export default function App() {
  const [status, setStatus] = useState("Loading...");
  const [data, setData] = useState(null);

  useEffect(() => {
    loadPublicCoursePage("osu-asl-1101")
      .then((res) => {
        if (!res) {
          setStatus("Not found ❌");
          return;
        }
        setData(res);
        setStatus("Loaded ✅");
      })
      .catch((e) => {
        console.error(e);
        setStatus("Failed ❌ (check console)");
      });
  }, []);

  return (
    <div style={{ padding: 24 }}>
      <h1>SignStudy</h1>
      <p>{status}</p>

      {data && (
        <>
          <h2>{data.page.title}</h2>
          <p>{data.course.title}</p>

          <h3>Units</h3>
          <ul>
            {data.units.map((u) => (
              <li key={u.id}>
                {u.order}. {u.title}
              </li>
            ))}
          </ul>
        </>
      )}

      <hr style={{ margin: "24px 0" }} />

      <p>
        <Link to="/flashcards" style={{ color: "#1E3A8A", fontWeight: 600 }}>
          → Flashcards (units → decks → cards)
        </Link>
      </p>

      <Routes>
        <Route path="/flashcards" element={<Navigate to="/flashcards/course/asl1101" replace />} />
        <Route path="/flashcards/course/:courseId" element={<UnitsList />} />
        <Route path="/flashcards/course/:courseId/unit/:unitId" element={<DecksList />} />
        <Route path="/flashcards/course/:courseId/unit/:unitId/deck/:deckId" element={<Flashcards />} />
      </Routes>
    </div>
  );
}
