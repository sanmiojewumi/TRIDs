import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { findIssues } from "../clash";
import { blankJob, todayISO, uid, type Job, type PartLine, type Status, type VisitKind } from "../model";
import { listenOnce, prepareSpeech, speak, stopListening, stopSpeaking } from "../speech";
import { useStore } from "../store";
import {
  isNo,
  isSkip,
  isStop,
  isYes,
  matchContractor,
  moneyValues,
  parseAddress,
  parseSpokenDate,
  parseSpokenTime,
  parseStatus,
  parseVisit,
  parseWho,
  spellPostcode,
} from "../voiceParse";

type Phase = "idle" | "speaking" | "listening" | "done";

function blankPart(): PartLine {
  return { id: uid(), name: "", marketPrice: "", approvedPrice: "", purchasePrice: "" };
}

export function VoiceJob() {
  const navigate = useNavigate();
  const { clients, jobs, saveJob } = useStore();
  const [draft, setDraft] = useState<Job>(() => blankJob({ date: todayISO(), clientId: "" }));
  const [phase, setPhase] = useState<Phase>("idle");
  const [heard, setHeard] = useState("");
  const [line, setLine] = useState("Tap start. I will ask, listen, and repeat each answer.");
  const [typed, setTyped] = useState("");
  const [error, setError] = useState("");
  const stopped = useRef(false);
  const typedWait = useRef<((value: string) => void) | null>(null);
  const draftRef = useRef(draft);
  draftRef.current = draft;

  useEffect(() => {
    return () => {
      stopped.current = true;
      stopSpeaking();
      void stopListening();
      typedWait.current?.("");
    };
  }, []);

  function patch(next: Partial<Job>) {
    setDraft((current) => {
      const merged = { ...current, ...next };
      draftRef.current = merged;
      return merged;
    });
  }

  async function say(text: string) {
    if (stopped.current) return;
    setPhase("speaking");
    setLine(text);
    await speak(text);
    await new Promise((resolve) => window.setTimeout(resolve, 350));
  }

  async function hear(): Promise<string> {
    if (stopped.current) return "";
    setPhase("listening");
    setHeard("");
    let typedAnswer = "";
    const typed = new Promise<string>((resolve) => {
      typedWait.current = (value) => {
        typedAnswer = value;
        resolve(value);
      };
    });
    try {
      const spoken = listenOnce().catch(() => "");
      const first = await Promise.race([spoken, typed]);
      if (!first.trim() && !typedAnswer) {
        const late = await Promise.race([
          typed,
          new Promise<string>((resolve) => window.setTimeout(() => resolve(""), 8000)),
        ]);
        typedWait.current = null;
        await stopListening();
        setHeard(late.trim());
        return late.trim();
      }
      typedWait.current = null;
      await stopListening();
      setHeard(first.trim());
      return first.trim();
    } catch {
      typedWait.current = null;
      return "";
    }
  }

  async function ask(question: string): Promise<string | null> {
    for (let attempt = 0; attempt < 4; attempt += 1) {
      if (stopped.current) return null;
      await say(attempt === 0 ? question : `I did not catch that. ${question}`);
      const answer = await hear();
      if (stopped.current || isStop(answer)) return null;
      if (answer) return answer;
    }
    return null;
  }

  async function confirm(spoken: string): Promise<boolean | null> {
    for (let attempt = 0; attempt < 3; attempt += 1) {
      const answer = await ask(`I heard ${spoken}. Is that right? Say yes or no.`);
      if (answer == null) return null;
      if (isYes(answer)) return true;
      if (isNo(answer)) return false;
    }
    return false;
  }

  async function run() {
    stopped.current = false;
    setError("");
    setDraft(blankJob({ date: todayISO(), clientId: "" }));
    const problem = await prepareSpeech();
    if (problem) {
      setError(problem);
      setPhase("idle");
      return;
    }

    await say("Trids Manager here. I will fill this job. After each answer I will repeat it. Say yes or no. Say stop to cancel.");

    const clientNames = clients.filter((client) => client.active).map((client) => client.name);
    while (!stopped.current) {
      const answer = await ask(`Which contractor? ${clientNames.join(", ")}.`);
      if (answer == null) return finishStop();
      const name = matchContractor(answer, clientNames);
      if (!name) {
        await say("I do not know that contractor. Say the name again.");
        continue;
      }
      const ok = await confirm(name);
      if (ok == null) return finishStop();
      if (!ok) continue;
      const client = clients.find((item) => item.name === name) ?? clients.find((item) => item.name.toLowerCase() === name.toLowerCase());
      if (client) patch({ clientId: client.id });
      break;
    }

    while (!stopped.current) {
      const answer = await ask("Who is the policyholder, or what is the claim number?");
      if (answer == null) return finishStop();
      const who = parseWho(answer);
      if (!who.policyholder && !who.claimRef) {
        await say("I need a name or a claim number.");
        continue;
      }
      const spoken = [who.policyholder, who.claimRef].filter(Boolean).join(", claim ");
      const ok = await confirm(spoken);
      if (ok == null) return finishStop();
      if (!ok) continue;
      patch(who);
      break;
    }

    while (!stopped.current) {
      const answer = await ask("What is the job address and postcode?");
      if (answer == null) return finishStop();
      const place = parseAddress(answer);
      if (!place.address && !place.postcode) {
        await say("I need the address or the postcode.");
        continue;
      }
      const spoken = [place.address, place.postcode ? `postcode ${spellPostcode(place.postcode)}` : ""].filter(Boolean).join(", ");
      const ok = await confirm(spoken);
      if (ok == null) return finishStop();
      if (!ok) continue;
      patch(place);
      break;
    }

    while (!stopped.current) {
      const answer = await ask("Is this the first visit or callout, the second visit, the third visit, or something else?");
      if (answer == null) return finishStop();
      const visit = parseVisit(answer);
      if (!visit) {
        await say("Say first visit, second visit, third visit, or other.");
        continue;
      }
      const ok = await confirm(visit);
      if (ok == null) return finishStop();
      if (!ok) continue;
      const jobType = visit === "First visit / callout" ? "Callout" : visit === "Other" ? "Other" : "Revisit";
      patch({ visitKind: visit as VisitKind, jobType });
      if (visit === "Other") {
        const note = await ask("What should I write for this visit?");
        if (note == null) return finishStop();
        const noteOk = await confirm(note);
        if (noteOk == null) return finishStop();
        if (noteOk) patch({ visitNote: note });
      }
      break;
    }

    while (!stopped.current) {
      const answer = await ask("What day and time is the visit?");
      if (answer == null) return finishStop();
      const date = parseSpokenDate(answer) || draftRef.current.date;
      const start = parseSpokenTime(answer);
      if (!start) {
        await say("I need a time, such as 9 o'clock or half past 2.");
        continue;
      }
      const ok = await confirm(`${date.split("-").reverse().join("/")} at ${start}`);
      if (ok == null) return finishStop();
      if (!ok) continue;
      patch({ date, start });
      break;
    }

    const parts: PartLine[] = [];
    const wantsParts = await ask("Are any parts needed? Say yes or no.");
    if (wantsParts == null) return finishStop();
    if (isYes(wantsParts) && !isNo(wantsParts)) {
      let more = true;
      while (more && !stopped.current) {
        const name = await ask("What part is needed?");
        if (name == null) return finishStop();
        if (isSkip(name)) break;
        const nameOk = await confirm(name);
        if (nameOk == null) return finishStop();
        if (!nameOk) continue;
        const part = blankPart();
        part.name = name;
        const prices = await ask("Say the market price, the approved price, and the purchase price. Or say skip.");
        if (prices == null) return finishStop();
        if (!isSkip(prices)) {
          const values = moneyValues(prices);
          part.marketPrice = values[0] ?? "";
          part.approvedPrice = values[1] ?? "";
          part.purchasePrice = values[2] ?? "";
          const priceOk = await confirm(
            `market ${part.marketPrice || "blank"}, approved ${part.approvedPrice || "blank"}, purchase ${part.purchasePrice || "blank"}`,
          );
          if (priceOk == null) return finishStop();
          if (!priceOk) {
            part.marketPrice = "";
            part.approvedPrice = "";
            part.purchasePrice = "";
          }
        }
        parts.push(part);
        patch({ parts: [...parts] });
        const again = await ask("Any other part? Say yes or no.");
        if (again == null) return finishStop();
        more = isYes(again) && !isNo(again);
      }
    }

    while (!stopped.current) {
      const answer = await ask("What is the job status? Booked, part ordered or awaiting part, part arrived, or completed.");
      if (answer == null) return finishStop();
      const status = parseStatus(answer);
      if (!status) {
        await say("Say booked, part ordered, part arrived, or completed.");
        continue;
      }
      const ok = await confirm(status);
      if (ok == null) return finishStop();
      if (!ok) continue;
      const partsStatus = status === "Part ordered / awaiting part" ? "Ordered" : status === "Part arrived" ? "Arrived" : parts.length ? "To order" : "Not needed";
      patch({ status: status as Status, partsStatus });
      break;
    }

    const further = await ask("Is a further visit required? Say yes or no.");
    if (further == null) return finishStop();
    patch({ revisit: isYes(further) && !isNo(further), outcome: isYes(further) && !isNo(further) ? "revisit" : draftRef.current.outcome });

    const job = draftRef.current;
    const clientName = clients.find((client) => client.id === job.clientId)?.name ?? "no contractor";
    const summary = [
      clientName,
      job.policyholder || job.claimRef,
      [job.address, job.postcode].filter(Boolean).join(", "),
      job.visitKind,
      `${job.date} at ${job.start}`,
      job.parts.map((part) => part.name).filter(Boolean).join(", ") || "no parts",
      job.status,
      job.revisit ? "further visit required" : "no further visit",
    ].join(". ");
    const clashes = findIssues(job, jobs).overlaps;
    await say(`This is the job. ${summary}.${clashes.length ? " This time overlaps another job." : ""} Shall I save it?`);
    const saveAnswer = await hear();
    if (stopped.current || isStop(saveAnswer) || isNo(saveAnswer)) {
      await say("I have not saved it. You can start again, or open the form.");
      setPhase("idle");
      return;
    }
    if (!isYes(saveAnswer)) {
      await say("I did not hear yes, so I have not saved it.");
      setPhase("idle");
      return;
    }
    if (!job.clientId || (!job.policyholder.trim() && !job.claimRef.trim()) || !job.date || !job.start) {
      await say("Some details are missing, so I have not saved it.");
      setPhase("idle");
      return;
    }
    saveJob({ ...job, postcode: job.postcode.toUpperCase() });
    await say("Saved.");
    setPhase("done");
    navigate(`/job/${job.id}`);
  }

  function finishStop() {
    stopped.current = true;
    stopSpeaking();
    void stopListening();
    setPhase("idle");
    setLine("Stopped. Nothing new was saved.");
  }

  return (
    <div className="stack">
      <p className="lede">Talk, and I will fill the job. I speak back so you can check each answer while you drive.</p>
      <section className="card voice-log">
        <p className="hint">{phase === "listening" ? "Listening" : phase === "speaking" ? "Speaking" : "Ready"}</p>
        <p>{line}</p>
        {heard ? <p className="muted">Heard: {heard}</p> : null}
      </section>
      <section className="card">
        <p className="detail-row"><span>Contractor</span><strong>{clients.find((client) => client.id === draft.clientId)?.name || "—"}</strong></p>
        <p className="detail-row"><span>Policyholder / claim</span><strong>{[draft.policyholder, draft.claimRef].filter(Boolean).join(" · ") || "—"}</strong></p>
        <p className="detail-row"><span>Address</span><strong>{[draft.address, draft.postcode].filter(Boolean).join(", ") || "—"}</strong></p>
        <p className="detail-row"><span>Visit</span><strong>{[draft.visitKind, draft.visitNote].filter(Boolean).join(" · ")}</strong></p>
        <p className="detail-row"><span>When</span><strong>{draft.start ? `${draft.date} ${draft.start}` : "—"}</strong></p>
        <p className="detail-row"><span>Parts</span><strong>{draft.parts.map((part) => part.name).filter(Boolean).join(", ") || "—"}</strong></p>
        <p className="detail-row"><span>Status</span><strong>{draft.status}</strong></p>
        <p className="detail-row"><span>Further visit</span><strong>{draft.revisit ? "Required" : "—"}</strong></p>
      </section>
      {error ? <p className="banner">{error}</p> : null}
      <div className="split">
        <button type="button" className="btn btn-gold" onClick={() => void run()} disabled={phase === "speaking" || phase === "listening"}>
          Start talking
        </button>
        <button type="button" className="btn btn-ghost" onClick={finishStop}>
          Stop
        </button>
      </div>
      <label className="field">
        <span>Or type the answer</span>
        <input
          value={typed}
          onChange={(event) => setTyped(event.target.value)}
          onKeyDown={(event) => {
            if (event.key !== "Enter") return;
            event.preventDefault();
            typedWait.current?.(typed);
            setTyped("");
          }}
        />
      </label>
      <button
        type="button"
        className="btn btn-ghost"
        onClick={() => {
          typedWait.current?.(typed);
          setTyped("");
        }}
      >
        Use typed answer
      </button>
      <Link className="btn btn-ghost" to="/job/new">
        Open the form instead
      </Link>
    </div>
  );
}
