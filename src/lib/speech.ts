export function speechSupported(): boolean {
  return typeof window !== 'undefined' && 'speechSynthesis' in window;
}

export function recognitionSupported(): boolean {
  return Boolean(window.SpeechRecognition || window.webkitSpeechRecognition);
}

export function pickVoice(langs: string[]): SpeechSynthesisVoice | undefined {
  if (!speechSupported()) return undefined;
  const voices = window.speechSynthesis.getVoices();
  for (const lang of langs) {
    const exact = voices.find((voice) => voice.lang.toLowerCase() === lang.toLowerCase());
    if (exact) return exact;
    const prefix = lang.split('-')[0]?.toLowerCase();
    const partial = voices.find((voice) =>
      voice.lang.toLowerCase().startsWith(prefix ?? ''),
    );
    if (partial) return partial;
  }
  return voices[0];
}

export function speakText(text: string, langs: string[], rate = 1): Promise<void> {
  return new Promise((resolve) => {
    if (!speechSupported() || !text) {
      resolve();
      return;
    }
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    const voice = pickVoice(langs);
    if (voice) {
      utterance.voice = voice;
      utterance.lang = voice.lang;
    } else {
      utterance.lang = langs[0] ?? 'en-US';
    }
    utterance.rate = rate;
    utterance.onend = () => resolve();
    utterance.onerror = () => resolve();
    window.speechSynthesis.speak(utterance);
  });
}

export function playClip(src: string): Promise<void> {
  return new Promise((resolve) => {
    const audio = new Audio(src);
    audio.onended = () => resolve();
    audio.onerror = () => resolve();
    void audio.play().catch(() => resolve());
  });
}

export async function playPronunciation(options: {
  clip?: string;
  speakText?: string;
  langs: string[];
  rate?: number;
}): Promise<void> {
  if (options.clip) {
    await playClip(options.clip);
    return;
  }
  if (options.speakText) {
    await speakText(options.speakText, options.langs, options.rate ?? 1);
  }
}

export function listenOnce(lang: string, timeoutMs = 6000): Promise<string> {
  return new Promise((resolve, reject) => {
    const Ctor = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!Ctor) {
      reject(new Error('Speech recognition is not available in this browser.'));
      return;
    }
    const recognition = new Ctor();
    recognition.lang = lang;
    recognition.interimResults = false;
    recognition.maxAlternatives = 3;
    const timer = window.setTimeout(() => {
      recognition.stop();
      reject(new Error('Listening timed out. Try again.'));
    }, timeoutMs);
    recognition.onresult = (event) => {
      window.clearTimeout(timer);
      const transcript = event.results[0]?.[0]?.transcript ?? '';
      resolve(transcript);
    };
    recognition.onerror = () => {
      window.clearTimeout(timer);
      reject(new Error('Could not hear that clearly. Try again.'));
    };
    recognition.onend = () => window.clearTimeout(timer);
    recognition.start();
  });
}
