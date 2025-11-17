"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { io, Socket } from "socket.io-client";
import { useGameStore } from "@/store/gameStore";
import { legalMoves, getHandSize, canDefend } from "@/game/engine";
import Hand from "@/components/Hand";
import Table from "@/components/Table";
import TrumpBadge from "@/components/TrumpBadge";
import mnTranslations from "@/i18n/mn.json";

export default function RoomPage() {
  const params = useParams();
  const roomCode = params.code as string;
  
  const {
    socket,
    setSocket,
    playerId,
    setPlayerId,
    gameState,
    setGameState,
    selectedCards,
    toggleCardSelection,
    clearSelection
  } = useGameStore();

  const [players, setPlayers] = useState<string[]>([]);
  const [teamMode, setTeamMode] = useState(false);
  const [gameStarted, setGameStarted] = useState(false);

  useEffect(() => {
    const pid = `player_${Math.random().toString(36).substring(2, 9)}`;
    setPlayerId(pid);

    const socketInstance = io(process.env.NEXT_PUBLIC_WS_URL || "http://localhost:3000");
    setSocket(socketInstance);

    socketInstance.emit("ROOM:JOIN", { roomCode, playerId: pid });

    socketInstance.on("ROOM:STATE", (state) => {
      setGameState(state);
      setGameStarted(true);
    });

    socketInstance.on("GAME:ERROR", (error) => {
      alert(error);
    });

    return () => {
      socketInstance.disconnect();
    };
  }, [roomCode, setPlayerId, setSocket, setGameState]);

  // Bot AI - auto-play for bot players
  useEffect(() => {
    if (!gameState || !socket || !gameStarted) return;
    
    console.log('Bot AI check:', {
      phase: gameState.phase,
      attacker: gameState.attacker,
      defender: gameState.defender,
      tableCards: gameState.table.length,
      undefended: gameState.table.filter(t => !t.defense).length
    });
    
    const currentPlayer = gameState.phase === "ATTACK" ? gameState.attacker : gameState.defender;
    const isBot = currentPlayer.startsWith("bot");
    
    console.log('Current player:', currentPlayer, 'isBot:', isBot);
    
    if (isBot && !gameState.finished) {
      const botMoves = legalMoves(gameState, currentPlayer);
      
      const timeout = setTimeout(() => {
        if (gameState.phase === "ATTACK" && gameState.attacker === currentPlayer) {
          if (botMoves.length > 0) {
            // Bot attacks with single card only (keep it simple)
            const cardsToAttack = [botMoves[0]];
            console.log('🤖 Bot attacking with:', cardsToAttack);
            
            socket.emit("GAME:MOVE", {
              roomCode,
              playerId: currentPlayer,
              move: { type: "ATTACK", cards: cardsToAttack }
            });
          } else {
            // No legal moves, pass
            console.log('🤖 Bot passing (no legal moves)');
            socket.emit("GAME:MOVE", {
              roomCode,
              playerId: currentPlayer,
              move: { type: "PASS", cards: [] }
            });
          }
        } else if (gameState.phase === "DEFEND" && gameState.defender === currentPlayer) {
          // Check if there are undefended cards
          const undefendedCards = gameState.table.filter(t => !t.defense);
          
          console.log('🤖 Bot needs to defend', undefendedCards.length, 'cards');
          
          if (undefendedCards.length > 0) {
            // Simulate defending all cards to see if it's possible
            const botHandCopy = [...(gameState.hands[currentPlayer] || [])];
            let canDefendAll = true;
            
            console.log('🤖 Bot hand:', botHandCopy.map(c => c ? `${c.rank}${c.suit}` : 'null'));
            
            // Try to find defense for each undefended card
            for (const tableEntry of undefendedCards) {
              // Find a card that can defend this attack
              const defenseCard = botHandCopy.find(c => 
                c && canDefend(tableEntry.attack, c, gameState.trump)
              );
              
              console.log(`🤖 Can defend ${tableEntry.attack.rank}${tableEntry.attack.suit}?`, defenseCard ? `Yes with ${defenseCard.rank}${defenseCard.suit}` : 'No');
              
              if (!defenseCard) {
                canDefendAll = false;
                break;
              }
              
              // Remove this card from consideration for next defense
              const cardIndex = botHandCopy.indexOf(defenseCard);
              if (cardIndex !== -1) {
                botHandCopy.splice(cardIndex, 1);
              }
            }
            
            console.log('🤖 Can defend all?', canDefendAll, 'Legal moves:', botMoves.length);
            
            if (canDefendAll && botMoves.length > 0) {
              // Bot can defend all cards - defend with first legal card (one at a time)
              console.log('🤖 Bot defending with:', botMoves[0]);
              socket.emit("GAME:MOVE", {
                roomCode,
                playerId: currentPlayer,
                move: { type: "DEFEND", cards: [botMoves[0]] }
              });
            } else {
              // Bot cannot defend all cards - pick up all cards
              console.log('🤖 Bot picking up - cannot defend all cards');
              socket.emit("GAME:MOVE", {
                roomCode,
                playerId: currentPlayer,
                move: { type: "PICKUP", cards: [] }
              });
            }
          }
        }
      }, 500); // Reduced delay to 500ms for faster response
      
      return () => clearTimeout(timeout);
    }
  }, [gameState, socket, roomCode, gameStarted]);

  const startGame = () => {
    if (!socket || !playerId) return;
    
    // For now, always 2 players (you + 1 bot)
    const playerList = [playerId, "bot1"];
    const handSize = getHandSize(playerList.length);
    const jokerCount = playerList.length >= 3 || teamMode ? 3 : 2;
    
    console.log('Starting game:', {
      playerCount: playerList.length,
      handSize,
      jokerCount,
      teamMode
    });
    
    socket.emit("GAME:START", {
      roomCode,
      config: {
        players: playerList,
        teamMode,
        handSize,
        deckRanks: ["2", "3", "7", "8", "9", "10", "J", "Q", "K", "A"],
        jokerCount
      },
      seed: Date.now().toString()
    });
  };

  const makeMove = (type: string) => {
    if (!socket || !playerId) return;
    
    // Make a copy of selectedCards before clearing
    const cardsToPlay = [...selectedCards];
    
    console.log('Making move:', { type, selectedCards: cardsToPlay, count: cardsToPlay.length });
    
    socket.emit("GAME:MOVE", {
      roomCode,
      playerId,
      move: { type, cards: cardsToPlay }
    });
    
    clearSelection();
  };

  const copyRoomLink = () => {
    const link = window.location.href;
    navigator.clipboard.writeText(link);
    alert("Холбоос хуулагдлаа!");
  };

  if (!gameStarted) {
    return (
      <main className="min-h-screen bg-gradient-to-br from-green-600 to-blue-700 p-8">
        <div className="max-w-2xl mx-auto bg-white rounded-2xl shadow-2xl p-8">
          <h1 className="text-4xl font-bold text-center mb-6">{mnTranslations.title}</h1>
          
          <div className="mb-6 p-4 bg-gray-100 rounded-lg">
            <p className="text-sm text-gray-600 mb-2">{mnTranslations.roomCode}</p>
            <div className="flex gap-2">
              <p className="text-2xl font-mono font-bold flex-1">{roomCode}</p>
              <button
                onClick={copyRoomLink}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
              >
                {mnTranslations.copyLink}
              </button>
            </div>
          </div>

          <div className="mb-6">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={teamMode}
                onChange={(e) => setTeamMode(e.target.checked)}
                className="w-5 h-5"
              />
              <span className="text-lg">{mnTranslations.teamMode}</span>
            </label>
          </div>

          <button
            onClick={startGame}
            className="w-full bg-green-600 hover:bg-green-700 text-white font-bold py-4 px-6 rounded-lg text-xl"
          >
            {mnTranslations.startGame}
          </button>
        </div>
      </main>
    );
  }

  if (!gameState || !playerId) {
    return <div className="min-h-screen flex items-center justify-center">
      <p className="text-xl">{mnTranslations.waiting}</p>
    </div>;
  }

  const myHand = gameState.hands[playerId] || [];
  const myLegalMoves = legalMoves(gameState, playerId);
  const isMyTurn = gameState.attacker === playerId || gameState.defender === playerId;
  
  // Get opponent info
  const opponentId = Object.keys(gameState.hands).find(p => p !== playerId);
  const opponentHand = opponentId ? gameState.hands[opponentId] || [] : [];
  const opponentCardCount = opponentHand.filter(c => c != null).length;

  return (
    <main className="min-h-screen bg-gradient-to-br from-green-600 to-blue-700 p-8">
      <div className="max-w-6xl mx-auto space-y-6">
        {/* Opponent Info */}
        <div className="bg-white/90 rounded-lg p-4 text-center">
          <p className="text-lg font-bold">
            {opponentId === gameState.attacker ? "🗡️ Довтлогч" : "🛡️ Хамгаалагч"}: {opponentId}
          </p>
          <p className="text-2xl font-bold text-blue-600">
            {opponentCardCount} карт
          </p>
        </div>

        {/* Header */}
        <div className="flex justify-between items-center">
          <div className="flex items-center gap-4">
            <h1 className="text-3xl font-bold text-white">{mnTranslations.title}</h1>
            {/* Stock Pile Visual */}
            {gameState.stock.length > 0 && (
              <div className="relative">
                <div className="w-16 h-24 bg-blue-900 border-2 border-white rounded-lg flex items-center justify-center">
                  <span className="text-white font-bold text-xl">{gameState.stock.length}</span>
                </div>
                {/* Trump card showing underneath */}
                <div className="absolute -bottom-2 -right-2 w-12 h-16 bg-white border-2 border-yellow-400 rounded shadow-lg flex items-center justify-center">
                  <span className="text-4xl">{gameState.trump === "JOKER" ? "🃏" : gameState.trump}</span>
                </div>
              </div>
            )}
          </div>
          <TrumpBadge suit={gameState.trump} />
          <div className="text-white text-right">
            <p className="text-sm">Үлдсэн: {gameState.stock.length} карт</p>
            <p className="text-sm">Ээлж: {gameState.turn}</p>
          </div>
        </div>

        {/* Game Info */}
        <div className="bg-white/90 rounded-lg p-4">
          <div className="flex justify-between text-sm">
            <span>Довтлогч: <strong>{gameState.attacker}</strong></span>
            <span>Хамгаалагч: <strong>{gameState.defender}</strong></span>
            <span>Үе шат: <strong>{gameState.phase}</strong></span>
          </div>
        </div>

        {/* Table */}
        <Table table={gameState.table} />

        {/* Action Buttons */}
        {isMyTurn && (
          <div className="flex gap-4 justify-center">
            {gameState.phase === "ATTACK" && gameState.attacker === playerId && (
              <>
                <button
                  onClick={() => makeMove("ATTACK")}
                  disabled={selectedCards.length === 0 || !myLegalMoves.some(m => selectedCards.includes(m))}
                  className="px-6 py-3 bg-red-600 hover:bg-red-700 disabled:bg-gray-400 text-white font-bold rounded-lg"
                >
                  {mnTranslations.attack}
                </button>
                <button
                  onClick={() => makeMove("PASS")}
                  className="px-6 py-3 bg-gray-600 hover:bg-gray-700 text-white font-bold rounded-lg"
                >
                  {mnTranslations.pass}
                </button>
              </>
            )}
            
            {gameState.phase === "DEFEND" && gameState.defender === playerId && (
              <>
                <button
                  onClick={() => makeMove("DEFEND")}
                  disabled={selectedCards.length === 0 || !myLegalMoves.some(m => selectedCards.includes(m))}
                  className="px-6 py-3 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white font-bold rounded-lg"
                >
                  {mnTranslations.defend}
                </button>
                <button
                  onClick={() => makeMove("PICKUP")}
                  className="px-6 py-3 bg-yellow-600 hover:bg-yellow-700 text-white font-bold rounded-lg"
                >
                  {mnTranslations.pickup}
                </button>
              </>
            )}
          </div>
        )}

        {/* My Hand */}
        <div className="bg-white/90 rounded-lg p-6">
          <h2 className="text-lg font-bold mb-4 text-center">
            {isMyTurn ? mnTranslations.yourTurn : mnTranslations.waiting}
          </h2>
          <Hand
            cards={myHand}
            onCardClick={(card) => toggleCardSelection(card.id)}
            selectedCards={selectedCards}
            legalMoves={myLegalMoves}
          />
        </div>

        {/* Game Status */}
        {gameState.finished && (
          <div className="bg-white rounded-lg p-6 text-center">
            <h2 className="text-2xl font-bold mb-4">Тоглолт дууслаа!</h2>
            <p>Ялагчид: {gameState.winnerOrder.join(", ")}</p>
          </div>
        )}
      </div>
    </main>
  );
}
