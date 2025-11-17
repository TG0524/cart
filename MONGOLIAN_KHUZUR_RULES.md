# Mongolian Khözör (Хөзөр) - Game Rules

## Deck Composition

**42-43 Cards Total** - Standard deck with 4, 5, 6 removed + Jokers:
- **Regular Ranks**: 2, 3, 7, 8, 9, 10, J (Валет), Q (Дама), K (Король), A (Туз)
- **Suits** (Өнгө):
  - ♠ **Гил** (Gil) - Spade
  - ♥ **Бундан** (Bundan) - Heart
  - ♦ **Дөрвөлжин** (Dörvöljin) - Diamond
  - ♣ **Цэцэг** (Tsetseg) - Club
- **Jokers** (Покер):
  - 🃏 **Улаан Покер** (Red Joker) - highest card in the game
  - 🃏 **Хар Покер** (Black Joker) - 2nd highest
  - 🃏 **3-р Покер** (3rd Joker) - optional, for 3+ players or team mode

## Hand Sizes by Player Count

- **2 players**: 7 cards each (26 cards remain in stock)
- **3-4 players**: 6 cards each
- **5-6 players**: 5 cards each

## Trump (Хөзөр)

The **bottom card of the stock pile** determines the trump suit for the entire game. This card is visible to all players.

## Card Rankings

From lowest to highest:
1. 7 (lowest)
2. 8
3. 9
4. 10
5. J (Валет)
6. Q (Дама)
7. K (Король)
8. 3
9. 2
10. A (Туз)
11. 🃏 3rd Joker (if included)
12. 🃏 Black Joker
13. 🃏 Red Joker (highest - beats everything!)

## Gameplay

### Attack Phase (Довтлох)

**Single Card Attack**:
- Play any single card from your hand

**Multiple Card Attack (Pairs + Random)**:
- Can attack with multiple cards following this pattern:
  - **At least 1 pair** (exactly 2 cards of same rank, any suit)
  - **At most 1 random card** (leftover after pairing)
  - The random card can be any rank, even same as a pair!
  - Example: 7♠, 7♥ = 1 pair ✓
  - Example: K♠, K♥, K♦ = 1 pair (K♠,K♥) + 1 random (K♦) ✓
  - Example: K♠, K♥, 7♦ = 1 pair (Ks) + 1 random (7) ✓
  - Example: 7♠, 7♥, 5♦, 5♣, K♣ = 2 pairs + 1 random ✓
  - Example: K, Q, 7 = 0 pairs + 3 random ✗ (invalid)

**Attack Limit**:
- **Cannot attack with more cards than defender has**
- If defender has 7 cards, you can attack with up to 7 cards
- If defender has 5 cards, you can attack with up to 5 cards
- This applies even when stock is empty

**Subsequent Attacks**:
- After first attack in a round, can only add cards matching ranks already on table

### Defense Phase (Хамгаалах)
Defender must cover each attack card with:
1. **Higher card of same suit**, OR
2. **Any trump card** (if attack is non-trump), OR
3. **Higher trump** (if attack is trump)

### Pickup (Авч авах)
If defender cannot or chooses not to defend, they pick up all cards from the table.

**Important**: After pickup, the SAME attacker continues attacking the NEXT player (defender doesn't become attacker).

### Pass (Дамжих)
Attacker can pass to end their attack phase.

### Drawing Cards
After each round:
1. Attacker draws first (up to hand size)
2. Defender draws second (up to hand size)
3. Draw from stock until empty

## Winning

- Players who empty their hand (when stock is empty) are winners
- Last player with cards is the **"дуррак"** (fool/loser)

## Team Mode (2v2)

- 4 players seated alternating: Team A, Team B, Team A, Team B
- Both team members must finish before opponents
- Team wins when both members empty their hands

## Example Scenarios

### Valid Attack Examples:
- Single: 7♠ ✓
- Pair: 7♠, 7♥ ✓
- Pair + Random (different): 7♠, 7♥, K♣ ✓
- Pair + Random (same rank): K♠, K♥, K♦ ✓ (2 Ks as pair + 1 K as random)
- Two Pairs: 7♠, 7♥, 5♦, 5♣ ✓
- Two Pairs + Random: 7♠, 7♥, 5♦, 5♣, K♣ ✓
- Three Pairs + Random: 7♠, 7♥, 5♦, 5♣, 2♠, 2♥, K♣ ✓
- Four of same rank: K♠, K♥, K♦, K♣ ✓ (2 pairs of Ks)

### Invalid Attack Examples:
- Two Random: K♠, Q♥ ✗ (no pairs)
- Three Random: K♠, Q♥, J♦ ✗ (no pairs)
- Pair + Two Random: 7♠, 7♥, K♣, Q♦ ✗ (more than 1 random after pairing)
- Five Random: K♠, Q♥, J♦, 10♣, 9♠ ✗ (no pairs)
- More cards than defender has: 7 cards when defender has 5 ✗

### Valid Defense Examples:
- Attack: 7♠ → Defend: K♠ (K beats 7) ✓
- Attack: K♠ → Defend: 3♠ (3 beats K) ✓
- Attack: 3♠ → Defend: 2♠ (2 beats 3) ✓
- Attack: 2♠ → Defend: A♠ (A beats 2) ✓
- Attack: A♠ → Defend: 🃏 (Joker beats everything) ✓
- Attack: 🃏 Black → Defend: 🃏 Red (Red Joker beats Black) ✓
- Attack: 10♠ → Defend: 3♥ (trump beats non-trump, if ♥ is trump) ✓
- Attack: Q♥ → Defend: K♥ (higher trump, if ♥ is trump) ✓

### Invalid Defense Examples:
- Attack: K♠ → Defend: 7♠ (7 is lower than K) ✗
- Attack: 3♠ → Defend: K♠ (K is lower than 3) ✗
- Attack: 2♠ → Defend: 3♠ (3 is lower than 2) ✗
- Attack: A♠ → Defend: 2♠ (2 is lower than A) ✗
- Attack: 🃏 Red → Defend: A♠ (cannot defend Joker with regular card) ✗
- Attack: 🃏 Red → Defend: 🃏 Black (Black is lower than Red) ✗
- Attack: Q♥ → Defend: 7♥ (7 is lower trump, if ♥ is trump) ✗
- Attack: 7♠ → Defend: A♦ (different suit, not trump) ✗

## Winning Strategy

### End Game (Stock Empty)
When the stock is empty, special tactics apply:
- **If you have pairs + random matching defender's hand size**, you can attack with all cards and potentially win
- Example: You have 5 cards (2 pairs + 1 random), defender has 5 cards → attack with all 5
- **If defender has fewer cards than you**, you can only attack up to their hand size

### General Strategy Tips

1. **Save high trumps** (A, 2, 3) for critical defenses
2. **Attack with low cards** (7, 8, 9) early in the game
3. **Use pair attacks** to pressure defender with multiple cards
4. **Force opponents to use trumps** when possible
5. **Track which cards have been played**
6. **In team mode**, coordinate strategy (but you cannot see partner's cards)

## Differences from Russian Durak

- Uses 40 cards (no 4, 5, 6) instead of 36 cards (no 2-5)
- Includes 2 and 3 as lowest cards
- Same core mechanics but different card composition

---

**Enjoy playing Mongolian Khözör! (Хөзөр тоглоорой!)**
