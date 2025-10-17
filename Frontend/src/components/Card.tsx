import React from "react";

type CardProps = {
  title: string;
  subtitle?: string;
  depth?: number;
  showReply?: boolean;
  onReplyClick?: () => void;
  onClick?: () => void;
  children?: React.ReactNode;
};

export default function Card({
  title,
  subtitle,
  depth = 0,
  showReply,
  onReplyClick,
  onClick,
  children,
}: CardProps) {
  return (
    <div
      style={{
        marginLeft: depth * 24,
        border: "1px solid #ddd",
        borderRadius: 8,
        padding: 12,
        marginTop: 8,
        cursor: onClick ? "pointer" : "default",
      }}
      onClick={onClick}
    >
      <div style={{ fontWeight: 600, marginBottom: 6 }}>{title}</div>
      {subtitle && (
        <div style={{ color: "#666", marginBottom: 6 }}>{subtitle}</div>
      )}
      {children}
      {showReply && (
        <div style={{ marginTop: 8 }}>
          <button
            onClick={(e) => {
              e.stopPropagation();
              onReplyClick && onReplyClick();
            }}
          >
            Reply
          </button>
        </div>
      )}
    </div>
  );
}
