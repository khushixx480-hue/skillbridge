// Login.jsx
import { GoogleAuthProvider, signInWithPopup } from "firebase/auth";
import { auth } from "./firebase";

export default function Login() {
  const login = async () => {
    try {
      const provider = new GoogleAuthProvider();
      await signInWithPopup(auth, provider);
      alert("Logged in with Google ✅");
    } catch (err) {
      console.error(err);
      alert("Google login failed ❌ " + err.message);
    }
  };

  return <button onClick={login}>Login with Google</button>;
}
