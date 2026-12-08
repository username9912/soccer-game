// Keyboard + mouse input. Keys are tracked as a live set; the game reads them
// every frame. Clicking the pitch passes toward the clicked point.
import { FIELD } from './config.js';

export function createInput(state, canvas, actions) {
  const keys = new Set();
  const input = {
    keys,
    clickPoint: null,
    // After-touch steering while the ball is in the air: -1, 0 or 1 per axis.
    afterTouch: 0,
    afterTouchX: 0,
  };

  function keyName(e) {
    const k = e.key.toLowerCase();
    if (k === ' ') return 'space';
    if (k === 'shift') return 'shift';
    if (k === 'tab') return 'tab';
    if (k === 'enter') return 'enter';
    return k;
  }

  window.addEventListener('keydown', (e) => {
    const k = keyName(e);
    if (['space', 'tab', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(k)) e.preventDefault();
    if (e.repeat) return;
    keys.add(k);
    state.lastKey = k.toUpperCase();
    if (k === 'enter') actions.onEnter();
    if (k === 'p') actions.onPause();
    if (k === 'm') actions.onMute();
    if (k === 'r') actions.onReplay();
    if (k === 'f') actions.onFullscreen();
    if (k === 'tab') actions.onSwitch();
    if (k === 'x') actions.onPassKey();
  });
  window.addEventListener('keyup', (e) => {
    keys.delete(keyName(e));
  });
  window.addEventListener('blur', () => keys.clear());

  canvas.addEventListener('mousedown', (e) => {
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    const x = (e.clientX - rect.left) * scaleX;
    const y = (e.clientY - rect.top) * scaleY;
    input.clickPoint = { x, y };
    actions.onClick(x, y);
  });

  // Read the movement vector from WASD/arrows, normalised.
  input.moveVector = () => {
    let mx = 0;
    let my = 0;
    if (keys.has('a') || keys.has('arrowleft')) mx -= 1;
    if (keys.has('d') || keys.has('arrowright')) mx += 1;
    if (keys.has('w') || keys.has('arrowup')) my -= 1;
    if (keys.has('s') || keys.has('arrowdown')) my += 1;
    const len = Math.hypot(mx, my) || 1;
    return { x: mx / len, y: my / len, active: mx !== 0 || my !== 0 };
  };

  input.isSprinting = () => keys.has('shift');
  input.isShooting = () => keys.has('space');

  // After-touch is read live each frame from the same keys.
  input.readAfterTouch = () => {
    let ax = 0;
    let ay = 0;
    if (keys.has('a') || keys.has('arrowleft')) ax -= 1;
    if (keys.has('d') || keys.has('arrowright')) ax += 1;
    if (keys.has('w') || keys.has('arrowup')) ay -= 1;
    if (keys.has('s') || keys.has('arrowdown')) ay += 1;
    state.afterTouch = ay;
    state.afterTouchX = ax;
  };

  return input;
}
