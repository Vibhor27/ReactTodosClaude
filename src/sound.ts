export const SOUND_KEY = 'todo-app.sound';

export function loadSoundOn(): boolean {
  try {
    return localStorage.getItem(SOUND_KEY) !== 'off';
  } catch {
    return true;
  }
}

export function saveSoundOn(on: boolean): void {
  try {
    localStorage.setItem(SOUND_KEY, on ? 'on' : 'off');
  } catch {
    // The choice still applies until the page closes.
  }
}

let context: AudioContext | undefined;

/** Plays a short rising chime. Sound is a bonus, so failures are ignored. */
export function playChime(): void {
  try {
    // Created on first use: browsers only allow sound after a click or key press.
    context ??= new AudioContext();
    void context.resume().catch(() => {});

    const notes = [659.25, 830.61, 987.77]; // E5, G#5, B5
    notes.forEach((frequency, index) => {
      const start = context!.currentTime + index * 0.08;
      const oscillator = context!.createOscillator();
      const gain = context!.createGain();
      oscillator.type = 'sine';
      oscillator.frequency.value = frequency;
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.exponentialRampToValueAtTime(0.15, start + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.4);
      oscillator.connect(gain).connect(context!.destination);
      oscillator.start(start);
      oscillator.stop(start + 0.45);
    });
  } catch {
    // No Web Audio support.
  }
}
