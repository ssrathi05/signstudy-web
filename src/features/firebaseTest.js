import { db } from "../lib/firebase/db";

import { doc, getDoc } from "firebase/firestore";

export async function testFirestoreConnection() {
  
  const ref = doc(db, "_meta", "ping");
  const snap = await getDoc(ref);
  return snap.exists() ? snap.data() : null;
}
