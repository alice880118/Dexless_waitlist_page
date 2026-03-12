"use client";

import { useEffect, useState, useCallback, useRef } from "react";
import NodeCard, { type NodeData, type CardStyle } from "./NodeCard";
import TopBar from "./TopBar";
import JoinCard, { type Step } from "./JoinCard";
import { waitlistDatabase } from "@/lib/waitlist-db";

const CARD_STYLES: CardStyle[] = [
  "green-dark",
  "yellow-light",
  "gray-dark",
  "blue-light",
  "indigo-dark",
  "purple-bright",
];

const DB_ROLES = waitlistDatabase.map((e) => e.role);
const DB_CODES = waitlistDatabase.map((e) => e.code);

function randomNode(id?: string): NodeData {
  const style = CARD_STYLES[Math.floor(Math.random() * CARD_STYLES.length)];
  const idx = Math.floor(Math.random() * DB_ROLES.length);
  const role = DB_ROLES[idx];
  const code = DB_CODES[idx];
  const username = code;
  const score = Math.floor(Math.random() * 500) + 100;
  const day = String(Math.floor(Math.random() * 28) + 1).padStart(2, "0");
  const h = String(Math.floor(Math.random() * 24)).padStart(2, "0");
  const m = String(Math.floor(Math.random() * 60)).padStart(2, "0");
  const s = String(Math.floor(Math.random() * 60)).padStart(2, "0");

  return {
    id: id ?? `node-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    username,
    role,
    score,
    date: `2026-03-${day} ${h}:${m}:${s}`,
    style,
    x: 5 + Math.random() * 80,
    y: 8 + Math.random() * 78,
    delay: Math.random() * 3,
  };
}

function randomUserCard(): NodeData {
  const style = CARD_STYLES[Math.floor(Math.random() * CARD_STYLES.length)];
  const score = Math.floor(Math.random() * 500) + 100;
  return {
    id: `user-card-${Date.now()}`,
    username: "NEW_USER",
    role: "The Newcomer",
    score,
    date: "2026-03-15 05:01:46",
    style,
    x: 0,
    y: 0,
    delay: 0,
  };
}

interface ChatBubble {
  id: string;
  text: string;
  x: number;
  y: number;
  exiting: boolean;
}

interface Ripple {
  id: string;
  x: number;
  y: number;
  color: string;
  username: string;
}

interface DragTrail {
  id: string;
  x: number;
  y: number;
  node: NodeData;
}

export default function WaitlistPage() {
  const [nodes, setNodes] = useState<NodeData[]>([]);
  const [fadingOut, setFadingOut] = useState<Set<string>>(new Set());
  const [mounted, setMounted] = useState(false);
  const [chatBubbles, setChatBubbles] = useState<ChatBubble[]>([]);
  const [ripples, setRipples] = useState<Ripple[]>([]);
  const [clickedCard, setClickedCard] = useState<NodeData | null>(null);
  const [randomReveal, setRandomReveal] = useState<NodeData | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [dragTrails, setDragTrails] = useState<DragTrail[]>([]);
  const [hoverTooltip, setHoverTooltip] = useState<{
    x: number;
    y: number;
    username: string;
  } | null>(null);

  const [step, setStep] = useState<Step>("code");
  const [code, setCode] = useState("");
  const [email, setEmail] = useState("");
  const [username, setUsername] = useState("");
  const [roleName, setRoleName] = useState("");
  const [userCard, setUserCard] = useState<NodeData>(randomUserCard);
  const [flyingAway, setFlyingAway] = useState(false);
  const [flyTarget, setFlyTarget] = useState({ x: 0, y: 0 });
  const [codeError, setCodeError] = useState("");
  const [panelReappeared, setPanelReappeared] = useState(false);

  const showBackground = step === "code" || step === "default";

  const dragThrottle = useRef(0);
  const containerRef = useRef<HTMLDivElement>(null);

  const bgMusicRef = useRef<HTMLAudioElement | null>(null);
  const bgMusicStarted = useRef(false);
  const cardFlySoundRef = useRef<HTMLAudioElement | null>(null);
  const notifPingRef = useRef<HTMLAudioElement | null>(null);

  const startBgMusic = useCallback(() => {
    if (bgMusicStarted.current) return;
    bgMusicStarted.current = true;
    const audio = new Audio("/game-bg.mp3");
    audio.loop = true;
    audio.volume = 0.3;
    audio.play().catch(() => {});
    bgMusicRef.current = audio;
  }, []);

  const playCardFlySound = useCallback(() => {
    if (!cardFlySoundRef.current) {
      cardFlySoundRef.current = new Audio("/card-fly-sound.mp3");
      cardFlySoundRef.current.volume = 0.6;
    }
    const a = cardFlySoundRef.current;
    a.currentTime = 0;
    a.play().catch(() => {});
  }, []);

  const playNotifPing = useCallback(() => {
    if (!notifPingRef.current) {
      notifPingRef.current = new Audio("/notification-ping.mp3");
      notifPingRef.current.volume = 0.5;
    }
    const a = notifPingRef.current;
    a.currentTime = 0;
    a.play().catch(() => {});
  }, []);

  useEffect(() => {
    const initial = Array.from({ length: 10 }, (_, i) =>
      randomNode(`init-${i}`)
    );
    setNodes(initial);
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!mounted || !showBackground) return;
    const interval = setInterval(() => {
      setNodes((prev) => {
        if (prev.length === 0) return prev;
        const removeIdx = Math.floor(Math.random() * prev.length);
        const removeId = prev[removeIdx].id;

        setFadingOut((f) => new Set(f).add(removeId));
        setTimeout(() => {
          setFadingOut((f) => {
            const next = new Set(f);
            next.delete(removeId);
            return next;
          });
          setNodes((curr) => {
            const filtered = curr.filter((n) => n.id !== removeId);
            if (filtered.length < 10) {
              return [...filtered, randomNode()];
            }
            return filtered;
          });
        }, 600);

        return prev;
      });
    }, 5000);
    return () => clearInterval(interval);
  }, [mounted, showBackground]);

  useEffect(() => {
    if (!mounted || !showBackground) return;
    const interval = setInterval(() => {
      setNodes((prev) => {
        if (prev.length < 10) return [...prev, randomNode()];
        return prev;
      });
    }, 3000);
    return () => clearInterval(interval);
  }, [mounted, showBackground]);

  useEffect(() => {
    if (!mounted || !showBackground) return;
    const interval = setInterval(() => {
      const node = randomNode("reveal");
      setRandomReveal(node);
      setTimeout(() => setRandomReveal(null), 4000);
    }, 8000);
    return () => clearInterval(interval);
  }, [mounted, showBackground]);

  const handleSendMessage = useCallback((text: string) => {
    const bubble: ChatBubble = {
      id: `chat-${Date.now()}`,
      text,
      x: 20 + Math.random() * 60,
      y: 30 + Math.random() * 40,
      exiting: false,
    };
    setChatBubbles((prev) => [...prev, bubble]);
    setTimeout(() => {
      setChatBubbles((prev) =>
        prev.map((b) => (b.id === bubble.id ? { ...b, exiting: true } : b))
      );
    }, 4000);
    setTimeout(() => {
      setChatBubbles((prev) => prev.filter((b) => b.id !== bubble.id));
    }, 4800);
  }, []);

  const handleGridHover = useCallback(
    (e: React.MouseEvent) => {
      if (isDragging || !showBackground) return;
      const gridSize = 60;
      const gridX = Math.round(e.clientX / gridSize) * gridSize;
      const gridY = Math.round(e.clientY / gridSize) * gridSize;
      const idx = Math.abs(Math.floor(gridX * 7 + gridY * 13)) % DB_ROLES.length;
      const uname = DB_ROLES[idx];

      setHoverTooltip({ x: gridX, y: gridY, username: uname });

      const ripple: Ripple = {
        id: `ripple-${Date.now()}-${Math.random()}`,
        x: gridX,
        y: gridY,
        color: `hsl(${(gridX + gridY) % 360}, 60%, 60%)`,
        username: uname,
      };

      setRipples((prev) => [...prev.slice(-5), ripple]);
      setTimeout(() => {
        setRipples((prev) => prev.filter((r) => r.id !== ripple.id));
      }, 800);
    },
    [isDragging, showBackground]
  );

  const handleGridClick = useCallback(
    (e: React.MouseEvent) => {
      if (!showBackground) return;
      if ((e.target as HTMLElement).closest("[data-interactive]")) return;
      const node = randomNode("clicked");
      setClickedCard(node);
    },
    [showBackground]
  );

  const handleDragStart = useCallback(() => {
    if (!showBackground) return;
    setIsDragging(true);
    setDragTrails([]);
  }, [showBackground]);

  const handleDragMove = useCallback(
    (e: React.MouseEvent) => {
      if (!isDragging || !showBackground) return;
      const now = Date.now();
      if (now - dragThrottle.current < 120) return;
      dragThrottle.current = now;

      const trail: DragTrail = {
        id: `trail-${now}`,
        x: e.clientX,
        y: e.clientY,
        node: randomNode(`drag-${now}`),
      };

      setDragTrails((prev) => [...prev.slice(-6), trail]);
      setTimeout(() => {
        setDragTrails((prev) => prev.filter((t) => t.id !== trail.id));
      }, 1200);
    },
    [isDragging, showBackground]
  );

  const handleDragEnd = useCallback(() => {
    setIsDragging(false);
  }, []);

  const handleCodeSubmit = useCallback(async () => {
    if (!code.trim()) return;
    startBgMusic();
    setCodeError("");

    try {
      const res = await fetch("/api/waitlist/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ inputCode: code.trim() }),
      });
      const data = await res.json();

      if (res.ok) {
        const validCode = data.code || code.trim();
        const role = data.role || "Unknown";
        setUsername(validCode);
        setRoleName(role);

        const card = randomUserCard();
        card.username = validCode;
        card.role = role;
        setUserCard(card);

        setRandomReveal(null);
        setClickedCard(null);
        playNotifPing();
        setStep("email");
      } else {
        setCodeError(data.message || "Invalid Code");
      }
    } catch {
      setCodeError("Network error, please try again");
    }
  }, [code, startBgMusic, playNotifPing]);

  const handleEmailSubmit = useCallback(async () => {
    if (!email.trim()) return;

    try {
      await fetch("/api/waitlist/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ inputCode: username, userEmail: email.trim() }),
      });
    } catch {
      // silently continue
    }

    playNotifPing();
    setStep("done");

    setTimeout(() => {
      const targetX = (Math.random() - 0.5) * window.innerWidth * 0.5;
      const targetY = -(window.innerHeight * 0.2 + Math.random() * 150);
      setFlyTarget({ x: targetX, y: targetY });
      setFlyingAway(true);
      playCardFlySound();

      setPanelReappeared(true);
      playNotifPing();
      setStep("default");
      setCode("");
      setEmail("");
      setCodeError("");

      setTimeout(() => {
        setPanelReappeared(false);
      }, 1000);

      setTimeout(() => {
        const newBgNode: NodeData = {
          ...userCard,
          id: `user-joined-${Date.now()}`,
          x: 10 + Math.random() * 70,
          y: 8 + Math.random() * 60,
          delay: 0,
        };
        setNodes((prev) => [...prev.slice(0, 9), newBgNode]);
        setFlyingAway(false);
      }, 1800);
    }, 2000);
  }, [email, username, userCard, playNotifPing, playCardFlySound]);

  const handleReset = useCallback(() => {
    setStep("code");
    setCode("");
    setEmail("");
    setCodeError("");
    setFlyingAway(false);
  }, []);

  if (!mounted) return null;

  return (
    <div
      ref={containerRef}
      className="grid-background relative min-h-screen overflow-hidden bg-[#0a0a0a]"
      onMouseMove={(e) => {
        handleGridHover(e);
        handleDragMove(e);
      }}
      onClick={(e) => { startBgMusic(); handleGridClick(e); }}
      onMouseDown={(e) => { startBgMusic(); handleDragStart(); }}
      onMouseUp={handleDragEnd}
      onMouseLeave={handleDragEnd}
    >
      {/* Scanline */}
      <div className="scanline pointer-events-none fixed inset-0 z-[1] h-full w-full" />

      {/* Ambient glow */}
      <div className="pointer-events-none fixed inset-0 z-[1]">
        <div className="absolute left-1/4 top-1/3 h-48 w-48 rounded-full bg-purple-600/5 blur-[80px] md:h-96 md:w-96 md:blur-[120px]" />
        <div className="absolute bottom-1/4 right-1/4 h-48 w-48 rounded-full bg-indigo-600/5 blur-[80px] md:h-96 md:w-96 md:blur-[120px]" />
      </div>

      {/* Top bar */}
      <div data-interactive>
        <TopBar onSend={handleSendMessage} />
      </div>

      {/* Floating node cards */}
      <div
        className={`pointer-events-none fixed inset-0 z-[2] overflow-hidden ${
          showBackground ? "bg-layer-visible" : "bg-layer-hidden"
        }`}
      >
        {/* Connection lines */}
        <svg className="absolute inset-0 h-full w-full opacity-[0.07]">
          {nodes.slice(0, 6).map((node, i) => {
            const next = nodes[(i + 1) % nodes.length];
            return (
              <line
                key={`line-${node.id}`}
                x1={`${node.x + 5}%`}
                y1={`${node.y + 3}%`}
                x2={`${next.x + 5}%`}
                y2={`${next.y + 3}%`}
                stroke="rgba(99, 102, 241, 0.5)"
                strokeWidth="0.5"
                strokeDasharray="4 8"
              />
            );
          })}
        </svg>

        {/* Small dots */}
        {Array.from({ length: 20 }, (_, i) => {
          const seed = i * 31 + 7;
          const x = ((Math.sin(seed) * 10000) % 1000) / 10;
          const y = ((Math.cos(seed) * 10000) % 1000) / 10;
          const colors = [
            "bg-purple-500/40",
            "bg-emerald-500/40",
            "bg-indigo-500/40",
            "bg-yellow-500/40",
          ];
          return (
            <div
              key={`dot-${i}`}
              className={`node-pulse absolute h-1.5 w-1.5 rounded-full ${colors[i % 4]}`}
              style={{
                left: `${Math.abs(x)}%`,
                top: `${Math.abs(y)}%`,
                animationDelay: `${i * 0.5}s`,
              }}
            />
          );
        })}

        {/* Node cards — scale down on smaller screens */}
        {nodes.map((node) => (
          <div
            key={node.id}
            className={`float-animation absolute origin-top-left scale-[0.65] transition-all duration-500 xs:scale-75 md:scale-90 lg:scale-100 ${
              fadingOut.has(node.id) ? "animate-fade-out" : "animate-fade-in-up"
            }`}
            style={{
              left: `${node.x}%`,
              top: `${node.y}%`,
              animationDelay: `${node.delay}s`,
            }}
          >
            <NodeCard node={node} />
          </div>
        ))}
      </div>

      {/* Hover ripples */}
      {showBackground &&
        ripples.map((r) => (
          <div
            key={r.id}
            className="animate-ripple pointer-events-none fixed z-[3] h-20 w-20 rounded-full border-2"
            style={{
              left: r.x,
              top: r.y,
              borderColor: r.color,
            }}
          />
        ))}

      {/* Hover tooltip */}
      {showBackground && hoverTooltip && (
        <div
          className="pointer-events-none fixed z-[4] -translate-x-1/2 rounded border border-indigo-500/30 bg-[#0a0a14]/90 px-3 py-1.5 text-[10px] text-indigo-300 backdrop-blur-sm"
          style={{
            left: hoverTooltip.x,
            top: hoverTooltip.y - 30,
          }}
        >
          {hoverTooltip.username}
        </div>
      )}

      {/* Chat bubbles */}
      {chatBubbles.map((bubble) => (
        <div
          key={bubble.id}
          className={`pointer-events-none fixed z-[5] ${
            bubble.exiting ? "animate-fade-out" : "animate-bubble-in"
          }`}
          style={{
            left: `${bubble.x}%`,
            top: `${bubble.y}%`,
          }}
        >
          <div className="relative inline-flex flex-col items-center">
            {/* Corner dots */}
            <div className="absolute -left-[3px] -top-[3px] h-1.5 w-1.5 bg-white" />
            <div className="absolute -right-[3px] -top-[3px] h-1.5 w-1.5 bg-white" />
            <div className="absolute -bottom-[10px] -left-[3px] h-1.5 w-1.5 bg-white" />
            <div className="absolute -bottom-[10px] -right-[3px] h-1.5 w-1.5 bg-white" />
            {/* Bubble body */}
            <div className="border border-[#bdbdbd] bg-[rgba(189,189,189,0.26)] px-[74px] py-[10px]">
              <span
                className="whitespace-nowrap text-[16px] leading-normal text-white"
                style={{
                  fontFamily: "'VT323', monospace",
                  fontFeatureSettings: "'lnum' 1, 'tnum' 1",
                }}
              >
                {bubble.text}
              </span>
            </div>
            {/* Tail — centered */}
            <div className="h-0 w-0 border-l-[6px] border-r-[6px] border-t-[7px] border-l-transparent border-r-transparent border-t-[#bdbdbd]" />
          </div>
        </div>
      ))}

      {/* Clicked card overlay */}
      {showBackground && clickedCard && (
        <div
          className="fixed inset-0 z-[20] flex items-center justify-center bg-black/40 px-4 backdrop-blur-sm"
          onClick={(e) => {
            e.stopPropagation();
            setClickedCard(null);
          }}
          data-interactive
        >
          <div
            className="animate-fade-in-up"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-3 text-center text-[10px] tracking-widest text-indigo-400/60 xs:text-xs">
              CURRENT_WAITLIST_ENTRY
            </div>
            <NodeCard node={clickedCard} className="scale-100 md:scale-125" />
            <div className="mt-4 text-center text-[10px] text-indigo-400/30">
              click anywhere to close
            </div>
          </div>
        </div>
      )}

      {/* Random reveal */}
      {showBackground && randomReveal && !clickedCard && (
        <div className="pointer-events-none fixed bottom-24 right-4 z-[6] xs:right-8">
          <div className="animate-fade-in-up scale-75 origin-bottom-right xs:scale-90 md:scale-100">
            <div className="mb-2 text-[10px] tracking-widest text-indigo-400/50">
              WAITLIST_RANDOM_REVEAL
            </div>
            <NodeCard node={randomReveal} />
          </div>
        </div>
      )}

      {/* Drag trails */}
      {showBackground &&
        dragTrails.map((trail) => (
          <div
            key={trail.id}
            className="animate-trail pointer-events-none fixed z-[4]"
            style={{
              left: trail.x - 104,
              top: trail.y - 80,
            }}
          >
            <NodeCard node={trail.node} className="scale-[0.55] opacity-60 xs:scale-75" />
          </div>
        ))}

      {/* Main content */}
      <main
        className="relative z-10 flex min-h-screen flex-col items-center justify-end px-2 pb-4 pt-28 xs:px-4 xs:pb-8 xs:pt-16 md:pt-16"
        data-interactive
      >
        <JoinCard
          step={step}
          code={code}
          email={email}
          username={username}
          roleName={roleName}
          userCard={userCard}
          flyingAway={flyingAway}
          flyTarget={flyTarget}
          codeError={codeError}
          panelReappeared={panelReappeared}
          onCodeChange={(v) => {
            setCode(v);
            setCodeError("");
          }}
          onEmailChange={setEmail}
          onCodeSubmit={handleCodeSubmit}
          onEmailSubmit={handleEmailSubmit}
          onReset={handleReset}
        />
      </main>
    </div>
  );
}
