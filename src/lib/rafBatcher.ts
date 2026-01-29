export type RafSubscriber = (deltaMs: number) => void;

const subscribers = new Set<RafSubscriber>();
let rafId: number | null = null;
let lastTime = 0;

const tick = (time: number) => {
  if (lastTime === 0) {
    lastTime = time;
  }
  const delta = time - lastTime;
  lastTime = time;

  subscribers.forEach((callback) => {
    callback(delta);
  });

  if (subscribers.size > 0) {
    rafId = requestAnimationFrame(tick);
  } else {
    rafId = null;
    lastTime = 0;
  }
};

export const subscribeToRaf = (callback: RafSubscriber) => {
  subscribers.add(callback);

  if (rafId === null) {
    rafId = requestAnimationFrame(tick);
  }

  return () => {
    subscribers.delete(callback);
    if (subscribers.size === 0 && rafId !== null) {
      cancelAnimationFrame(rafId);
      rafId = null;
      lastTime = 0;
    }
  };
};

const writeQueue = new Set<() => void>();
let writeId: number | null = null;

const flushWrites = () => {
  writeQueue.forEach((fn) => fn());
  writeQueue.clear();
  writeId = null;
};

export const scheduleRafWrite = (fn: () => void) => {
  writeQueue.add(fn);
  if (writeId === null) {
    writeId = requestAnimationFrame(flushWrites);
  }
};
