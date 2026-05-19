const cards = document.querySelectorAll('.pokemon-card');

let firstCard = undefined;
let secondCard = undefined;
let locked = false;  // prevent clicking while cards are resetting
let matches = 0;
const totalPairs = cards.length / 2;

cards.forEach((arg) => {
    arg.addEventListener('click', () => {
        if (locked || arg === firstCard) return;  // prevent double-clicking

        arg.classList.toggle('flip');

        if (!firstCard) {
            firstCard = arg;
        } else {
            secondCard = arg;

            if (firstCard.querySelector("img").src == secondCard.querySelector("img").src) {
                console.log("match");
                matches++;
                firstCard = undefined;
                secondCard = undefined;
                if (matches === totalPairs) {
                    console.log("all pairs matched");
                    setTimeout(() => resetGame(), 500);  // reset game after a short delay
                }
            } else { // cards do not match therefore they reset
                console.log("no match");
                locked = true;  // lock the board
                setTimeout(() => {
                    firstCard.classList.remove('flip');
                    secondCard.classList.remove('flip');
                    firstCard = undefined;
                    secondCard = undefined;
                    locked = false;  // unlock after flipping back
                }, 1000);
            }
        }
    });
});

function resetGame() {
    cards.forEach((card) => card.classList.remove('flip'));
    firstCard = undefined;
    secondCard = undefined;
    locked = false;
    matches = 0;
}

//https://www.youtube.com/watch?v=CYWpWit7pkw