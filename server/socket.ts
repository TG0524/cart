import { Server } from "socket.io";
import { init, applyMove, EngineState, EngineConfig } from "../src/game/engine";

interface RoomContext {
  state: EngineState;
  config: EngineConfig;
}

const rooms = new Map<string, RoomContext>();

export function registerSocket(httpServer: any) {
  const io = new Server(httpServer, {
    cors: { origin: "*" }
  });

  io.on("connection", (socket) => {
    console.log("Client connected:", socket.id);

    socket.on("ROOM:JOIN", ({ roomCode, playerId }: { roomCode: string; playerId: string }) => {
      socket.join(roomCode);
      const ctx = rooms.get(roomCode);
      if (ctx) {
        socket.emit("ROOM:STATE", ctx.state);
      }
      console.log(`Player ${playerId} joined room ${roomCode}`);
    });

    socket.on("GAME:START", ({ roomCode, config, seed }: { roomCode: string; config: EngineConfig; seed: string }) => {
      const state = init(config, seed);
      rooms.set(roomCode, { state, config });
      io.to(roomCode).emit("ROOM:STATE", state);
      console.log(`Game started in room ${roomCode}`);
    });

    socket.on("GAME:MOVE", ({ roomCode, playerId, move }: { roomCode: string; playerId: string; move: any }) => {
      const ctx = rooms.get(roomCode);
      if (!ctx) {
        socket.emit("GAME:ERROR", "Room not found");
        return;
      }

      try {
        console.log(`[SERVER] Move from ${playerId}:`, move.type, 'cards:', move.cards);
        console.log(`[SERVER] Before: phase=${ctx.state.phase}, table=${ctx.state.table.length}, undefended=${ctx.state.table.filter(t => !t.defense).length}`);
        
        const next = applyMove(ctx.state, playerId, move);
        
        console.log(`[SERVER] After: phase=${next.phase}, table=${next.table.length}, undefended=${next.table.filter(t => !t.defense).length}`);
        
        ctx.state = next;
        io.to(roomCode).emit("ROOM:STATE", next);
      } catch (e: any) {
        console.log(`[SERVER] Error:`, e.message);
        socket.emit("GAME:ERROR", e.message || "Invalid move");
      }
    });

    socket.on("disconnect", () => {
      console.log("Client disconnected:", socket.id);
    });
  });

  return io;
}
