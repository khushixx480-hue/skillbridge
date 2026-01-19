import { useEffect, useState } from "react";
import { auth, db } from "./firebase";
import {
  signInAnonymously,
  onAuthStateChanged,
  signOut,
  GoogleAuthProvider,
  signInWithPopup,
} from "firebase/auth";
import {
  collection,
  addDoc,
  getDocs,
  query,
  orderBy,
} from "firebase/firestore";

/* ================= AI MATCHING (LOCAL LOGIC) ================= */
function matchSkills(studentSkills, opportunitySkills) {
  const matched = studentSkills.filter((skill) =>
    opportunitySkills.includes(skill)
  );

  const percentage = Math.round(
    (matched.length / opportunitySkills.length) * 100
  );

  let recommendation = "";
  if (percentage >= 70) recommendation = "🔥 Excellent Match";
  else if (percentage >= 40) recommendation = "✅ Good Match";
  else recommendation = "⚠️ Upskill Recommended";

  return { percentage, matched, recommendation };
}

/* ================= STUDENT PROFILE FORM ================= */
function StudentForm({ user }) {
  const submit = async (e) => {
    e.preventDefault();
    try {
      await addDoc(collection(db, "users", user.uid, "profile"), {
        name: e.target.name.value,
        skills: e.target.skills.value.split(",").map((s) => s.trim()),
        location: e.target.location.value,
        createdAt: new Date(),
      });
      alert("Profile saved ✅");
      e.target.reset();
    } catch {
      alert("Profile save failed ❌");
    }
  };

  return (
    <form onSubmit={submit} style={{ marginTop: 20 }}>
      <input name="name" placeholder="Name" required />
      <br />
      <input name="skills" placeholder="Skills (comma separated)" required />
      <br />
      <input name="location" placeholder="Location" required />
      <br />
      <button type="submit">Save Profile</button>
    </form>
  );
}

/* ================= OPPORTUNITY FORM ================= */
function OpportunityForm({ user }) {
  const submit = async (e) => {
    e.preventDefault();
    try {
      await addDoc(collection(db, "opportunities"), {
        title: e.target.title.value,
        skills: e.target.skills.value.split(",").map((s) => s.trim()),
        location: e.target.location.value,
        postedBy: user.displayName || user.uid,
        createdAt: new Date(),
      });
      alert("Opportunity posted ✅");
      e.target.reset();
    } catch {
      alert("Failed to post ❌");
    }
  };

  return (
    <form onSubmit={submit} style={{ marginTop: 20 }}>
      <input name="title" placeholder="Opportunity Title" required />
      <br />
      <input name="skills" placeholder="Required Skills" required />
      <br />
      <input name="location" placeholder="Location" required />
      <br />
      <button type="submit">Post</button>
    </form>
  );
}

/* ================= MAIN APP ================= */
export default function App() {
  const [user, setUser] = useState(null);
  const [opportunities, setOpportunities] = useState([]);
  const [notes, setNotes] = useState([]);
  const [note, setNote] = useState("");

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (u) => {
      setUser(u);
      if (u) fetchNotes(u);
      fetchOpportunities();
    });
    return () => unsub();
  }, []);

  const loginAnon = async () => {
    await signInAnonymously(auth);
  };

  const loginGoogle = async () => {
    const provider = new GoogleAuthProvider();
    await signInWithPopup(auth, provider);
  };

  const logout = async () => {
    await signOut(auth);
    setNotes([]);
  };

  const saveNote = async () => {
    if (!note.trim()) return;
    await addDoc(collection(db, "users", user.uid, "notes"), {
      text: note,
      createdAt: new Date(),
    });
    setNote("");
    fetchNotes(user);
  };

  const fetchNotes = async (u) => {
    const q = query(
      collection(db, "users", u.uid, "notes"),
      orderBy("createdAt", "desc")
    );
    const snap = await getDocs(q);
    setNotes(snap.docs.map((d) => d.data()));
  };

  const fetchOpportunities = async () => {
    const q = query(
      collection(db, "opportunities"),
      orderBy("createdAt", "desc")
    );
    const snap = await getDocs(q);
    setOpportunities(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
  };

  const handleMatch = async (oppSkills) => {
    const snap = await getDocs(collection(db, "users", user.uid, "profile"));
    if (snap.empty) {
      alert("Complete profile first ⚠️");
      return;
    }
    const studentSkills = snap.docs[0].data().skills;
    const result = matchSkills(studentSkills, oppSkills);

    alert(
      `Match: ${result.percentage}%\nMatched: ${result.matched.join(
        ", "
      )}\n${result.recommendation}`
    );
  };

  return (
    <div style={{ padding: 30, maxWidth: 700, margin: "auto" }}>
      <h1>🔥 SkillBridge – AI Skill Matching</h1>

      {!user ? (
        <>
          <button onClick={loginAnon}>Login Anonymously</button>{" "}
          <button onClick={loginGoogle}>Login with Google</button>
        </>
      ) : (
        <>
          <p>Logged in as: {user.displayName || user.uid}</p>
          <button onClick={logout}>Logout</button>

          <hr />
          <h2>📝 Notes</h2>
          <input
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Type note"
          />
          <button onClick={saveNote}>Save</button>

          <ul>
            {notes.map((n, i) => (
              <li key={i}>{n.text}</li>
            ))}
          </ul>

          <hr />
          <h2>👨‍🎓 Student View</h2>
          <p>Create your profile for AI matching</p>
          <StudentForm user={user} />

          <hr />
          <h2>🏢 Recruiter View (Demo)</h2>
          <p>Post opportunities</p>
          <OpportunityForm user={user} />

          <hr />
          <h2>🤖 AI Skill Matching</h2>
          <ul>
            {opportunities.map((opp) => (
              <li key={opp.id}>
                <b>{opp.title}</b> | {opp.skills.join(", ")} | {opp.location}
                <br />
                <button onClick={() => handleMatch(opp.skills)}>
                  Match Skills 🤖
                </button>
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}

