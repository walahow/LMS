"use client";

import React from "react";
import type {
  FeedbackTone,
  OverallFeedback,
  QuestionFeedback,
} from "@/lib/student-feedback";

type ToneStyle = {
  bg: string;
  border: string;
  accent: string;
  badgeBg: string;
  shadow: string;
};

const TONE_STYLE: Record<FeedbackTone, ToneStyle> = {
  success: {
    bg: "var(--color-success-bg)",
    border: "var(--color-success-border)",
    accent: "var(--color-success)",
    badgeBg: "var(--color-surface)",
    shadow: "3px 3px 0px 0px var(--color-success-border)",
  },
  info: {
    bg: "var(--color-accent-dim)",
    border: "var(--color-accent)",
    accent: "var(--color-accent)",
    badgeBg: "var(--color-surface)",
    shadow: "3px 3px 0px 0px var(--color-accent)",
  },
  warning: {
    bg: "var(--color-warning-bg)",
    border: "var(--color-warning-border)",
    accent: "var(--color-warning)",
    badgeBg: "var(--color-surface)",
    shadow: "3px 3px 0px 0px var(--color-warning-border)",
  },
  danger: {
    bg: "var(--color-danger-bg)",
    border: "var(--color-danger-border)",
    accent: "var(--color-danger)",
    badgeBg: "var(--color-surface)",
    shadow: "3px 3px 0px 0px var(--color-danger-border)",
  },
  neutral: {
    bg: "var(--color-surface-dim)",
    border: "var(--color-border)",
    accent: "var(--color-text)",
    badgeBg: "var(--color-surface)",
    shadow: "var(--shadow-boxy-xs)",
  },
};

export function QuestionFeedbackBox({
  feedback,
}: {
  feedback: QuestionFeedback;
}) {
  const style = TONE_STYLE[feedback.tone];

  return (
    <div
      role="status"
      aria-label={feedback.badge}
      style={{
        padding: "13px 14px",
        backgroundColor: style.bg,
        border: `1.5px solid ${style.border}`,
        boxShadow: style.shadow,
        display: "flex",
        flexDirection: "column",
        gap: "8px",
      }}
    >
      {/* Mono badge header */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: "6px",
          flexWrap: "wrap",
        }}
      >
        <span
          className="font-mono"
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: "5px",
            padding: "2px 7px",
            backgroundColor: style.badgeBg,
            border: `1px solid ${style.border}`,
            color: style.accent,
            fontSize: "10px",
            fontWeight: 900,
            letterSpacing: "0.04em",
          }}
        >
          <span>{feedback.icon}</span>
          <span>{feedback.badge}</span>
        </span>
      </div>

      {/* Main title */}
      <p
        style={{
          margin: 0,
          fontSize: "13px",
          fontWeight: 800,
          lineHeight: 1.4,
          color: style.accent,
        }}
      >
        {feedback.title}
      </p>

      {/* Body feedback */}
      <p
        style={{
          margin: 0,
          fontSize: "12.5px",
          lineHeight: 1.5,
          color: "var(--color-text)",
        }}
      >
        {feedback.message}
      </p>

      {/* Actionable tip */}
      <div
        style={{
          paddingTop: "7px",
          borderTop: `1px dashed ${style.border}`,
          fontSize: "11.5px",
          lineHeight: 1.45,
          color: "var(--color-text-muted)",
          display: "flex",
          alignItems: "flex-start",
          gap: "6px",
        }}
      >
        <span
          className="font-mono"
          style={{ color: style.accent, fontWeight: 900, flexShrink: 0 }}
        >
          ➔
        </span>
        <span>{feedback.tip}</span>
      </div>
    </div>
  );
}

export function OverallFeedbackBanner({
  feedback,
  compact = false,
}: {
  feedback: OverallFeedback;
  compact?: boolean;
}) {
  const style = TONE_STYLE[feedback.tone];

  return (
    <div
      role="status"
      aria-label={feedback.badge}
      style={{
        width: "100%",
        padding: compact ? "12px 14px" : "14px 16px",
        backgroundColor: style.bg,
        border: `1.5px solid ${style.border}`,
        boxShadow: style.shadow,
        display: "flex",
        flexDirection: "column",
        gap: compact ? "5px" : "7px",
        textAlign: "left",
        position: "relative",
        zIndex: 1,
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
        <span
          className="font-mono"
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: "5px",
            padding: "2px 7px",
            backgroundColor: style.badgeBg,
            border: `1px solid ${style.border}`,
            color: style.accent,
            fontSize: "10px",
            fontWeight: 900,
            letterSpacing: "0.05em",
          }}
        >
          <span>{feedback.icon}</span>
          <span>{feedback.badge}</span>
        </span>
      </div>

      <p
        style={{
          margin: 0,
          fontSize: compact ? "13px" : "13.5px",
          fontWeight: 800,
          lineHeight: 1.35,
          color: style.accent,
        }}
      >
        {feedback.headline}
      </p>

      <p
        style={{
          margin: 0,
          fontSize: compact ? "12px" : "12.5px",
          lineHeight: 1.5,
          color: "var(--color-text)",
        }}
      >
        {feedback.message}
      </p>
    </div>
  );
}
