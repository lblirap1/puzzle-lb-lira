import {clientDB as db} from "@/config/firebase.client";
import { doc, getDoc, setDoc } from "firebase/firestore";

export const fetchUserStatistics = async (userId: string) => {
  const docRef = doc(db, "users", userId);
  const docSnap = await getDoc(docRef);
  if (docSnap.exists()) {
    return docSnap.data().statistics;
  }
  return null;
};

export const saveUserStatistics = async (userId: string, statistics: any) => {
  const docRef = doc(db, "users", userId);
  await setDoc(docRef, { statistics }, { merge: true });
};