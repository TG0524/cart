export type Suit = "♠" | "♥" | "♦" | "♣" | "JOKER";
export type Rank = "2" | "3" | "7" | "8" | "9" | "10" | "J" | "Q" | "K" | "A" | "JR" | "JB" | "J3";
export type Card = { suit: Suit; rank: Rank; id: string };
export type PlayerID = string;

export interface EngineConfig {
  players: PlayerID[];
  teamMode: boolean;
  handSize: number;
  deckRanks: Rank[];
  jokerCount?: number; // 2 for 2 players, 3 for 3+ players or team mode
}

export interface EngineState {
  deck: Card[];
  discard: Card[];
  stock: Card[];
  hands: Record<PlayerID, Card[]>;
  table: { attack: Card; defense?: Card }[];
  attacker: PlayerID;
  defender: PlayerID;
  trump: Suit;
  turn: number;
  phase: "ATTACK" | "DEFEND" | "CLEANUP";
  winnerOrder: PlayerID[];
  finished: boolean;
  defenderPickedUp?: boolean;
}

const RANK_VALUES: Record<Rank, number> = {
  "7": 7, "8": 8, "9": 9, "10": 10,
  "J": 11, "Q": 12, "K": 13, "3": 14, "2": 15, "A": 16,
  "J3": 17, "JB": 18, "JR": 19  // Jokers: 3rd, Black, Red
};

// Seeded random number generator
function seededRandom(seed: string) {
  let hash = 0;
  for (let i = 0; i < seed.length; i++) {
    hash = ((hash << 5) - hash) + seed.charCodeAt(i);
    hash = hash & hash;
  }
  return function() {
    hash = (hash * 9301 + 49297) % 233280;
    return hash / 233280;
  };
}

export function buildDeck(ranks: Rank[], includeJokers: number = 2): Card[] {
  const suits: Suit[] = ["♠", "♥", "♦", "♣"];
  const deck: Card[] = [];
  
  // Add regular cards
  for (const suit of suits) {
    for (const rank of ranks) {
      // Skip joker ranks in regular suits
      if (rank !== "JR" && rank !== "JB" && rank !== "J3") {
        deck.push({ suit, rank, id: `${suit}${rank}` });
      }
    }
  }
  
  // Add Jokers
  if (includeJokers >= 1) {
    deck.push({ suit: "JOKER", rank: "JR", id: "JOKER_RED" });
  }
  if (includeJokers >= 2) {
    deck.push({ suit: "JOKER", rank: "JB", id: "JOKER_BLACK" });
  }
  if (includeJokers >= 3) {
    deck.push({ suit: "JOKER", rank: "J3", id: "JOKER_3" });
  }
  
  return deck;
}

export function shuffle(deck: Card[], seed: string): Card[] {
  const shuffled = [...deck];
  const rng = seededRandom(seed);
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}

export function getHandSize(playerCount: number): number {
  if (playerCount === 2) return 7;
  if (playerCount <= 4) return 6;
  return 5;
}

export function init(config: EngineConfig, seed: string): EngineState {
  const jokerCount = config.jokerCount ?? (config.players.length >= 3 || config.teamMode ? 3 : 2);
  const deck = buildDeck(config.deckRanks, jokerCount);
  const shuffled = shuffle(deck, seed);
  
  const hands: Record<PlayerID, Card[]> = {};
  let cardIndex = 0;
  
  // Deal cards
  for (const pid of config.players) {
    hands[pid] = shuffled.slice(cardIndex, cardIndex + config.handSize);
    cardIndex += config.handSize;
  }
  
  const stock = shuffled.slice(cardIndex);
  
  console.log(`Init: dealt ${cardIndex} cards, stock has ${stock.length} cards, total deck ${shuffled.length}`);
  console.log(`Stock first 3:`, stock.slice(0, 3).map(c => c ? `${c.rank}${c.suit}` : 'null'));
  console.log(`Stock last 3:`, stock.slice(-3).map(c => c ? `${c.rank}${c.suit}` : 'null'));
  
  // Determine trump: from bottom of stock
  let trump: Suit;
  if (stock.length > 0) {
    // Find the last non-null card in stock
    let trumpCard = null;
    for (let i = stock.length - 1; i >= 0; i--) {
      if (stock[i]) {
        trumpCard = stock[i];
        break;
      }
    }
    
    if (trumpCard) {
      trump = trumpCard.suit;
      console.log(`Trump determined from stock card: ${trumpCard.rank}${trump}`);
    } else {
      trump = shuffled[0].suit;
      console.log(`Trump from first card (stock has nulls): ${shuffled[0].rank}${trump}`);
    }
  } else {
    trump = shuffled[0].suit;
    console.log(`Trump from first card (no stock): ${shuffled[0].rank}${trump}`);
  }
  
  return {
    deck: shuffled,
    discard: [],
    stock,
    hands,
    table: [],
    attacker: config.players[0],
    defender: config.players[1],
    trump,
    turn: 0,
    phase: "ATTACK",
    winnerOrder: [],
    finished: false,
    defenderPickedUp: false
  };
}

export function canDefend(attack: Card, defense: Card, trump: Suit): boolean {
  // Joker always beats everything except higher joker
  if (defense.suit === "JOKER") {
    if (attack.suit === "JOKER") {
      return RANK_VALUES[defense.rank] > RANK_VALUES[attack.rank];
    }
    return true;
  }
  
  // Cannot defend joker with non-joker
  if (attack.suit === "JOKER") {
    return false;
  }
  
  // Same suit, higher rank
  if (attack.suit === defense.suit) {
    return RANK_VALUES[defense.rank] > RANK_VALUES[attack.rank];
  }
  // Trump beats non-trump
  if (defense.suit === trump && attack.suit !== trump) {
    return true;
  }
  // Trump vs trump, higher rank
  if (attack.suit === trump && defense.suit === trump) {
    return RANK_VALUES[defense.rank] > RANK_VALUES[attack.rank];
  }
  return false;
}

export function legalMoves(state: EngineState, pid: PlayerID): string[] {
  if (state.finished) return [];
  
  const hand = (state.hands[pid] || []).filter(c => c != null);
  
  if (state.phase === "ATTACK" && pid === state.attacker) {
    if (state.table.length === 0) {
      return hand.map(c => c.id);
    }
    // Can only attack with ranks already on table
    const tableRanks = new Set(state.table.flatMap(t => [t.attack.rank, t.defense?.rank]).filter(Boolean));
    return hand.filter(c => c && tableRanks.has(c.rank)).map(c => c.id);
  }
  
  if (state.phase === "DEFEND" && pid === state.defender) {
    const undefended = state.table.find(t => !t.defense);
    if (!undefended) return [];
    return hand.filter(c => c && canDefend(undefended.attack, c, state.trump)).map(c => c.id);
  }
  
  return [];
}

export function applyMove(state: EngineState, pid: PlayerID, move: { type: string; cards: string[] }): EngineState {
  const newState = JSON.parse(JSON.stringify(state)) as EngineState;
  const hand = (newState.hands[pid] || []).filter(c => c != null);
  
  if (move.type === "ATTACK" && pid === newState.attacker && newState.phase === "ATTACK") {
    console.log('Attack received:', { playerId: pid, cardIds: move.cards, count: move.cards.length });
    
    // Support multiple cards (pairs + random)
    const cardsToPlay = move.cards.map(cardId => {
      const card = hand.find(c => c && c.id === cardId);
      if (!card) throw new Error("Карт гарт байхгүй байна (Card not in hand)");
      return card;
    });
    
    // Check if this is a subsequent attack (table not empty)
    if (newState.table.length > 0) {
      const tableRanks = new Set(newState.table.flatMap(t => [t.attack.rank, t.defense?.rank]).filter(Boolean));
      for (const card of cardsToPlay) {
        if (!tableRanks.has(card.rank)) {
          throw new Error(`Зөвхөн ширээн дээрх картын зэрэглэлтэй карт тавьж болно (Can only play cards matching ranks on table: ${Array.from(tableRanks).join(', ')})`);
        }
      }
    }
    
    // Check if attack is valid
    const defenderHand = newState.hands[newState.defender] || [];
    const defenderHandSize = defenderHand.filter(c => c != null).length;
    
    // Cannot attack with more cards than defender has
    if (cardsToPlay.length > defenderHandSize) {
      throw new Error("Cannot attack with more cards than defender has");
    }
    
    // If playing multiple cards, validate pair structure
    if (cardsToPlay.length > 1) {
      // The rule: must be able to form pairs (groups of 2) with at most 1 card left over
      // Example: K♠, K♥, K♦ = 1 pair (K♠,K♥) + 1 random (K♦) ✓
      // Example: K♠, K♥, Q♦, Q♣, 7♠ = 2 pairs + 1 random ✓
      // Example: K♠, Q♥, 7♦ = 0 pairs + 3 random ✗
      
      // Count cards by rank
      const rankCounts = new Map<string, number>();
      for (const card of cardsToPlay) {
        rankCounts.set(card.rank, (rankCounts.get(card.rank) || 0) + 1);
      }
      
      // Calculate how many pairs we can form and how many singles are left
      let pairCount = 0;
      let singleCount = 0;
      
      for (const [rank, count] of rankCounts.entries()) {
        pairCount += Math.floor(count / 2);  // How many pairs from this rank
        singleCount += count % 2;             // Leftover singles
      }
      
      console.log('Pair validation:', {
        cards: cardsToPlay.map(c => c.rank),
        rankCounts: Object.fromEntries(rankCounts),
        pairCount,
        singleCount
      });
      
      // Must have at least 1 pair, and at most 1 single card
      if (pairCount === 0) {
        throw new Error("Хамгийн багадаа 1 хос байх ёстой (Must have at least 1 pair)");
      }
      if (singleCount > 1) {
        throw new Error(`Хосолсны дараа зөвхөн 1 санамсаргүй карт байж болно (Can have at most 1 random card). Pairs: ${pairCount}, Singles: ${singleCount}`);
      }
    }
    
    // Add all cards to table
    for (const card of cardsToPlay) {
      newState.table.push({ attack: card, defense: undefined });
    }
    
    newState.hands[pid] = hand.filter(c => c && !move.cards.includes(c.id));
    newState.phase = "DEFEND";
  }
  
  else if (move.type === "DEFEND" && pid === newState.defender && newState.phase === "DEFEND") {
    const card = hand.find(c => c.id === move.cards[0]);
    if (!card) throw new Error("Карт гарт байхгүй (Card not in hand)");
    
    const undefended = newState.table.find(t => !t.defense);
    if (!undefended) throw new Error("Хамгаалах карт байхгүй (No card to defend)");
    
    console.log('Defense attempt:', {
      attack: `${undefended.attack.rank}${undefended.attack.suit}`,
      defense: `${card.rank}${card.suit}`,
      trump: newState.trump,
      attackValue: RANK_VALUES[undefended.attack.rank],
      defenseValue: RANK_VALUES[card.rank],
      canDefend: canDefend(undefended.attack, card, newState.trump)
    });
    
    if (!canDefend(undefended.attack, card, newState.trump)) {
      throw new Error(`Буруу хамгаалалт: ${card.rank}${card.suit} нь ${undefended.attack.rank}${undefended.attack.suit}-г хамгаалж чадахгүй (Invalid defense: cannot defend ${undefended.attack.rank}${undefended.attack.suit} with ${card.rank}${card.suit})`);
    }
    
    undefended.defense = card;
    newState.hands[pid] = hand.filter(c => c.id !== card.id);
    
    // Check if all defended
    if (newState.table.every(t => t.defense)) {
      console.log('All cards defended! Back to ATTACK phase (attacker can continue or pass)');
      newState.phase = "ATTACK";
    } else {
      console.log(`Still ${newState.table.filter(t => !t.defense).length} undefended cards, staying in DEFEND`);
      newState.phase = "DEFEND";  // Stay in DEFEND phase until all cards are defended
    }
  }
  
  else if (move.type === "PICKUP" && pid === newState.defender && newState.phase === "DEFEND") {
    // Defender picks up all table cards
    const tableCards = newState.table.flatMap(t => [t.attack, t.defense].filter(Boolean) as Card[]);
    newState.hands[pid].push(...tableCards);
    newState.table = [];
    
    // After pickup, move to cleanup but DON'T rotate attacker/defender
    // The same attacker will attack the next player
    newState.phase = "CLEANUP";
    newState.defenderPickedUp = true; // Flag to handle rotation differently
  }
  
  else if (move.type === "PASS" && newState.phase === "ATTACK") {
    newState.phase = "CLEANUP";
  }
  
  // Cleanup phase
  if (newState.phase === "CLEANUP") {
    // Move table to discard (only if not picked up)
    if (!newState.defenderPickedUp) {
      newState.discard.push(...newState.table.flatMap(t => [t.attack, t.defense].filter(Boolean) as Card[]));
    }
    newState.table = [];
    
    // Draw cards
    const players = Object.keys(newState.hands);
    
    // Only attacker draws if defender picked up
    const playersToDraw = newState.defenderPickedUp ? [newState.attacker] : [newState.attacker, newState.defender];
    
    console.log('Drawing cards:', {
      players: players.length,
      targetHandSize: getHandSize(players.length),
      stockSize: newState.stock.length,
      playersToDraw,
      defenderPickedUp: newState.defenderPickedUp
    });
    
    for (const p of playersToDraw) {
      // Filter out null cards first
      newState.hands[p] = newState.hands[p].filter(c => c != null);
      const currentHandSize = newState.hands[p].length;
      const targetSize = getHandSize(players.length);
      const needed = Math.min(
        targetSize - currentHandSize,
        newState.stock.length
      );
      console.log(`Player ${p}: has ${currentHandSize}, target ${targetSize}, needs ${needed}, stock has ${newState.stock.length}`);
      if (needed > 0) {
        const drawnCards = newState.stock.splice(0, needed);
        newState.hands[p].push(...drawnCards);
        console.log(`Drew ${drawnCards.length} cards for ${p}, now has ${newState.hands[p].length}`);
      }
    }
    
    // Check winners
    for (const p of players) {
      if (newState.hands[p].length === 0 && newState.stock.length === 0 && !newState.winnerOrder.includes(p)) {
        newState.winnerOrder.push(p);
      }
    }
    
    // Rotate attacker/defender
    const currentIdx = players.indexOf(newState.attacker);
    
    if (newState.defenderPickedUp) {
      // Defender picked up: attacker stays, move to next defender
      if (players.length === 2) {
        // With 2 players, attacker continues attacking the same defender
        // Defender stays the same (they picked up, so they defend again)
      } else {
        // With 3+ players, move to next defender
        const defenderIdx = players.indexOf(newState.defender);
        let nextDefenderIdx = (defenderIdx + 1) % players.length;
        // Skip if new defender is the attacker
        if (players[nextDefenderIdx] === newState.attacker) {
          nextDefenderIdx = (nextDefenderIdx + 1) % players.length;
        }
        newState.defender = players[nextDefenderIdx];
      }
    } else {
      // Normal rotation: defender becomes attacker
      newState.attacker = newState.defender;
      newState.defender = players[(players.indexOf(newState.attacker) + 1) % players.length];
    }
    
    newState.defenderPickedUp = false;
    newState.phase = "ATTACK";
    newState.turn++;
    
    // Check if finished
    if (newState.winnerOrder.length >= players.length - 1) {
      newState.finished = true;
    }
  }
  
  return newState;
}

export function isRoundFinished(state: EngineState): boolean {
  return state.finished;
}
