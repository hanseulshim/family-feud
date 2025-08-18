// Simple SFX helper (native Audio)
// Public assets live under public/sfx

let muted = false;
export const isMuted = () => muted;
export const setMuted = (m: boolean) => {
  muted = m;
  if (theme) theme.muted = muted;
  if (!muted && themeWanted) playTheme();
};
export const toggleMute = () => setMuted(!muted);

const makePlayer = (path: string) => () => {
  if (muted) return;
  try {
    const a = new Audio(path); // clone each time for overlap safety
    a.muted = muted;
    a.currentTime = 0;
    a.play().catch(() => {});
  } catch {
    // ignore
  }
};

export const playStrike = makePlayer("/sfx/ff-strike.wav");
export const playReveal = makePlayer("/sfx/ff-clang.wav");

// Future examples:
// export const playAward = makePlayer('/sfx/ff-award.wav');

let theme: HTMLAudioElement | null = null;
let themeWanted = false;

const ensureTheme = () => {
  if (!theme) {
    theme = new Audio("/sfx/ff-theme.mp3");
    theme.loop = true;
    theme.volume = 0.4;
  }
  return theme;
};

export const playTheme = () => {
  themeWanted = true;
  const a = ensureTheme();
  a.muted = muted;
  if (a.paused && !muted) a.play().catch(() => {});
};

export const pauseTheme = () => {
  themeWanted = false;
  theme?.pause();
};

export const resumeThemeIfWanted = () => {
  if (themeWanted) playTheme();
};

export const stopTheme = () => {
  themeWanted = false;
  if (theme) {
    theme.pause();
    theme.currentTime = 0;
  }
};

// New helpers
export const isThemeEnabled = () => themeWanted;
export const isThemePlaying = () => !!theme && !theme.paused && themeWanted;
export const toggleTheme = () => {
  if (themeWanted) pauseTheme();
  else playTheme();
};
