// Keyboard and mouse controls: WASD or arrows move, Shift sprints, E gathers,
// Space swings the axe, C opens crafting, 1-8 craft, Q eats, R restarts.
// Clicking starts the game, swings toward the click and gathers up close.

export function createControls(canvas) {
  const input = {
    left: false, right: false, up: false, down: false, sprint: false,
    gatherPressed: false, swingPressed: false, craftPressed: false,
    eatPressed: false, restartPressed: false, confirmPressed: false,
    craftKey: null, clickX: -1, clickY: -1, clicked: false,
  };
  const held = new Set();
  const pressQueue = [];

  window.addEventListener('keydown', (event) => {
    const key = event.key.toLowerCase();
    if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(key)) event.preventDefault();
    if (!held.has(key)) pressQueue.push(key);
    held.add(key);
  });
  window.addEventListener('keyup', (event) => {
    held.delete(event.key.toLowerCase());
  });
  canvas.addEventListener('pointerdown', (event) => {
    const rect = canvas.getBoundingClientRect();
    input.clickX = ((event.clientX - rect.left) / rect.width) * canvas.width;
    input.clickY = ((event.clientY - rect.top) / rect.height) * canvas.height;
    input.clicked = true;
    pressQueue.push('click');
  });

  input.poll = function pollControls() {
    input.left = held.has('a') || held.has('arrowleft');
    input.right = held.has('d') || held.has('arrowright');
    input.up = held.has('w') || held.has('arrowup');
    input.down = held.has('s') || held.has('arrowdown');
    input.sprint = held.has('shift');
    input.gatherPressed = false;
    input.swingPressed = false;
    input.craftPressed = false;
    input.eatPressed = false;
    input.restartPressed = false;
    input.confirmPressed = false;
    input.craftKey = null;
    for (const key of pressQueue.splice(0)) {
      if (key === 'e') input.gatherPressed = true;
      if (key === ' ') input.swingPressed = true;
      if (key === 'c') input.craftPressed = true;
      if (key === 'q') input.eatPressed = true;
      if (key === 'r') input.restartPressed = true;
      if (key === 'enter') input.confirmPressed = true;
      if (key >= '1' && key <= '8') input.craftKey = key;
      if (key === 'click') {
        input.confirmPressed = true;
        input.swingPressed = true;
      }
    }
  };
  input.clearClick = function clearClick() {
    input.clicked = false;
    input.clickX = -1;
    input.clickY = -1;
  };
  return input;
}
