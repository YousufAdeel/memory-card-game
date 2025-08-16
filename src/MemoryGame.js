import { useState, useEffect } from 'react';
import './MemoryGame.css';

function MemoryGame() {
  const [currentScore, setCurrentScore] = useState(0);
  const [bestScore, setBestScore] = useState(0);
  const [cards, setCards] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchPlayingCards();
  }, []);

  const fetchPlayingCards = async () => {
    try {
      setLoading(true);
      
      const deckResponse = await fetch('https://deckofcardsapi.com/api/deck/new/shuffle/?deck_count=1');
      const deckData = await deckResponse.json();
      
      const cardsResponse = await fetch(`https://deckofcardsapi.com/api/deck/${deckData.deck_id}/draw/?count=10`);
      const cardsData = await cardsResponse.json();
      
      const playingCards = cardsData.cards.map(card => ({
        id: card.code,
        name: `${card.value} of ${card.suit}`,
        image: card.image,
        value: card.value,
        suit: card.suit,
        clicked: false
      }));
      
      setCards(shuffleArray(playingCards));
      setLoading(false);
    } catch (error) {
      console.error('Error fetching cards:', error);
      setLoading(false);
    }
  };

  useEffect(() => {
    if (currentScore > bestScore) {
      setBestScore(currentScore);
    }
  }, [currentScore, bestScore]);

  const shuffleArray = (array) => {
    const newArray = [...array];
    for (let i = newArray.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [newArray[i], newArray[j]] = [newArray[j], newArray[i]];
    }
    return newArray;
  };

  const handleCardClick = (cardId) => {
    setCards(prevCards => {
      const clickedCard = prevCards.find(c => c.id === cardId);
      
      if (clickedCard.clicked) {
        setCurrentScore(0);
        fetchPlayingCards();
        return prevCards;
      } else {
        setCurrentScore(prev => prev + 1);
        const updatedCards = prevCards.map(c => 
          c.id === cardId ? { ...c, clicked: true } : c
        );
        return shuffleArray(updatedCards);
      }
    });
  };

  return (
    <div className="memory-game">
      <div className="game-header">
        <h1 className="game-title">Memory Card Game</h1>
        <p className="game-instructions">Click on the cards to earn points, but don't click the same card twice!</p>
      </div>
      
      <div className="score-board">
        <div className="score-item">Current Score: {currentScore}</div>
        <div className="score-item">High Score: {bestScore}</div>
      </div>
      
      <div className="cards-container">
        {loading ? (
          <div className="loading-text">
            <div className="loading-spinner"></div>
            Loading Cards...
          </div>
        ) : (
          <div className="cards-grid">
            {cards.map((card, index) => (
              <div 
                key={card.id} 
                className="playing-card"
                onClick={() => handleCardClick(card.id)}
                style={{ animationDelay: `${index * 0.1}s` }}
              >
                <div className="card-face card-front">
                  <img 
                    src={card.image} 
                    alt={card.name}
                  />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default MemoryGame;