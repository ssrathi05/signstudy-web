import { db } from "../../lib/firebase/db";
import { doc, getDoc, collection, getDocs, orderBy, query, where } from "firebase/firestore";

function parseCoursePath(coursePath) {
  const parts = coursePath.split("/");
  if (parts.length !== 4 || parts[0] !== "orgs" || parts[2] !== "courses") {
    throw new Error("Invalid coursePath. Expected: orgs/{orgId}/courses/{courseId}");
  }
  return { orgId: parts[1], courseId: parts[3] };
}

export async function loadPublicCoursePage(pageId) {
  const pageSnap = await getDoc(doc(db, "publicPages", pageId));
  if (!pageSnap.exists()) return null;

  const page = { id: pageSnap.id, ...pageSnap.data() };

  const { orgId, courseId } = parseCoursePath(page.coursePath);

  const courseSnap = await getDoc(doc(db, "orgs", orgId, "courses", courseId));
  if (!courseSnap.exists()) return null;

  const course = { id: courseSnap.id, ...courseSnap.data() };

  const unitsRef = collection(db, "orgs", orgId, "courses", courseId, "units");
  const unitsQ = query(unitsRef, where("published", "==", true), orderBy("order"));
  const unitsSnap = await getDocs(unitsQ);

  const units = unitsSnap.docs.map((d) => ({ id: d.id, ...d.data() }));

  return { page, orgId, courseId, course, units };
}
