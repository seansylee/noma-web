import { useState } from "react";
import { resolvePlace } from "../lib/resolvePlace";
import { usePlaces } from "../lib/store";

export function Home() {
  const { places, add, remove } = usePlaces();
  const [input, setInput] = useState("");
  const [error, setError] = useState<string | null>(null);

  async function save() {
    const result = await resolvePlace(input);
    if (result.ok) {
      add(result.place);
      setInput("");
      setError(null);
    } else {
      setError(
        result.reason === "list"
          ? "Lists aren't supported yet. Share a single place."
          : "That doesn't look like a Google Maps place link.",
      );
    }
  }

  return (
    <main>
      <h1>noma</h1>
      <p className="hint">
        In Google Maps, tap Share on a place and paste the link here.
      </p>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          void save();
        }}
      >
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Paste a Google Maps link"
          autoFocus
        />
        <button type="submit" disabled={!input.trim()}>
          Save
        </button>
      </form>
      {error && <p className="error">{error}</p>}

      <ul>
        {places.map((p) => (
          <li key={p.id}>
            <a href={p.url} target="_blank" rel="noreferrer">
              {p.name}
            </a>
            <button className="link" onClick={() => remove(p.id)}>
              Remove
            </button>
          </li>
        ))}
      </ul>
      {places.length === 0 && <p className="hint">Nothing saved yet.</p>}
    </main>
  );
}
