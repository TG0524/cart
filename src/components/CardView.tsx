import { Card } from "@/game/engine";

interface CardViewProps {
  card: Card;
  onClick?: () => void;
  selected?: boolean;
  disabled?: boolean;
}

export default function CardView({ card, onClick, selected, disabled }: CardViewProps) {
  const isJoker = card.suit === "JOKER";
  const isRed = card.suit === "♥" || card.suit === "♦" || (isJoker && card.rank === "JR");
  
  // Display text for jokers
  const displayRank = isJoker 
    ? (card.rank === "JR" ? "🃏R" : card.rank === "JB" ? "🃏B" : "🃏3")
    : card.rank;
  
  const displaySuit = isJoker ? "🃏" : card.suit;
  
  const cardColor = isJoker 
    ? (card.rank === "JR" ? "text-red-600" : card.rank === "JB" ? "text-gray-900" : "text-purple-600")
    : (isRed ? "text-red-600" : "text-gray-900");
  
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={`
        relative w-16 h-24 rounded-lg border-2 shadow-md transition-all
        ${isJoker ? "bg-gradient-to-br from-yellow-50 to-amber-100" : "bg-white"}
        ${selected ? "border-blue-500 -translate-y-2" : "border-gray-300"}
        ${!disabled && onClick ? "hover:border-blue-400 hover:-translate-y-1 cursor-pointer" : ""}
        ${disabled ? "opacity-50 cursor-not-allowed" : ""}
      `}
    >
      {isJoker ? (
        // Joker card layout
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <div className={`text-3xl ${cardColor}`}>{displaySuit}</div>
          <div className={`text-xs font-bold ${cardColor}`}>
            {card.rank === "JR" ? "RED" : card.rank === "JB" ? "BLACK" : "3RD"}
          </div>
        </div>
      ) : (
        // Regular card layout
        <>
          <div className="absolute top-1 left-1 text-xs font-bold">
            <div className={cardColor}>{displayRank}</div>
            <div className={`text-lg leading-none ${cardColor}`}>
              {displaySuit}
            </div>
          </div>
          <div className={`absolute bottom-1 right-1 text-xs font-bold rotate-180`}>
            <div className={cardColor}>{displayRank}</div>
            <div className={`text-lg leading-none ${cardColor}`}>
              {displaySuit}
            </div>
          </div>
          <div className={`absolute inset-0 flex items-center justify-center text-4xl ${cardColor}`}>
            {displaySuit}
          </div>
        </>
      )}
    </button>
  );
}
