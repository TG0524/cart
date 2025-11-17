import { Card } from "@/game/engine";
import CardView from "./CardView";

interface TableProps {
  table: { attack: Card; defense?: Card }[];
}

export default function Table({ table }: TableProps) {
  if (table.length === 0) {
    return (
      <div className="min-h-32 flex items-center justify-center border-2 border-dashed border-gray-300 rounded-lg">
        <p className="text-gray-400">Ширээ хоосон</p>
      </div>
    );
  }

  return (
    <div className="flex gap-4 flex-wrap justify-center p-4 border-2 border-gray-300 rounded-lg bg-green-50">
      {table.map((pair, idx) => (
        <div key={idx} className="flex gap-1 items-center">
          <CardView card={pair.attack} />
          {pair.defense ? (
            <CardView card={pair.defense} />
          ) : (
            <div className="w-16 h-24 border-2 border-dashed border-gray-300 rounded-lg bg-white/50" />
          )}
        </div>
      ))}
    </div>
  );
}
