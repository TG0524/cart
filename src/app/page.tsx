"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import mnTranslations from "@/i18n/mn.json";

export default function Home() {
  const router = useRouter();
  const [roomCode, setRoomCode] = useState("");

  const createRoom = () => {
    const code = Math.random().toString(36).substring(2, 8).toUpperCase();
    router.push(`/room/${code}`);
  };

  const joinRoom = () => {
    if (roomCode.trim()) {
      router.push(`/room/${roomCode.trim().toUpperCase()}`);
    }
  };

  return (
    <main className="min-h-screen flex items-center justify-center bg-gradient-to-br from-green-600 to-blue-700">
      <div className="bg-white rounded-2xl shadow-2xl p-12 max-w-md w-full">
        <h1 className="text-6xl font-bold text-center mb-8 text-gray-800">
          {mnTranslations.title}
        </h1>
        
        <div className="space-y-4">
          <button
            onClick={createRoom}
            className="w-full bg-green-600 hover:bg-green-700 text-white font-bold py-4 px-6 rounded-lg transition-colors text-lg"
          >
            {mnTranslations.createRoom}
          </button>
          
          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-gray-300"></div>
            </div>
            <div className="relative flex justify-center text-sm">
              <span className="px-2 bg-white text-gray-500">эсвэл</span>
            </div>
          </div>
          
          <div className="space-y-2">
            <input
              type="text"
              placeholder={mnTranslations.roomCode}
              value={roomCode}
              onChange={(e) => setRoomCode(e.target.value)}
              onKeyPress={(e) => e.key === "Enter" && joinRoom()}
              className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:border-blue-500 focus:outline-none text-center uppercase"
            />
            <button
              onClick={joinRoom}
              disabled={!roomCode.trim()}
              className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed text-white font-bold py-4 px-6 rounded-lg transition-colors text-lg"
            >
              {mnTranslations.joinRoom}
            </button>
          </div>
        </div>
      </div>
    </main>
  );
}
