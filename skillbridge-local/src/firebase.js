import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey:"AIzaSyCA63MkOqKmY6HnZwIwLQI1XBI_Nb-vcec",
  authDomain: "skillbridge-local-ba607.firebaseapp.com",
  projectId: "skillbridge-local-ba607",
  storageBucket: "skillbridge-local-ba607.appspot.com",
  messagingSenderId: "880352717045",
  appId: "1:880352717045:web:5d9b298d8bdac889263dbc"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app)



