const cards = document.querySelectorAll('.pokemon-card');

cards.forEach((card) => {
    card.addEventListener('click', () => {
        card.classList.toggle('flip');  // toggle on the card, not e.target
    });
});