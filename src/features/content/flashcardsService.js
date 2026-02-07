import { db } from "../../lib/firebase/db";
import { doc, getDoc, collection, getDocs, orderBy, query, where } from "firebase/firestore";

// Matches your Firestore: orgs/{orgId}/courses/{courseId}/units/{unitId}/decks/{deckId}/cards
const DEFAULT_ORG_ID = import.meta.env.VITE_DEFAULT_ORG_ID ?? "osu";

/**
 * Fetch published units for a course (for hierarchy: units → decks → cards).
 * Path: orgs/{orgId}/courses/{courseId}/units
 */
export async function getUnits(courseId, orgId = DEFAULT_ORG_ID) {
  const unitsRef = collection(db, "orgs", orgId, "courses", courseId, "units");
  try {
    const q = query(unitsRef, where("published", "==", true), orderBy("order", "asc"));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
  } catch (e) {
    const snap = await getDocs(unitsRef);
    return snap.docs
      .map((d) => ({ id: d.id, ...d.data() }))
      .filter((u) => u.published !== false)
      .sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
  }
}

/**
 * Fetch published decks for a unit.
 * Path: orgs/{orgId}/courses/{courseId}/units/{unitId}/decks
 */
export async function getDecks(courseId, unitId, orgId = DEFAULT_ORG_ID) {
  const decksRef = collection(db, "orgs", orgId, "courses", courseId, "units", unitId, "decks");
  try {
    const q = query(decksRef, where("published", "==", true), orderBy("order", "asc"));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
  } catch (e) {
    const snap = await getDocs(decksRef);
    return snap.docs
      .map((d) => ({ id: d.id, ...d.data() }))
      .filter((d) => d.published !== false)
      .sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
  }
}

/**
 * Fetch all published cards for a deck from Firestore.
 * Path: orgs/{orgId}/courses/{courseId}/units/{unitId}/decks/{deckId}/cards
 * Card fields: english, gloss, order, published, videoId
 */
export async function getDeckCards({ courseId, unitId, deckId, orgId = DEFAULT_ORG_ID }) {
  const cardsRef = collection(
    db,
    "orgs",
    orgId,
    "courses",
    courseId,
    "units",
    unitId,
    "decks",
    deckId,
    "cards"
  );
  try {
    const q = query(
      cardsRef,
      where("published", "==", true),
      orderBy("order", "asc")
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
  } catch (e) {
    // If composite index (published + order) doesn't exist, fetch all and filter/sort in memory
    const snap = await getDocs(cardsRef);
    const cards = snap.docs
      .map((d) => ({ id: d.id, ...d.data() }))
      .filter((c) => c.published !== false)
      .sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
    return cards;
  }
}

/**
 * Fetch a video by ID from Firestore.
 * Your videos are in the top-level "videos" collection (e.g. videos/different_basic).
 */
export async function getVideoById(videoId) {
  if (!videoId) return null;
  const videoRef = doc(db, "videos", videoId);
  const snap = await getDoc(videoRef);
  if (!snap.exists()) return null;
  return { id: snap.id, ...snap.data() };
}
