import { Suit } from "@/game/engine";
import mnTranslations from "@/i18n/mn.json";

export default function TrumpBadge({ suit }: { suit: Suit }) {
  const suitNames: Record<Suit, string> = {
    "♠": mnTranslations.spades,      // Гил
    "♥": mnTranslations.hearts,      // Бундан
    "♦": mnTranslations.diamonds,    // Дөрвөлжин
    "♣": mnTranslations.clubs,       // Цэцэг
    "JOKER": "Покер"
  };

  const suitColors: Record<Suit, string> = {
    "♠": "text-gray-900",
    "♥": "text-red-600",
    "♦": "text-red-600",
    "♣": "text-gray-900",
    "JOKER": "text-purple-600"
  };

  const displaySymbol = suit === "JOKER" ? "🃏" : suit;

  return (
    <div className="inline-flex items-center gap-2 rounded-full border border-amber-500 bg-amber-50 px-4 py-2 text-sm font-medium">
      <span className={`text-2xl ${suitColors[suit]}`}>{displaySymbol}</span>
      <span className="text-amber-900">{mnTranslations.trump}: {suitNames[suit]}</span>
    </div>
  );
}
