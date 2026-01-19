import { db } from "./firebase";
import { addDoc, collection } from "firebase/firestore";

export default function OpportunityForm({ user }) {
  if (!user) return <p>Please login to post an opportunity.</p>;

  const submit = async (e) => {
    e.preventDefault();
    try {
      await addDoc(collection(db, "opportunities"), {
        title: e.target.title.value,
        skills: e.target.skills.value.split(",").map(s => s.trim()),
        location: e.target.location.value,
        postedBy: user.displayName || user.uid,
        createdAt: new Date()
      });
      alert("Opportunity Added ✅");
      e.target.reset(); // Clear form
    } catch (err) {
      console.error(err);
      alert("Error adding opportunity ❌");
    }
  };

  return (
    <form onSubmit={submit} style={{ marginTop: 20 }}>
      <h3>Post an Opportunity</h3>
      <input name="title" placeholder="Internship Title" required style={{ display: "block", marginBottom: 10 }} />
      <input name="skills" placeholder="Required Skills (comma separated)" required style={{ display: "block", marginBottom: 10 }} />
      <input name="location" placeholder="Location" required style={{ display: "block", marginBottom: 10 }} />
      <button type="submit">Post Opportunity</button>
    </form>
  );
}
