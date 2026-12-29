import { Capacitor } from "@capacitor/core";
import { SpeechRecognition } from "@capacitor-community/speech-recognition";
import { TextToSpeech } from "@capacitor-community/text-to-speech";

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
    if (!available.available) return "This phone cannot listen yet. Check that Google speech recognition is installed.";
    const permission = await SpeechRecognition.requestPermissions();
    if (permission.speechRecognition !== "granted") return "Allow the microphone so I can hear you.";
    return "";
  }
  if (!browserRecognition()) return "This browser cannot listen. Use the Android app, or type instead.";
  return "";
}

export function stopSpeaking(): void {
  window.speechSynthesis?.cancel();
  if (Capacitor.isNativePlatform()) void TextToSpeech.stop().catch(() => undefined);
}

function speakInBrowser(text: string): Promise<void> {
  return new Promise((resolve) => {
    if (!window.speechSynthesis) {
      resolve();
      return;
    }
    window.speechSynthesis.cancel();
    const line = new SpeechSynthesisUtterance(text);
    line.lang = "en-GB";
    line.rate = 0.96;
    const finish = () => resolve();
    line.onend = finish;
    line.onerror = finish;
    window.setTimeout(finish, Math.min(20000, 1200 + text.length * 70));
    window.speechSynthesis.speak(line);
  });
}

export async function speak(text: string): Promise<void> {
  if (Capacitor.isNativePlatform()) {
    try {
      await TextToSpeech.speak({
        text,
        lang: "en-GB",
        rate: 1,
        pitch: 1,
        volume: 1,
        category: "playback",
      });
      return;
    } catch {
      // Fall back to the browser voice if the phone voice fails.
    }
  }
  await speakInBrowser(text);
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

async function nativeListen(popup: boolean): Promise<string> {
  const result = await SpeechRecognition.start({
    language: "en-GB",
    maxResults: 5,
    partialResults: false,
    popup,
    prompt: "Tell me about the job",
  });
  return result.matches?.[0]?.trim() ?? "";
}

export async function listenOnce(): Promise<string> {
  if (Capacitor.isNativePlatform()) {
    try {
      const heard = await nativeListen(false);
      if (heard) return heard;
    } catch {
      // Silent listening failed, so use the phone speech screen.
    }
    return nativeListen(true);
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
