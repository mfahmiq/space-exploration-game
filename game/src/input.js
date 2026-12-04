// Veil Survey — keyboard and mouse, and nothing else. It tracks which keys are
// held, where the mouse is (screen and world coords), and whether the player
// clicked to set a course or right-clicked to scan. The game loop asks it what
// the player wants; it never moves the ship itself.

export function createInput(canvas) {
  const input = {
    keys: new Set(),
    mouse: { x: 0, y: 0, worldX: 0, worldY: 0, down: false },
    // Set true for one frame when the player asks for a scan (Space or right-click).
    scanPressed: false,
    // Set true for one frame when the player presses Enter/Space on a menu.
    confirmPressed: false,
    pausePressed: false,
    restartPressed: false,
    mutePressed: false,
  };

  const KEYMAP = {
    ArrowUp: 'up', KeyW: 'up',
    ArrowDown: 'down', KeyS: 'down',
    ArrowLeft: 'left', KeyA: 'left',
    ArrowRight: 'right', KeyD: 'right',
  };

  window.addEventListener('keydown', (event) => {
    if (event.code === 'Space') {
      input.scanPressed = true;
      input.confirmPressed = true;
      event.preventDefault();
    }
    if (event.code === 'Enter') input.confirmPressed = true;
    if (event.code === 'KeyP') input.pausePressed = true;
    if (event.code === 'KeyR') input.restartPressed = true;
    if (event.code === 'KeyM') input.mutePressed = true;
    const dir = KEYMAP[event.code];
    if (dir) {
      input.keys.add(dir);
      event.preventDefault();
    }
  });
  window.addEventListener('keyup', (event) => {
    const dir = KEYMAP[event.code];
    if (dir) input.keys.delete(dir);
  });
  window.addEventListener('blur', () => input.keys.clear());

  canvas.addEventListener('mousemove', (event) => {
    const rect = canvas.getBoundingClientRect();
    input.mouse.x = event.clientX - rect.left;
    input.mouse.y = event.clientY - rect.top;
  });
  // Left click sets a course waypoint (handled by game.js, which reads mouse).
  canvas.addEventListener('mousedown', (event) => {
    if (event.button === 0) input.mouse.down = true;
    if (event.button === 2) input.scanPressed = true;
  });
  window.addEventListener('mouseup', (event) => {
    if (event.button === 0) input.mouse.down = false;
  });
  canvas.addEventListener('contextmenu', (event) => event.preventDefault());
  return input;
}

/** Thrust vector from the held keys, or null when no key is held. */
export function keyThrust(input) {
  let x = 0;
  let y = 0;
  if (input.keys.has('left')) x -= 1;
  if (input.keys.has('right')) x += 1;
  if (input.keys.has('up')) y -= 1;
  if (input.keys.has('down')) y += 1;
  if (x === 0 && y === 0) return null;
  return { x, y };
}

/** Clear the one-frame presses after the game loop has read them. */
export function clearPresses(input) {
  input.scanPressed = false;
  input.confirmPressed = false;
  input.pausePressed = false;
  input.restartPressed = false;
  input.mutePressed = false;
}
