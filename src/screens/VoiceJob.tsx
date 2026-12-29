import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { findIssues } from "../clash";
import { listenOnce, prepareSpeech, speak, stopListening, stopSpeaking } from "../speech";
import { useStore } from "../store";
import { isStop } from "../voiceParse";
import { freshTalkJob, replyTo } from "../voiceTalk";
import type { Job } from "../model";

type Phase = "idle" | "speaking" | "listening";
type ChatLine = { who: "manager" | "you"; text: string };

export function VoiceJob() {
  const navigate = useNavigate();
  const { clients, jobs, saveJob } = useStore();
  const [draft, setDraft] = useState<Job>(() => freshTalkJob());
  const [phase, setPhase] = useState<Phase>("idle");
  const [chat, setChat] = useState<ChatLine[]>([]);
  const [typed, setTyped] = useState("");
  const [error, setError] = useState("");
  const stopped = useRef(false);
  const typedWait = useRef<((value: string) => void) | null>(null);
  const draftRef = useRef(draft);
  const talking = useRef(false);
  draftRef.current = draft;

  useEffect(() => {
    return () => {
      stopped.current = true;
      stopSpeaking();
      void stopListening();
      typedWait.current?.("");
    };
  }, []);

  function addLine(who: ChatLine["who"], text: string) {
    setChat((current) => [...current, { who, text }]);
  }

  async function say(text: string) {
    if (stopped.current) return;
    setPhase("speaking");
    addLine("manager", text);
    await speak(text);
    await new Promise((resolve) => window.setTimeout(resolve, 400));
  }

  async function hear(): Promise<string> {
    if (stopped.current) return "";
    setPhase("listening");
    const typed = new Promise<string>((resolve) => {
      typedWait.current = resolve;
    });
    try {
      const spoken = listenOnce().catch((reason: unknown) => {
        const message = reason instanceof Error ? reason.message : "I could not hear you.";
        setError(message);
        return "";
      });
      const answer = (await Promise.race([spoken, typed])).trim();
      typedWait.current = null;
      await stopListening();
      if (answer) {
        setError("");
        addLine("you", answer);
      }
      return answer;
    } catch {
      typedWait.current = null;
      return "";
    }
  }

  async function run() {
    if (talking.current) return;
    talking.current = true;
    stopped.current = false;
    setError("");
    const problem = await prepareSpeech();
    if (problem) {
      setError(problem);
      setPhase("idle");
      talking.current = false;
      return;
    }

    await say("Hi. Tell me about the job in your own words. You can say the contractor, address, visit, parts, hours, and anything else. I'll fill it in and talk it back.");

    while (!stopped.current) {
      const heard = await hear();
      if (stopped.current) break;
      if (!heard) {
        await say("I didn't hear you. Go ahead when you're ready.");
        continue;
      }
      if (isStop(heard)) {
        await say("Okay, I've stopped. Nothing new was saved.");
        break;
      }
      const result = replyTo(heard, draftRef.current, clients);
      draftRef.current = result.job;
      setDraft(result.job);
      if (result.save) {
        const clashes = findIssues(result.job, jobs).overlaps;
        if (clashes.length > 0) {
          await say("That time overlaps another job. I've still saved it, so check the diary.");
        } else {
          await say(result.say);
        }
        saveJob({ ...result.job, postcode: result.job.postcode.toUpperCase() });
        navigate(`/job/${result.job.id}`);
        break;
      }
      await say(result.say);
    }

    talking.current = false;
    setPhase("idle");
  }

  function stopTalk() {
    stopped.current = true;
    talking.current = false;
    stopSpeaking();
    void stopListening();
    typedWait.current?.("");
    setPhase("idle");
  }

  return (
    <div className="stack">
      <p className="lede">Talk normally. I listen, fill the job, and answer you.</p>
      <section className="card chat">
        <p className="hint">{phase === "listening" ? "Listening" : phase === "speaking" ? "Speaking" : "Ready"}</p>
        {chat.length === 0 ? <p>Tap start, then just tell me about the job.</p> : null}
        {chat.map((item, index) => (
          <p key={`${item.who}-${index}`} className={item.who === "you" ? "chat-you" : "chat-manager"}>
            <span>{item.who === "you" ? "You" : "Manager"}</span>
            {item.text}
          </p>
        ))}
      </section>
      {error ? <p className="banner">{error}</p> : null}
      <div className="split">
        <button type="button" className="btn btn-gold" onClick={() => void run()} disabled={phase !== "idle"}>
          Start talking
        </button>
        <button type="button" className="btn btn-ghost" onClick={stopTalk}>
          Stop
        </button>
      </div>
      <label className="field">
        <span>Or type what you want to say</span>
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
        Send
      </button>
      <Link className="btn btn-ghost" to="/job/new">
        Open the form instead
      </Link>
    </div>
  );
}
