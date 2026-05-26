const STORAGE_KEY = "dockube-learning-state-v1";

export const defaultState = {
  theme: "light",
  mode: "story",
  completedLessons: [],
  quizScores: {},
  xp: 0,
  badges: [],
  revisionCompleted: [],
  xpEvents: []
};

export function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return clone(defaultState);
    return { ...clone(defaultState), ...JSON.parse(raw) };
  } catch (error) {
    console.warn("Could not load learning state.", error);
    return clone(defaultState);
  }
}

export function saveState(state) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

export function resetState() {
  localStorage.removeItem(STORAGE_KEY);
  return clone(defaultState);
}

function clone(value) {
  return JSON.parse(JSON.stringify(value));
}
