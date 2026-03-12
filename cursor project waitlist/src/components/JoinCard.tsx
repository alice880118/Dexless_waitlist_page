"use client";

import { useState, useCallback, useRef, useEffect } from "react";
import NodeCard, { type NodeData, GLOW_COLORS } from "./NodeCard";
import { useClickSound } from "@/lib/useClickSound";

interface GhostTrail {
  id: string;
  x: number;
  y: number;
}

function SpeechBubble() {
  return (
    <div className="relative mb-0">
      <div className="relative">
        <div className="absolute -left-[3px] -top-[3px] h-1.5 w-1.5 bg-white" />
        <div className="absolute -right-[3px] -top-[3px] h-1.5 w-1.5 bg-white" />
        <div className="absolute -bottom-[3px] -left-[3px] h-1.5 w-1.5 bg-white" />
        <div className="absolute -bottom-[3px] -right-[3px] h-1.5 w-1.5 bg-white" />
        <div className="border border-white/40 bg-[#555]/80 px-6 py-2 backdrop-blur-sm xs:px-10 xs:py-2.5">
          <span
            className="text-sm text-white xs:text-base"
            style={{ fontFamily: "'VT323', monospace" }}
          >
            Welcome join!
          </span>
        </div>
      </div>
      <div className="mx-auto h-0 w-0 border-l-[8px] border-r-[8px] border-t-[10px] border-l-transparent border-r-transparent border-t-[#555]/80" />
    </div>
  );
}


export type Step = "code" | "email" | "done" | "default";

interface JoinCardProps {
  step: Step;
  code: string;
  email: string;
  username: string;
  roleName: string;
  userCard: NodeData;
  flyingAway: boolean;
  flyTarget: { x: number; y: number };
  codeError: string;
  panelReappeared: boolean;
  onCodeChange: (v: string) => void;
  onEmailChange: (v: string) => void;
  onCodeSubmit: () => void;
  onEmailSubmit: () => void;
  onReset: () => void;
}

function InputRow({
  value,
  type = "text",
  placeholder,
  buttonText,
  onChange,
  onSubmit,
}: {
  value: string;
  type?: string;
  placeholder: string;
  buttonText: string;
  onChange: (v: string) => void;
  onSubmit: () => void;
}) {
  const playClick = useClickSound();

  return (
    <div className="flex w-full max-w-[427px] items-center justify-center">
      <div
        className="flex flex-1 items-center border border-[#e0fe95] bg-[#0d0f10] px-[16px] py-[12px] xs:w-[323px] xs:flex-none"
      >
        <input
          type={type}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              playClick();
              onSubmit();
            }
          }}
          placeholder={placeholder}
          className="w-full bg-transparent text-[16px] leading-normal text-[#e3ff94] placeholder-[#e3ff94]/50 outline-none"
          style={{
            fontFamily: "'VT323', monospace",
            fontFeatureSettings: "'lnum' 1, 'tnum' 1",
          }}
        />
      </div>
      <button
        onClick={() => {
          playClick();
          onSubmit();
        }}
        className="shrink-0 whitespace-nowrap px-[23px] py-[12px] text-[16px] leading-normal font-normal text-[#181a1a] transition-all hover:brightness-110"
        style={{
          fontFamily: "'VT323', monospace",
          fontFeatureSettings: "'lnum' 1, 'tnum' 1",
          backgroundImage:
            "linear-gradient(91.3deg, #7053F3 0.43%, #76BAB2 43.75%, #E3FF94 94.77%)",
        }}
      >
        {buttonText}
      </button>
    </div>
  );
}

export default function JoinCard({
  step,
  code,
  email,
  username,
  roleName,
  userCard,
  flyingAway,
  flyTarget,
  codeError,
  panelReappeared,
  onCodeChange,
  onEmailChange,
  onCodeSubmit,
  onEmailSubmit,
  onReset,
}: JoinCardProps) {
  const isCardVisible =
    (step === "email" || step === "done") && !flyingAway;
  const isFlyingCard = flyingAway;

  const glowRgb = GLOW_COLORS[userCard.style];

  const [ghostTrails, setGhostTrails] = useState<GhostTrail[]>([]);
  const [cardOffset, setCardOffset] = useState({ x: 0, y: 0 });
  const isDraggingCard = useRef(false);
  const dragStart = useRef({ x: 0, y: 0 });
  const trailThrottle = useRef(0);

  const handleCardMouseDown = useCallback((e: React.MouseEvent) => {
    if (isFlyingCard) return;
    e.preventDefault();
    isDraggingCard.current = true;
    dragStart.current = { x: e.clientX - cardOffset.x, y: e.clientY - cardOffset.y };
  }, [isFlyingCard, cardOffset]);

  useEffect(() => {
    const onMouseMove = (e: MouseEvent) => {
      if (!isDraggingCard.current) return;
      const newX = e.clientX - dragStart.current.x;
      const newY = e.clientY - dragStart.current.y;
      setCardOffset({ x: newX, y: newY });

      const now = Date.now();
      if (now - trailThrottle.current < 80) return;
      trailThrottle.current = now;

      const trail: GhostTrail = {
        id: `ghost-${now}-${Math.random()}`,
        x: newX,
        y: newY,
      };
      setGhostTrails((prev) => [...prev.slice(-6), trail]);
      setTimeout(() => {
        setGhostTrails((prev) => prev.filter((t) => t.id !== trail.id));
      }, 600);
    };

    const onMouseUp = () => {
      isDraggingCard.current = false;
    };

    document.addEventListener("mousemove", onMouseMove);
    document.addEventListener("mouseup", onMouseUp);
    return () => {
      document.removeEventListener("mousemove", onMouseMove);
      document.removeEventListener("mouseup", onMouseUp);
    };
  }, []);

  useEffect(() => {
    if (isFlyingCard || !isCardVisible) {
      setCardOffset({ x: 0, y: 0 });
      setGhostTrails([]);
      isDraggingCard.current = false;
    }
  }, [isFlyingCard, isCardVisible]);

  return (
    <>
      {/* Full-screen radial glow behind user card */}
      {(isCardVisible || isFlyingCard) && (
        <div
          className={`pointer-events-none fixed inset-0 z-[14] ${
            isFlyingCard ? "animate-glow-fade-out" : "animate-glow-fade-in"
          }`}
          style={{
            background:
              `radial-gradient(circle at 50% 45%, rgba(${glowRgb},0.35) 0%, rgba(${glowRgb},0) 50%)`,
          }}
        />
      )}

      {/* Ghost trail copies */}
      {isCardVisible && ghostTrails.map((trail) => (
        <div
          key={trail.id}
          className="pointer-events-none fixed z-[15] animate-ghost-trail"
          style={{
            left: "50%",
            top: "50%",
            transform: `translate(calc(-50% + ${trail.x}px), calc(-50% + ${trail.y}px))`,
          }}
        >
          <NodeCard node={userCard} />
        </div>
      ))}

      {/* Centered user card overlay — pointer-events-none so it never blocks the bottom panel */}
      {(isCardVisible || isFlyingCard) && (
        <div
          className="pointer-events-none fixed inset-0 z-[15] flex items-center justify-center px-4"
        >
          {isFlyingCard ? (
            <div
              className="flex flex-col items-center gap-0 animate-fly-to-bg"
              style={{
                "--fly-x": `${flyTarget.x}px`,
                "--fly-y": `${flyTarget.y}px`,
              } as React.CSSProperties}
            >
              <SpeechBubble />
              <div className="relative">
                <NodeCard node={userCard} />
              </div>
            </div>
          ) : (
            <div className="animate-fade-in-up">
              <div
                className="flex flex-col items-center gap-0"
                style={{ transform: `translate(${cardOffset.x}px, ${cardOffset.y}px)` }}
              >
                <SpeechBubble />
                <div
                  className="pointer-events-auto relative float-animation"
                  style={{ cursor: "grab" }}
                  onMouseDown={handleCardMouseDown}
                >
                  <NodeCard node={userCard} />
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Bottom panel — z-20 keeps it above the card overlay */}
      <div className="relative z-20 mx-auto w-full max-w-[1005px] px-0">
        {!flyingAway && (
          <div
            className={`w-full border px-4 py-6 backdrop-blur-[9px] transition-all duration-500 xs:px-6 xs:py-8 ${
              step === "done"
                ? "border-[#bed47d] bg-[rgba(190,212,125,0.1)]"
                : "border-white/50 bg-[rgba(0,0,0,0.5)]"
            } ${panelReappeared ? "animate-panel-fade-in" : ""}`}
          >
            <div className="mx-auto flex max-w-[957px] flex-col items-center gap-3 xs:gap-[19px]">
              {step === "code" && (
                <>
                  <h1
                    className="text-center text-[28px] leading-normal text-white xs:text-[32px] md:text-[40px]"
                    style={{ fontFamily: "'Jersey 15', sans-serif" }}
                  >
                    Join the Waitlist!!
                  </h1>
                  <p
                    className="max-w-[469px] px-2 text-center text-sm leading-normal text-[#a7a7a7] xs:px-0 xs:text-base"
                    style={{ fontFamily: "'VT323', monospace" }}
                  >
                    Dexless AI is rewriting the rules of on-chain execution. The
                    waitlist is now open, but entry is strictly by invite only.
                  </p>
                  <div className="flex w-full flex-col items-center gap-2">
                    <InputRow
                      value={code}
                      placeholder="Enter Code..."
                      buttonText="Let's GO!"
                      onChange={onCodeChange}
                      onSubmit={onCodeSubmit}
                    />
                    {codeError && (
                      <span
                        className="text-sm text-red-400"
                        style={{ fontFamily: "'VT323', monospace" }}
                      >
                        {codeError}
                      </span>
                    )}
                  </div>
                  <p
                    className="text-center text-xs text-[#4a4a4a] underline xs:text-sm"
                    style={{ fontFamily: "'VT323', monospace" }}
                  >
                    Intellectual Property Statement
                  </p>
                </>
              )}

              {step === "email" && (
                <>
                  <h1
                    className="text-center text-[24px] leading-normal text-[#bed47d] xs:text-[32px] md:text-[40px]"
                    style={{ fontFamily: "'Jersey 15', sans-serif" }}
                  >
                    Hello, {roleName}, Welcome join!
                  </h1>
                  <p
                    className="max-w-[469px] px-2 text-center text-sm leading-normal text-[#a7a7a7] xs:px-0 xs:text-base"
                    style={{ fontFamily: "'VT323', monospace" }}
                  >
                    Hello, {roleName}, welcome to the fold! Please leave your
                    email address below, and we&apos;ll send an early-access
                    invitation to your inbox as soon as we launch.
                  </p>
                  <InputRow
                    value={email}
                    type="email"
                    placeholder="Enter Email..."
                    buttonText="Done!"
                    onChange={onEmailChange}
                    onSubmit={onEmailSubmit}
                  />
                  <p
                    className="text-center text-xs text-[#4a4a4a] underline xs:text-sm"
                    style={{ fontFamily: "'VT323', monospace" }}
                  >
                    Intellectual Property Statement
                  </p>
                </>
              )}

              {step === "done" && (
                <>
                  <h1
                    className="text-center text-[24px] leading-normal text-[#bed47d] xs:text-[32px] md:text-[40px]"
                    style={{ fontFamily: "'Jersey 15', sans-serif" }}
                  >
                    Welcome aboard, {roleName}!
                  </h1>
                  <p
                    className="max-w-[469px] px-2 text-center text-sm leading-normal text-[#a7a7a7] xs:px-0 xs:text-base"
                    style={{ fontFamily: "'VT323', monospace" }}
                  >
                    Mission Update: You are now officially in the queue for
                    early access. We&apos;ll beam the invite to your inbox
                    shortly
                  </p>
                </>
              )}

              {step === "default" && (
                <>
                  <h1
                    className="text-center text-[28px] leading-normal text-white xs:text-[32px] md:text-[40px]"
                    style={{ fontFamily: "'Jersey 15', sans-serif" }}
                  >
                    Join the Waitlist!!
                  </h1>
                  <p
                    className="max-w-[469px] px-2 text-center text-sm leading-normal text-[#a7a7a7] xs:px-0 xs:text-base"
                    style={{ fontFamily: "'VT323', monospace" }}
                  >
                    Dexless AI is rewriting the rules of on-chain execution.
                    The waitlist is now open, but entry is strictly by invite
                    only.
                  </p>
                  <div className="flex w-full flex-col items-center gap-2">
                    <InputRow
                      value={code}
                      placeholder="Enter Code..."
                      buttonText="Let's GO!"
                      onChange={onCodeChange}
                      onSubmit={() => {
                        if (code.trim()) {
                          onCodeSubmit();
                        } else {
                          onReset();
                        }
                      }}
                    />
                    {codeError && (
                      <span
                        className="text-sm text-red-400"
                        style={{ fontFamily: "'VT323', monospace" }}
                      >
                        {codeError}
                      </span>
                    )}
                  </div>
                  <p
                    className="text-center text-xs text-[#4a4a4a] underline xs:text-sm"
                    style={{ fontFamily: "'VT323', monospace" }}
                  >
                    Intellectual Property Statement
                  </p>
                </>
              )}
            </div>
          </div>
        )}
      </div>
    </>
  );
}
