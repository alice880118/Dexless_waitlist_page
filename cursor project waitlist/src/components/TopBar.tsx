"use client";

import { useState } from "react";
import { useClickSound } from "@/lib/useClickSound";

const stats = [
  { label: "TOTAL_WAITLIS", value: "12.4M" },
  { label: "TOTAL_PLATFORM_TRADING_VOLUME", value: "99.8%" },
  { label: "CURRENT_SYNC_RATE", value: "84.2%" },
];

export default function TopBar({
  onSend,
}: {
  onSend?: (text: string) => void;
}) {
  const [message, setMessage] = useState("");
  const [sent, setSent] = useState(false);
  const playClick = useClickSound();

  const handleSend = () => {
    if (message.trim()) {
      playClick();
      onSend?.(message.trim());
      setSent(true);
      setTimeout(() => setSent(false), 2000);
      setMessage("");
    }
  };

  return (
    <div
      className="fixed left-1/2 top-4 z-50 w-[calc(100%-32px)] max-w-[1005px] -translate-x-1/2 border border-white/50 bg-black/50 px-3 py-2 md:top-[68px] md:w-auto md:px-4"
      style={{ fontFamily: "'VT323', monospace" }}
    >
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:gap-6 lg:gap-[138px]">
        {/* Stats row */}
        <div className="flex items-center justify-between gap-3 md:gap-[35px]">
          {stats.map((stat) => (
            <div key={stat.label} className="flex min-w-0 flex-col">
              <span className="truncate text-[11px] leading-normal text-[#9a9a9a] md:text-[14px] lg:text-[16px]">
                {stat.label}
              </span>
              <span className="text-[18px] leading-normal text-white md:text-[20px] lg:text-[24px]">
                {stat.value}
              </span>
            </div>
          ))}
        </div>

        {/* Input row */}
        <div className="flex items-center">
          <div className="flex flex-1 items-center border border-white/50 bg-[#0d0f10] px-3 py-2 md:w-[260px] md:flex-none md:px-4 md:py-3 lg:w-[323px]">
            <input
              type="text"
              maxLength={30}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleSend()}
              placeholder="Say Something to me..."
              className="min-h-[1px] min-w-0 flex-1 bg-transparent text-[14px] text-white placeholder-white/60 outline-none md:text-[16px]"
            />
          </div>
          <button
            onClick={handleSend}
            className="shrink-0 bg-white px-4 py-2 text-[14px] text-[#181a1a] transition-all hover:bg-white/90 md:px-[23px] md:py-3 md:text-[16px]"
          >
            {sent ? "✓" : "Sent"}
          </button>
        </div>
      </div>
    </div>
  );
}
