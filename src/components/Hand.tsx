import { Card } from "@/game/engine";
import CardView from "./CardView";

interface HandProps {
  cards: Card[];
  onCardClick?: (card: Card) => void;
  selectedCards?: string[];
  legalMoves?: string[];
}

export default function Hand({ cards, onCardClick, selectedCards = [], legalMoves = [] }: HandProps) {
  // Filter out null/undefined cards
  const validCards = cards.filter(card => card != null);
  
  return (
    <div className="flex justify-center gap-2 flex-wrap">
      {validCards.map((card) => (
        <CardView
          key={card.id}
          card={card}
          onClick={() => onCardClick?.(card)}
          selected={selectedCards.includes(card.id)}
          disabled={legalMoves.length > 0 && !legalMoves.includes(card.id)}
        />
      ))}
    </div>
  );
}
