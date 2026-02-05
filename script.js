const BINGO_SIZE = 5;
const MAX_BINGO_NUMBER = 75;

let bingoCard = [];
let drawnNumbers = new Set();
let markedCells = new Set();
let isGameOver = false;

const bingoCardElement = document.getElementById('bingoCard');
const newGameBtn = document.getElementById('newGameBtn');
const callNumberBtn = document.getElementById('callNumberBtn');
const calledNumberDisplay = document.getElementById('calledNumber');
const messageElement = document.getElementById('message');

newGameBtn.addEventListener('click', startNewGame);
callNumberBtn.addEventListener('click', callNumber);

function startNewGame() {
    bingoCard = [];
    drawnNumbers.clear();
    markedCells.clear();
    isGameOver = false;
    messageElement.textContent = '';
    calledNumberDisplay.textContent = '--';
    generateBingoCard();
    renderBingoCard();
    callNumberBtn.disabled = false;
}

function generateBingoCard() {
    const numbers = Array.from({ length: MAX_BINGO_NUMBER }, (_, i) => i + 1);
    shuffleArray(numbers);

    let k = 0;
    for (let i = 0; i < BINGO_SIZE; i++) {
        bingoCard[i] = [];
        for (let j = 0; j < BINGO_SIZE; j++) {
            if (i === Math.floor(BINGO_SIZE / 2) && j === Math.floor(BINGO_SIZE / 2)) {
                bingoCard[i][j] = 'FREE'; // Center is a free space
            } else {
                bingoCard[i][j] = numbers[k++];
            }
        }
    }
}

function renderBingoCard() {
    bingoCardElement.innerHTML = '';
    for (let i = 0; i < BINGO_SIZE; i++) {
        for (let j = 0; j < BINGO_SIZE; j++) {
            const cell = document.createElement('div');
            cell.classList.add('cell');
            cell.textContent = bingoCard[i][j];
            cell.dataset.row = i;
            cell.dataset.col = j;
            if (bingoCard[i][j] === 'FREE') {
                cell.classList.add('marked');
                markedCells.add(`${i}-${j}`);
            }
            cell.addEventListener('click', () => markCell(cell, i, j));
            bingoCardElement.appendChild(cell);
        }
    }
}

function callNumber() {
    if (isGameOver) return;

    let number;
    do {
        number = Math.floor(Math.random() * MAX_BINGO_NUMBER) + 1;
    } while (drawnNumbers.has(number) && drawnNumbers.size < MAX_BINGO_NUMBER);

    if (drawnNumbers.size === MAX_BINGO_NUMBER) {
        messageElement.textContent = 'All numbers have been called!';
        callNumberBtn.disabled = true;
        return;
    }

    drawnNumbers.add(number);
    calledNumberDisplay.textContent = number;
    markNumberOnCard(number);
    checkForBingo();
}

function markNumberOnCard(number) {
    const cells = document.querySelectorAll('.cell');
    cells.forEach(cell => {
        if (cell.textContent == number && !cell.classList.contains('marked')) {
            cell.classList.add('marked');
            markedCells.add(`${cell.dataset.row}-${cell.dataset.col}`);
        }
    });
}

function markCell(cell, row, col) {
    if (isGameOver) return;

    const cellValue = cell.textContent;
    if (cellValue === 'FREE' || drawnNumbers.has(parseInt(cellValue))) {
        cell.classList.add('marked');
        markedCells.add(`${row}-${col}`);
        checkForBingo();
    } else {
        messageElement.textContent = `Number ${cellValue} has not been called yet!`;
        setTimeout(() => messageElement.textContent = '', 2000);
    }
}

function checkForBingo() {
    const lines = [];

    // Check rows
    for (let i = 0; i < BINGO_SIZE; i++) {
        lines.push(Array.from({ length: BINGO_SIZE }, (_, j) => `${i}-${j}`));
    }

    // Check columns
    for (let j = 0; j < BINGO_SIZE; j++) {
        lines.push(Array.from({ length: BINGO_SIZE }, (_, i) => `${i}-${j}`));
    }

    // Check diagonals
    const diag1 = [];
    const diag2 = [];
    for (let i = 0; i < BINGO_SIZE; i++) {
        diag1.push(`${i}-${i}`);
        diag2.push(`${i}-${BINGO_SIZE - 1 - i}`);
    }
    lines.push(diag1);
    lines.push(diag2);

    for (const line of lines) {
        if (line.every(cellId => markedCells.has(cellId))) {
            messageElement.textContent = 'BINGO!';
            isGameOver = true;
            callNumberBtn.disabled = true;
            return;
        }
    }
}

function shuffleArray(array) {
    for (let i = array.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [array[i], array[j]] = [array[j], array[i]];
    }
}

// Initial game setup
startNewGame();
