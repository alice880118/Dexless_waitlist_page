"use client";

import PixelAvatar from "./PixelAvatar";

export type CardStyle =
  | "green-dark"
  | "yellow-light"
  | "gray-dark"
  | "blue-light"
  | "indigo-dark"
  | "purple-bright";

export interface NodeData {
  id: string;
  username: string;
  role: string;
  score: number;
  date: string;
  style: CardStyle;
  x: number;
  y: number;
  delay: number;
}

const STYLE_CONFIG: Record<
  CardStyle,
  {
    outerBg: string;
    innerBg: string;
    titleBg: string;
    titleText: string;
    cornerColor: string;
    badgeBg: string;
    badgeText: string;
    iconStroke: string;
    iconFill: string;
    dateText: string;
    nameLabelBg: string;
    nameLabelText: string;
    borderColor: string;
  }
> = {
  "green-dark": {
    outerBg: "bg-[#1a2a10]",
    innerBg: "bg-[#0d1a08]",
    titleBg: "bg-[#1a2a10]/80",
    titleText: "text-[#8bc34a]",
    cornerColor: "bg-[#8bc34a]",
    badgeBg: "bg-[#8bc34a]",
    badgeText: "text-black",
    iconStroke: "#8bc34a",
    iconFill: "#1a2a10",
    dateText: "text-[#8bc34a]/40",
    nameLabelBg: "bg-[#1a2a10]",
    nameLabelText: "text-[#8bc34a]",
    borderColor: "border-[#8bc34a]/40",
  },
  "yellow-light": {
    outerBg: "bg-[#c8d84a]",
    innerBg: "bg-[#d4e05a]",
    titleBg: "bg-[#c8d84a]/80",
    titleText: "text-[#1a1a10]",
    cornerColor: "bg-[#8b9a20]",
    badgeBg: "bg-[#1a1a10]",
    badgeText: "text-[#c8d84a]",
    iconStroke: "#1a1a10",
    iconFill: "#b0c040",
    dateText: "text-[#4a5010]/60",
    nameLabelBg: "bg-[#b0c040]",
    nameLabelText: "text-[#1a1a10]",
    borderColor: "border-[#8b9a20]/60",
  },
  "gray-dark": {
    outerBg: "bg-[#1a1e24]",
    innerBg: "bg-[#0f1318]",
    titleBg: "bg-[#1a1e24]/80",
    titleText: "text-[#8a9bae]",
    cornerColor: "bg-[#5a6a7a]",
    badgeBg: "bg-[#8a9bae]",
    badgeText: "text-black",
    iconStroke: "#8a9bae",
    iconFill: "#1a1e24",
    dateText: "text-[#5a6a7a]/50",
    nameLabelBg: "bg-[#1a1e24]",
    nameLabelText: "text-[#8a9bae]",
    borderColor: "border-[#5a6a7a]/40",
  },
  "blue-light": {
    outerBg: "bg-[#7aabdb]",
    innerBg: "bg-[#8ebde8]",
    titleBg: "bg-[#7aabdb]/80",
    titleText: "text-[#0a1020]",
    cornerColor: "bg-[#4a7ab0]",
    badgeBg: "bg-[#0a1020]",
    badgeText: "text-[#7aabdb]",
    iconStroke: "#0a1020",
    iconFill: "#6a9ac8",
    dateText: "text-[#2a4a6a]/60",
    nameLabelBg: "bg-[#6a9ac8]",
    nameLabelText: "text-[#0a1020]",
    borderColor: "border-[#4a7ab0]/60",
  },
  "indigo-dark": {
    outerBg: "bg-[#1a1a30]",
    innerBg: "bg-[#0f0f20]",
    titleBg: "bg-[#1a1a30]/80",
    titleText: "text-[#6a7aff]",
    cornerColor: "bg-[#6a7aff]",
    badgeBg: "bg-[#6a7aff]",
    badgeText: "text-black",
    iconStroke: "#6a7aff",
    iconFill: "#1a1a30",
    dateText: "text-[#6a7aff]/40",
    nameLabelBg: "bg-[#1a1a30]",
    nameLabelText: "text-[#6a7aff]",
    borderColor: "border-[#6a7aff]/40",
  },
  "purple-bright": {
    outerBg: "bg-[#7a3aef]",
    innerBg: "bg-[#8a4aff]",
    titleBg: "bg-[#7a3aef]/80",
    titleText: "text-[#e8e0ff]",
    cornerColor: "bg-[#5020c0]",
    badgeBg: "bg-[#e8e0ff]",
    badgeText: "text-[#3a1a80]",
    iconStroke: "#1a0a40",
    iconFill: "#6a30d0",
    dateText: "text-[#c8b8ff]/60",
    nameLabelBg: "bg-[#c8b8ff]/60",
    nameLabelText: "text-[#1a0a40]",
    borderColor: "border-[#5020c0]/60",
  },
};

export const GLOW_COLORS: Record<CardStyle, string> = {
  "green-dark": "139,195,74",
  "yellow-light": "200,216,74",
  "gray-dark": "138,155,174",
  "blue-light": "122,171,219",
  "indigo-dark": "106,122,255",
  "purple-bright": "138,74,255",
};

export default function NodeCard({
  node,
  className = "",
}: {
  node: NodeData;
  className?: string;
}) {
  const s = STYLE_CONFIG[node.style];

  return (
    <div
      className={`w-52 select-none ${s.outerBg} rounded border ${s.borderColor} relative ${className}`}
    >
      {/* Corner dots */}
      <div className={`absolute -left-1 -top-1 h-2.5 w-2.5 ${s.cornerColor}`} />
      <div className={`absolute -right-1 -top-1 h-2.5 w-2.5 ${s.cornerColor}`} />
      <div className={`absolute -bottom-1 -left-1 h-2.5 w-2.5 ${s.cornerColor}`} />
      <div className={`absolute -bottom-1 -right-1 h-2.5 w-2.5 ${s.cornerColor}`} />

      {/* Title bar — shows role name */}
      <div
        className={`${s.titleBg} border-b ${s.borderColor} px-3 py-1.5 text-center`}
      >
        <span className={`text-[11px] tracking-wide ${s.titleText}`}>
          {node.role || node.username}
        </span>
      </div>

      {/* Avatar area — animated pixel avatar unique per user */}
      <div
        className={`${s.innerBg} mx-3 mt-3 mb-2 flex h-20 items-center justify-center rounded`}
      >
        <PixelAvatar
          stroke={s.iconStroke}
          fill={s.iconFill}
          username={node.username}
        />
      </div>

      {/* Name + score row */}
      <div className="mx-3 mb-1 flex items-center gap-1">
        <div
          className={`${s.nameLabelBg} flex-1 border ${s.borderColor} px-2 py-1`}
        >
          <span className={`text-[10px] ${s.nameLabelText}`}>
            {node.username}
          </span>
        </div>
        <div className={`${s.badgeBg} px-2 py-1`}>
          <span className={`text-[11px] font-bold ${s.badgeText}`}>
            {node.score}
          </span>
        </div>
      </div>

      {/* Date */}
      <div className="px-3 pb-2">
        <span className={`text-[9px] ${s.dateText}`}>{node.date}</span>
      </div>
    </div>
  );
}
