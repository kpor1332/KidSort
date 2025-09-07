// Toy Blocks Sorting Game

const gameContainer = document.getElementById('game-container');
const messageElem = document.getElementById('message');
const newGameBtn = document.getElementById('new-game');

// Define the colours used in the toy blocks theme. Feel free to add more!
const COLORS = ['red', 'green', 'blue', 'yellow', 'purple', 'orange'];
const MAX_HEIGHT = 4; // number of blocks per colour and height of each rod

let rods = [];
let selectedRodIndex = null;

/**
 * Generate a new random puzzle configuration. The goal is to distribute all
 * coloured blocks across the rods leaving two rods empty. Each colour will
 * appear exactly MAX_HEIGHT times in total.
 */
function generatePuzzle() {
  rods = [];
  const totalRods = COLORS.length + 2; // provide some empty rods for manoeuvring
  for (let i = 0; i < totalRods; i++) {
    rods.push([]);
  }
  // Create a pool of colour values, each repeated MAX_HEIGHT times
  const coloursPool = [];
  COLORS.forEach(colour => {
    for (let i = 0; i < MAX_HEIGHT; i++) coloursPool.push(colour);
  });
  // Randomly assign colours to rods without exceeding their capacity
  while (coloursPool.length > 0) {
    const colourIndex = Math.floor(Math.random() * coloursPool.length);
    const colour = coloursPool.splice(colourIndex, 1)[0];
    // pick a destination rod that is not full
    let dest = Math.floor(Math.random() * rods.length);
    let attempts = 0;
    while (rods[dest].length >= MAX_HEIGHT && attempts < 50) {
      dest = Math.floor(Math.random() * rods.length);
      attempts++;
    }
    // find the first rod with space if random attempts fail
    if (rods[dest].length >= MAX_HEIGHT) {
      for (let i = 0; i < rods.length; i++) {
        if (rods[i].length < MAX_HEIGHT) {
          dest = i;
          break;
        }
      }
    }
    rods[dest].push(colour);
  }
}

/**
 * Render the current state of the rods to the DOM. This will clear the
 * container and rebuild it from the rods array. Selected rods are highlighted.
 */
function render() {
  gameContainer.innerHTML = '';
  rods.forEach((rod, idx) => {
    const rodElem = document.createElement('div');
    rodElem.classList.add('rod');
    if (selectedRodIndex === idx) {
      rodElem.classList.add('selected');
    }
    rodElem.dataset.index = idx;
    // Build the blocks for this rod
    rod.forEach(colour => {
      const block = document.createElement('div');
      block.classList.add('block', colour);
      // Optionally show the first letter of the colour to aid vision-impaired players
      // block.textContent = colour.charAt(0).toUpperCase();
      rodElem.appendChild(block);
    });
    gameContainer.appendChild(rodElem);
  });
  // Bind click events after rendering to capture the rods
  document.querySelectorAll('.rod').forEach(elem => {
    elem.addEventListener('click', handleRodClick);
  });
}

/**
 * Handle click events on a rod. Allows the player to pick up and place blocks.
 * When a rod is clicked, if nothing is currently selected, the top block is
 * considered “picked up”. Clicking a destination rod attempts to place it.
 * Only matching colours or empty rods can accept a block.
 *
 * @param {MouseEvent} e
 */
function handleRodClick(e) {
  const index = parseInt(e.currentTarget.dataset.index, 10);
  // If no rod is selected yet, attempt to pick up from this rod
  if (selectedRodIndex === null) {
    if (rods[index].length === 0) {
      // nothing to pick up
      return;
    }
    selectedRodIndex = index;
    render();
  } else {
    // If the same rod is clicked again, deselect it
    if (selectedRodIndex === index) {
      selectedRodIndex = null;
      render();
      return;
    }
    // Attempt to move from selected rod to clicked rod
    const fromRod = rods[selectedRodIndex];
    const toRod = rods[index];
    const colour = fromRod[fromRod.length - 1];
    // Validate the move: target must have space and either empty or same colour
    if (toRod.length < MAX_HEIGHT && (toRod.length === 0 || toRod[toRod.length - 1] === colour)) {
      fromRod.pop();
      toRod.push(colour);
      selectedRodIndex = null;
      render();
      // Check for win after each successful move
      if (checkWin()) {
        messageElem.textContent = 'Great job! You sorted all the blocks!';
      } else {
        messageElem.textContent = '';
      }
    } else {
      // invalid move: deselect and re-render
      selectedRodIndex = null;
      render();
    }
  }
}

/**
 * Check whether the current configuration is solved. A solved state means
 * every rod is either empty or filled entirely with blocks of one colour.
 *
 * @returns {boolean}
 */
function checkWin() {
  return rods.every(rod => {
    if (rod.length === 0) return true;
    if (rod.length < MAX_HEIGHT) return false;
    return rod.every(colour => colour === rod[0]);
  });
}

/**
 * Initialise a new game. Clears any messages and selections, generates a
 * fresh puzzle and renders it.
 */
function startGame() {
  messageElem.textContent = '';
  selectedRodIndex = null;
  generatePuzzle();
  render();
}

// Hook up the New Game button
newGameBtn.addEventListener('click', startGame);

// Start the first game when the page loads
startGame();