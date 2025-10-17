import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "../../api/client";
import Card from "../Card";
import { getToken } from "../../store/auth";

export type NodeDoc = {
  _id: string;
  value: number;
  op: "add" | "sub" | "mul" | "div" | null;
  delta: number | null;
  parentId: string | null;
  authorId: { _id: string; username: string } | string;
  createdAt: string;
};

export function TreeList({
  rootId,
  nodes,
  depth = 0,
}: {
  rootId: string;
  nodes: NodeDoc[];
  depth?: number;
}) {
  const queryClient = useQueryClient();
  const children = nodes.filter((n) => n.parentId === rootId);
  const [opById, setOpById] = useState<
    Record<string, "add" | "sub" | "mul" | "div">
  >({});
  const [deltaById, setDeltaById] = useState<Record<string, string>>({});
  const [showFormById, setShowFormById] = useState<Record<string, boolean>>({});
  const [errorById, setErrorById] = useState<Record<string, string | null>>({});
  const authed = !!getToken();
  const reply = useMutation({
    mutationFn: async ({
      parentId,
      op,
      delta,
    }: {
      parentId: string;
      op: "add" | "sub" | "mul" | "div";
      delta: number;
    }) =>
      api(`/api/tree/${parentId}/reply`, {
        method: "POST",
        body: JSON.stringify({ op, delta }),
      }),
    onSuccess: () => queryClient.invalidateQueries(),
    onError: (e: any) => {
      setErrorById((s) => ({
        ...s,
        [currentTargetId]: e?.message || "Failed to reply.",
      }));
    },
  });

  let currentTargetId = ""; // mutated before calling mutate

  return (
    <ul style={{ listStyle: "none", padding: 0 }}>
      {children.map((ch) => {
        const authorName =
          typeof ch.authorId === "string" ? ch.authorId : ch.authorId?.username;
        const op = opById[ch._id] || "add";
        const delta = Number(deltaById[ch._id] || "");
        return (
          <li key={ch._id}>
            <Card
              title={`${authorName || "Unknown"} • ${ch.value}`}
              subtitle={ch.parentId ? `(${ch.op} ${ch.delta})` : "(Root)"}
              depth={depth + 1}
              showReply
              onReplyClick={() => {
                if (!authed) {
                  setErrorById((s) => ({ ...s, [ch._id]: "Login to reply." }));
                  return;
                }
                setErrorById((s) => ({ ...s, [ch._id]: null }));
                setShowFormById((s) => ({ ...s, [ch._id]: !s[ch._id] }));
              }}
            >
              {errorById[ch._id] && (
                <p style={{ color: "#c00", margin: "6px 0" }}>
                  {errorById[ch._id]}
                </p>
              )}
              {showFormById[ch._id] && (
                <div style={{ display: "flex", gap: 6, marginTop: 8 }}>
                  <select
                    value={op}
                    onChange={(e) =>
                      setOpById((s) => ({
                        ...s,
                        [ch._id]: e.target.value as any,
                      }))
                    }
                  >
                    <option value="add">add</option>
                    <option value="sub">sub</option>
                    <option value="mul">mul</option>
                    <option value="div">div</option>
                  </select>
                  <input
                    placeholder="delta"
                    value={deltaById[ch._id] || ""}
                    onChange={(e) =>
                      setDeltaById((s) => ({ ...s, [ch._id]: e.target.value }))
                    }
                  />
                  <button
                    onClick={() => {
                      if (op === "div" && delta === 0) {
                        setErrorById((s) => ({
                          ...s,
                          [ch._id]: "Cannot divide by 0.",
                        }));
                        return;
                      }
                      setErrorById((s) => ({ ...s, [ch._id]: null }));
                      currentTargetId = ch._id;
                      reply.mutate({ parentId: ch._id, op, delta });
                    }}
                    disabled={!deltaById[ch._id]}
                  >
                    Submit
                  </button>
                </div>
              )}
            </Card>
            <TreeList rootId={ch._id} nodes={nodes} depth={depth + 1} />
          </li>
        );
      })}
    </ul>
  );
}
