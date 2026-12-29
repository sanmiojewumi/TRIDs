import { Capacitor } from "@capacitor/core";
import { SpeechRecognition } from "@capacitor-community/speech-recognition";

type BrowserRecognition = {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  start: () => void;
  stop: () => void;
  onresult: ((event: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onerror: ((event: { error: string }) => void) | null;
  onend: (() => void) | null;
};

function browserRecognition(): BrowserRecognition | null {
  const host = window as Window & {
    SpeechRecognition?: new () => BrowserRecognition;
    webkitSpeechRecognition?: new () => BrowserRecognition;
  };
  const Ctor = host.SpeechRecognition ?? host.webkitSpeechRecognition;
  return Ctor ? new Ctor() : null;
}

export async function prepareSpeech(): Promise<string> {
  if (Capacitor.isNativePlatform()) {
    const available = await SpeechRecognition.available();
    if (!available.available) return "This phone cannot listen. Type the answers instead.";
    const permission = await SpeechRecognition.requestPermissions();
    if (permission.speechRecognition !== "granted") return "Allow the microphone so I can hear you.";
    return "";
  }
  if (!browserRecognition()) return "This browser cannot listen. Use the Android app, or type the answers.";
  return "";
}

export function stopSpeaking(): void {
  window.speechSynthesis?.cancel();
}

export function speak(text: string): Promise<void> {
  return new Promise((resolve) => {
    if (!window.speechSynthesis) {
      resolve();
      return;
    }
    window.speechSynthesis.cancel();
    const line = new SpeechSynthesisUtterance(text);
    line.lang = "en-GB";
    line.rate = 0.95;
    const voice = window.speechSynthesis.getVoices().find((item) => item.lang.toLowerCase().startsWith("en-gb"));
    if (voice) line.voice = voice;
    line.onend = () => resolve();
    line.onerror = () => resolve();
    window.speechSynthesis.speak(line);
  });
}

export async function stopListening(): Promise<void> {
  if (Capacitor.isNativePlatform()) {
    try {
      await SpeechRecognition.stop();
    } catch {
      // Already stopped.
    }
  }
}

export async function listenOnce(): Promise<string> {
  if (Capacitor.isNativePlatform()) {
    const result = await SpeechRecognition.start({
      language: "en-GB",
      maxResults: 5,
      partialResults: false,
      popup: false,
    });
    return result.matches?.[0]?.trim() ?? "";
  }

  const recognition = browserRecognition();
  if (!recognition) throw new Error("Speech recognition is not available");
  return new Promise((resolve, reject) => {
    let heard = "";
    recognition.lang = "en-GB";
    recognition.interimResults = false;
    recognition.maxAlternatives = 3;
    recognition.onresult = (event) => {
      heard = event.results[0]?.[0]?.transcript?.trim() ?? "";
    };
    recognition.onerror = (event) => reject(new Error(event.error));
    recognition.onend = () => resolve(heard);
    recognition.start();
  });
}
