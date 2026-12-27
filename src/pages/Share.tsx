import { useEffect, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { resolvePlace } from "../lib/resolvePlace";
import { usePlaces } from "../lib/store";

/** PWA Web Share Target landing route (see public/manifest.webmanifest). */
export function Share() {
  const [params] = useSearchParams();
  const { add } = usePlaces();
  const [status, setStatus] = useState<"saving" | "saved" | "failed">("saving");
  const [name, setName] = useState("");
  const ran = useRef(false);

  useEffect(() => {
    if (ran.current) return;
    ran.current = true;
    const shared = [params.get("url"), params.get("text"), params.get("title")]
      .filter(Boolean)
      .join("\n");
    void resolvePlace(shared).then((r) => {
      if (r.ok) {
        add(r.place);
        setName(r.place.name);
        setStatus("saved");
      } else {
        setStatus("failed");
      }
    });
  }, [params, add]);

  return (
    <main>
      <h1>noma</h1>
      {status === "saving" && <p className="hint">Saving…</p>}
      {status === "saved" && <p>Saved {name}.</p>}
      {status === "failed" && (
        <p className="error">Couldn't find a Google Maps place in that share.</p>
      )}
      <Link to="/">Back to saved places</Link>
    </main>
  );
}
