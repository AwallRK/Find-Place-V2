"use client";
import React, { useState, useRef, useEffect } from "react";
import SpeechRecognition, { useSpeechRecognition } from "react-speech-recognition";
import Image from "next/image";
import "@fontsource/press-start-2p";

interface PlaceResult {
  name: string;
  formatted_address: string;
  geometry: {
    location: { lat: number; lng: number };
  };
  place_id: string;
}

interface Message {
  sender: "user" | "bot";
  text: string;
  places?: PlaceResult[];
}


export default function FindPlacesChat() {
  const [mounted, setMounted] = useState(false);
  useEffect(() => { setMounted(true); }, []);
  const [messages, setMessages] = useState<Message[]>([
    {
      sender: "bot",
      text: "Hi there! What kind of place are you looking for today? Try \"Coffee shops near Central Park\".",
    },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [location, setLocation] = useState<{ lat: number; lng: number } | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const {
    transcript,
    listening,
    resetTranscript,
    browserSupportsSpeechRecognition,
  } = useSpeechRecognition();

  // Get user location on mount
  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => setLocation({ lat: pos.coords.latitude, lng: pos.coords.longitude }),
        () => setLocation(null)
      );
    }
  }, []);

  // Scroll to bottom on new message
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // Auto-fill input and submit when speech ends
  useEffect(() => {
    if (!listening && transcript) {
      setInput(transcript);
      setTimeout(() => {
        document.getElementById("find-places-form")?.dispatchEvent(new Event("submit", { cancelable: true, bubbles: true }));
        resetTranscript();
      }, 100);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [listening]);

  const handleMicClick = (e: React.MouseEvent) => {
    e.preventDefault();
    if (!browserSupportsSpeechRecognition) return;
    if (!listening) {
      resetTranscript();
      SpeechRecognition.startListening({ language: "en-US" });
    } else {
      SpeechRecognition.stopListening();
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;
    const userMsg: Message = { sender: "user", text: input };
    setMessages((msgs) => [...msgs, userMsg]);
    setInput("");
    setLoading(true);
    try {
      const res = await fetch("/api/find-places", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt: input, lat: location?.lat, lng: location?.lng }),
      });
      if (!res.ok) throw new Error("Failed to fetch places");
      const places = await res.json();
      if (Array.isArray(places) && places.length > 0) {
        setMessages((msgs) => [
          ...msgs,
          {
            sender: "bot",
            text: `Here are some places I found:`,
            places,
          },
        ]);
      } else {
        setMessages((msgs) => [
          ...msgs,
          {
            sender: "bot",
            text: "Sorry, I couldn't find any places for that query.",
          },
        ]);
      }
    } catch {
      setMessages((msgs) => [
        ...msgs,
        {
          sender: "bot",
          text: "There was an error processing your request.",
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  if (!mounted) return null;
  return (
    <div className="max-w-xl mx-auto mt-12 bg-[#2d2d2d] rounded-2xl shadow-lg p-8 font-['Press_Start_2P',_monospace] border-4 border-[#3c3c3c]">
      <div className="text-center mb-5">
        <h2 className="text-3xl text-[#e3e3a1] drop-shadow-[2px_2px_0_#000]">Place Finder</h2>
      </div>
      <div className="min-h-[120px] max-h-96 overflow-y-auto flex flex-col gap-5 scrollbar-hide">
        {messages.map((msg, idx) => (
          <div
            key={idx}
            className={`flex items-end gap-2 ${msg.sender === "user" ? "justify-end" : "justify-start"}`}
          >
            {msg.sender === "bot" && (
              <div className="w-10 h-10 rounded bg-[#5e5e5e] flex items-center justify-center mb-1 overflow-hidden border-2 border-[#bfbf7a]">
                <Image src="/bot-icon.png" alt="Bot" width={40} height={40} />
              </div>
            )}
            <div
              className={`relative px-4 py-3 rounded-lg text-xs shadow-md max-w-[340px] break-words border-2 ${msg.sender === "bot"
                ? "bg-[#bfbf7a] text-[#222] border-[#e3e3a1]"
                : "bg-[#7ad07a] text-[#222] border-[#bfffbf]"
                } animate-fadeInUp font-['Press_Start_2P',_monospace]`}
            >
              <p className="m-0 leading-tight">{msg.text}</p>
              {msg.places && (
                <div className="mt-3 flex flex-col gap-4">
                  {msg.places.slice(0, 3).map((place) => (
                    <div key={place.place_id} className="border-2 border-[#e3e3a1] rounded-lg p-2 bg-[#fffde4]">
                      <strong className="block mb-1 text-[#2d2d2d]">{place.name}</strong>
                      <div className="text-[10px] text-[#666] mb-2">{place.formatted_address}</div>
                      <div className="rounded-lg overflow-hidden shadow border-2 border-[#bfbf7a]">
                        <iframe
                          title={place.name}
                          width="100%"
                          height="150"
                          className="border-0 w-full min-h-[180px] md:min-h-[240px]"
                          loading="lazy"
                          allowFullScreen
                          referrerPolicy="no-referrer-when-downgrade"
                          src={`https://www.google.com/maps/embed/v1/place?key=${process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY}&q=place_id:${place.place_id}`}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              )}
              {/* Bubble arrow */}
              <span
                className={`absolute top-4 w-0 h-0 border-t-8 border-b-8 ${msg.sender === "bot"
                  ? "-left-2 border-r-8 border-t-transparent border-b-transparent border-r-[#bfbf7a]"
                  : "-right-2 border-l-8 border-t-transparent border-b-transparent border-l-[#7ad07a]"
                  }`}
              />
            </div>
            {msg.sender === "user" && (
              <div className="w-10 h-10 rounded bg-[#7ad07a] flex items-center justify-center mb-1 overflow-hidden border-2 border-[#bfffbf]">
                <Image src="/user-icon.png" alt="User" width={40} height={40} />
              </div>
            )}
          </div>
        ))}
        <div ref={messagesEndRef} />
      </div>
      <form id="find-places-form" className="flex gap-2 mt-6" onSubmit={handleSubmit}>
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Type your message..."
          autoComplete="off"
          className="flex-1 px-4 py-2 rounded border-2 border-[#bfbf7a] bg-[#fffde4] text-[#222] focus:outline-none focus:ring-2 focus:ring-[#7ad07a] text-xs font-['Press_Start_2P',_monospace]"
          disabled={loading || listening}
        />
        <button
          type="button"
          aria-label={listening ? "Stop listening" : "Start speech input"}
          onClick={handleMicClick}
          disabled={loading || !browserSupportsSpeechRecognition}
          className={`px-3 py-2 rounded border-2 ${listening ? "bg-red-300 border-red-400" : "bg-[#bfbf7a] border-[#e3e3a1]"} text-[#222] font-bold text-xs transition-colors hover:bg-[#e3e3a1] disabled:bg-gray-300 disabled:cursor-not-allowed font-['Press_Start_2P',_monospace]`}
        >
          {listening ? (
            <span role="img" aria-label="Listening">🎤...</span>
          ) : (
            <span role="img" aria-label="Mic">🎤</span>
          )}
        </button>
        <button
          type="submit"
          aria-label="Send"
          disabled={loading}
          className="px-5 py-2 rounded bg-[#7ad07a] text-[#222] font-bold text-xs border-2 border-[#bfffbf] transition-colors hover:bg-[#bfffbf] disabled:bg-gray-300 disabled:cursor-not-allowed font-['Press_Start_2P',_monospace]"
        >
          {loading ? <span className="text-lg">...</span> : <span>Send</span>}
        </button>
      </form>
    </div>
  );
}
