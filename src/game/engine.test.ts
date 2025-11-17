import { describe, it, expect } from "vitest";
import { init, getHandSize, canDefend, legalMoves, applyMove, buildDeck, Rank } from "./engine";

describe("Game Engine", () => {
  const defaultRanks: Rank[] = ["2", "3", "7", "8", "9", "10", "J", "Q", "K", "A"];

  it("should determine correct hand size based on player count", () => {
    expect(getHandSize(2)).toBe(7);
    expect(getHandSize(3)).toBe(6);
    expect(getHandSize(4)).toBe(6);
    expect(getHandSize(5)).toBe(5);
    expect(getHandSize(6)).toBe(5);
  });

  it("should build a deck with correct number of cards", () => {
    const deck = buildDeck(defaultRanks, 2);
    expect(deck).toHaveLength(42); // 10 ranks × 4 suits + 2 jokers = 42 cards
    
    const deckWith3Jokers = buildDeck(defaultRanks, 3);
    expect(deckWith3Jokers).toHaveLength(43); // 40 + 3 jokers = 43 cards
  });

  it("should initialize game state with 2 players", () => {
    const state = init({
      players: ["p1", "p2"],
      teamMode: false,
      handSize: 7,
      deckRanks: defaultRanks,
      jokerCount: 2
    }, "test-seed");

    expect(state.hands.p1).toHaveLength(7);
    expect(state.hands.p2).toHaveLength(7);
    // 42 cards (40 + 2 jokers) - 14 dealt = 28 cards in stock
    expect(state.stock.length).toBe(28);
    expect(state.trump).toBeDefined();
    expect(state.attacker).toBe("p1");
    expect(state.defender).toBe("p2");
    expect(state.phase).toBe("ATTACK");
  });

  it("should initialize game state with 4 players", () => {
    const state = init({
      players: ["p1", "p2", "p3", "p4"],
      teamMode: false,
      handSize: 6,
      deckRanks: defaultRanks
    }, "test-seed");

    expect(state.hands.p1).toHaveLength(6);
    expect(state.hands.p2).toHaveLength(6);
    expect(state.hands.p3).toHaveLength(6);
    expect(state.hands.p4).toHaveLength(6);
  });

  it("should select trump from bottom card of stock", () => {
    const state = init({
      players: ["p1", "p2"],
      teamMode: false,
      handSize: 7,
      deckRanks: defaultRanks,
      jokerCount: 2
    }, "test-seed");

    expect(state.stock.length).toBe(28);
    expect(state.trump).toBeDefined();
    expect(["♠", "♥", "♦", "♣", "JOKER"]).toContain(state.trump);
  });

  it("should validate defense: same suit higher rank", () => {
    const attack = { suit: "♠" as const, rank: "7" as const, id: "♠7" };
    const defense = { suit: "♠" as const, rank: "K" as const, id: "♠K" };
    expect(canDefend(attack, defense, "♥")).toBe(true);
    
    // 2 beats 3 (ranking: A > 2 > 3 > K)
    const attack2 = { suit: "♠" as const, rank: "3" as const, id: "♠3" };
    const defense2 = { suit: "♠" as const, rank: "2" as const, id: "♠2" };
    expect(canDefend(attack2, defense2, "♥")).toBe(true);
    
    // A beats 2
    const attack3 = { suit: "♠" as const, rank: "2" as const, id: "♠2" };
    const defense3 = { suit: "♠" as const, rank: "A" as const, id: "♠A" };
    expect(canDefend(attack3, defense3, "♥")).toBe(true);
    
    // K cannot defend against 3
    const attack4 = { suit: "♠" as const, rank: "3" as const, id: "♠3" };
    const defense4 = { suit: "♠" as const, rank: "K" as const, id: "♠K" };
    expect(canDefend(attack4, defense4, "♥")).toBe(false);
  });

  it("should validate defense: trump beats non-trump", () => {
    const attack = { suit: "♠" as const, rank: "A" as const, id: "♠A" };
    const defense = { suit: "♥" as const, rank: "7" as const, id: "♥7" };
    expect(canDefend(attack, defense, "♥")).toBe(true);
  });

  it("should validate defense: trump vs trump needs higher rank", () => {
    const attack = { suit: "♥" as const, rank: "Q" as const, id: "♥Q" };
    const defense = { suit: "♥" as const, rank: "K" as const, id: "♥K" };
    expect(canDefend(attack, defense, "♥")).toBe(true);

    const lowDefense = { suit: "♥" as const, rank: "7" as const, id: "♥7" };
    expect(canDefend(attack, lowDefense, "♥")).toBe(false);
  });

  it("should allow attacker to play any card on first attack", () => {
    const state = init({
      players: ["p1", "p2"],
      teamMode: false,
      handSize: 6,
      deckRanks: defaultRanks
    }, "test-seed");

    const moves = legalMoves(state, "p1");
    expect(moves.length).toBe(state.hands.p1.length);
  });

  it("should handle attack move", () => {
    const state = init({
      players: ["p1", "p2"],
      teamMode: false,
      handSize: 6,
      deckRanks: defaultRanks
    }, "test-seed");

    const cardToPlay = state.hands.p1[0];
    const newState = applyMove(state, "p1", {
      type: "ATTACK",
      cards: [cardToPlay.id]
    });

    expect(newState.table).toHaveLength(1);
    expect(newState.table[0].attack.id).toBe(cardToPlay.id);
    expect(newState.phase).toBe("DEFEND");
    expect(newState.hands.p1).toHaveLength(5);
  });

  it("should handle pickup move", () => {
    const state = init({
      players: ["p1", "p2"],
      teamMode: false,
      handSize: 6,
      deckRanks: defaultRanks
    }, "test-seed");

    // Attack
    const attackCard = state.hands.p1[0];
    let newState = applyMove(state, "p1", {
      type: "ATTACK",
      cards: [attackCard.id]
    });

    const handSizeBefore = newState.hands.p2.length;

    // Pickup - defender takes all table cards
    newState = applyMove(newState, "p2", {
      type: "PICKUP",
      cards: []
    });

    // After pickup and cleanup, defender should have picked up the attack card
    expect(newState.hands.p2.length).toBe(handSizeBefore + 1);
    expect(newState.table).toHaveLength(0);
    // After cleanup completes, phase returns to ATTACK for next round
    expect(newState.phase).toBe("ATTACK");
    expect(newState.turn).toBe(1);
  });
});
