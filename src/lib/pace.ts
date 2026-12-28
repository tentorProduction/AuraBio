/** Background motion rests while the visitor moves the mouse or scrolls, and plays in full once they stop or leave. */
const REST_MS = 600;
const REST_SPEED = 0.12;
const REST_FRAME_MS = 80; // about 12 frames a second

let movedAt = -Infinity;

if (typeof window !== "undefined") {
  const moved = (e: Event) => {
    if ((e as PointerEvent).pointerType !== "touch") movedAt = performance.now();
  };
  window.addEventListener("pointermove", moved, { passive: true });
  window.addEventListener("wheel", moved, { passive: true });
  document.documentElement.addEventListener("pointerleave", () => { movedAt = -Infinity; });
}

export const visitorIsMoving = () => performance.now() - movedAt < REST_MS;

/** For an animation loop: gives the speed for this frame, or null when the frame can be skipped. */
export function createPacer() {
  let speed = 1;
  let last = 0;
  return (now: number): number | null => {
    const moving = visitorIsMoving();
    if (moving && now - last < REST_FRAME_MS) return null;
    const seconds = Math.min((now - last) / 1000, 0.1);
    last = now;
    speed += ((moving ? REST_SPEED : 1) - speed) * (1 - Math.exp(-seconds / 0.35));
    return speed;
  };
}
