import React from "react";
import { HeroId } from "../game/types";

export const AvengersEmblem: React.FC<{ className?: string }> = ({
  className = "w-7 h-7",
}) => (
  <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
    <circle cx="32" cy="32" r="28" stroke="#38bdf8" strokeWidth="3.5" />
    <path
      d="M35 12L20 50h7l4-10h11l3 10h7L40 12h-5zm-1.5 22l4.5-12 3.5 12h-8z"
      fill="#f8fafc"
    />
    <path d="M13 38h22l-3-5h11l-9 10V38H13z" fill="#ef4444" />
  </svg>
);

export const HeroEmblem: React.FC<{
  heroId: HeroId;
  className?: string;
}> = ({ heroId, className = "w-6 h-6" }) => {
  switch (heroId) {
    case "spiderman":
      return (
        <svg viewBox="0 0 64 64" fill="none" className={className}>
          <ellipse cx="32" cy="36" rx="11" ry="15" fill="#ef4444" stroke="#0f172a" strokeWidth="2.5" />
          <circle cx="32" cy="21" r="6.5" fill="#ef4444" stroke="#0f172a" strokeWidth="2.5" />
          <path
            d="M22 25L10 15M21 31L7 30M22 38L9 46M25 44L16 56M42 25L54 15M43 31L57 30M42 38L55 46M39 44L48 56"
            stroke="#f8fafc"
            strokeWidth="2.6"
            strokeLinecap="round"
          />
        </svg>
      );
    case "superman":
      return (
        <svg viewBox="0 0 64 64" fill="none" className={className}>
          <polygon
            points="16,14 48,14 56,26 32,54 8,26"
            fill="#dc2626"
            stroke="#facc15"
            strokeWidth="3.5"
          />
          <path
            d="M39 21H26l-3 7h14c4 0 6 3 5 7s-5 6-11 6H23"
            stroke="#facc15"
            strokeWidth="4.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );
    case "batman":
      return (
        <svg viewBox="0 0 64 64" fill="none" className={className}>
          <ellipse cx="32" cy="32" rx="26" ry="16" fill="#facc15" stroke="#09090b" strokeWidth="2.5" />
          <path
            d="M11 32c5-6 9-6 13-1l4-9 4 5 4-5 4 9c4-5 8-5 13 1-6 2-10 6-12 10-3-4-6-4-9 2-3-6-6-6-9-2-2-4-6-8-12-10z"
            fill="#09090b"
          />
        </svg>
      );
    case "thor":
      return (
        <svg viewBox="0 0 64 64" fill="none" className={className}>
          <rect x="14" y="13" width="36" height="22" rx="4" fill="#cbd5e1" stroke="#38bdf8" strokeWidth="2.5" />
          <rect x="29" y="35" width="6" height="19" rx="2" fill="#92400e" />
          <path d="M22 20l6 4-4 5 10-6-5-3" stroke="#38bdf8" strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      );
    case "ironman":
      return (
        <svg viewBox="0 0 64 64" fill="none" className={className}>
          <circle cx="32" cy="32" r="22" fill="#b91c1c" stroke="#fbbf24" strokeWidth="3.5" />
          <polygon points="32,18 46,40 18,40" fill="#38bdf8" stroke="#f8fafc" strokeWidth="2" />
          <circle cx="32" cy="32" r="5" fill="#e0f2fe" />
        </svg>
      );
    case "hulk":
      return (
        <svg viewBox="0 0 64 64" fill="none" className={className}>
          <rect x="14" y="16" width="36" height="30" rx="8" fill="#22c55e" stroke="#14532d" strokeWidth="3" />
          <path d="M23 16v13M32 16v13M41 16v13M19 36h26" stroke="#14532d" strokeWidth="3" strokeLinecap="round" />
        </svg>
      );
    case "cap":
      return (
        <svg viewBox="0 0 64 64" fill="none" className={className}>
          <circle cx="32" cy="32" r="25" fill="#dc2626" />
          <circle cx="32" cy="32" r="19" fill="#f8fafc" />
          <circle cx="32" cy="32" r="13" fill="#dc2626" />
          <circle cx="32" cy="32" r="8" fill="#1d4ed8" />
          <polygon points="32,25 34,30 39,30 35,33 36,38 32,35 28,38 29,33 25,30 30,30" fill="#f8fafc" />
        </svg>
      );
    case "black_panther":
      return (
        <svg viewBox="0 0 64 64" fill="none" className={className}>
          <path
            d="M18 14l6 10h16l6-10 3 22-17 16L15 36l3-22z"
            fill="#18181b"
            stroke="#a855f7"
            strokeWidth="3"
          />
          <path d="M22 30l6 3M42 30l-6 3" stroke="#f8fafc" strokeWidth="2.8" strokeLinecap="round" />
        </svg>
      );
    case "doctor_strange":
      return (
        <svg viewBox="0 0 64 64" fill="none" className={className}>
          <circle cx="32" cy="32" r="23" stroke="#f59e0b" strokeWidth="3" />
          <rect x="18" y="18" width="28" height="28" stroke="#f59e0b" strokeWidth="2.5" />
          <ellipse cx="32" cy="32" rx="13" ry="7.5" fill="#10b981" stroke="#fbbf24" strokeWidth="2.5" />
          <circle cx="32" cy="32" r="3" fill="#064e3b" />
        </svg>
      );
    case "black_widow":
      return (
        <svg viewBox="0 0 64 64" fill="none" className={className}>
          <circle cx="32" cy="32" r="24" fill="#09090b" stroke="#06b6d4" strokeWidth="2.5" />
          <polygon points="20,16 44,16 32,32 44,48 20,48 32,32" fill="#ef4444" />
        </svg>
      );
    case "scarlet_witch":
      return (
        <svg viewBox="0 0 64 64" fill="none" className={className}>
          <path
            d="M14 44L22 20l10 10 10-10 8 24-18-8-18 8z"
            fill="#f43f5e"
            stroke="#fecdd3"
            strokeWidth="2.5"
          />
          <circle cx="32" cy="40" r="6" fill="#e11d48" />
        </svg>
      );
    case "hawkeye":
      return (
        <svg viewBox="0 0 64 64" fill="none" className={className}>
          <path d="M22 14c18 10 18 26 0 36" stroke="#c084fc" strokeWidth="4" strokeLinecap="round" />
          <line x1="22" y1="14" x2="22" y2="50" stroke="#e2e8f0" strokeWidth="2" />
          <line x1="14" y1="32" x2="50" y2="32" stroke="#f8fafc" strokeWidth="3" />
          <polygon points="52,32 44,27 44,37" fill="#c084fc" />
        </svg>
      );
  }
};
