import { useParams } from "react-router-dom";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "../api/client";
import { TreeList } from "../components/tree/TreeList";
import type { NodeDoc } from "../components/tree/TreeList";
import { useState } from "react";
import Card from "../components/Card";
import { getToken } from "../store/auth";

type NodesResponse = { nodes: NodeDoc[] };

export default function TreeView() {
  const { rootId } = useParams();
  const queryClient = useQueryClient();
  const { data, isLoading, isError } = useQuery({
    queryKey: ["tree", rootId],
    queryFn: () => api<NodesResponse>(`/api/tree/${rootId}`),
    enabled: !!rootId,
  });

  const authed = !!getToken();
  const [op, setOp] = useState<"add" | "sub" | "mul" | "div">("add");
  const [delta, setDelta] = useState<string>("");
  const [error, setError] = useState<string | null>(null);
  const [showRootForm, setShowRootForm] = useState<boolean>(false);
  const replyRoot = useMutation({
    mutationFn: async () =>
      api(`/api/tree/${rootId}/reply`, {
        method: "POST",
        body: JSON.stringify({ op, delta: Number(delta) }),
      }),
    onSuccess: () => {
      setDelta("");
      setShowRootForm(false);
      setError(null);
      queryClient.invalidateQueries({ queryKey: ["tree", rootId] });
    },
    onError: (e: any) => setError(e?.message || "Failed to reply."),
  });

  if (isLoading) return <p>Loading…</p>;
  if (isError || !data || !rootId) return <p>Not found</p>;

  const root = data.nodes.find((n) => n._id === rootId);
  const authorName =
    typeof root?.authorId === "string"
      ? root?.authorId
      : (root?.authorId as any)?.username;

  return (
    <div>
      <h2>Tree {rootId}</h2>

      <Card
        title={`${authorName || "Unknown"} • ${root?.value}`}
        subtitle="(Root)"
        depth={0}
        showReply
        onReplyClick={() => {
          if (!authed) {
            setError("Login to reply.");
            return;
          }
          setError(null);
          setShowRootForm((v) => !v);
        }}
      >
        {error && <p style={{ color: "#c00", margin: "6px 0" }}>{error}</p>}
        {showRootForm && (
          <div style={{ display: "flex", gap: 8, margin: "8px 0" }}>
            <select value={op} onChange={(e) => setOp(e.target.value as any)}>
              <option value="add">add</option>
              <option value="sub">sub</option>
              <option value="mul">mul</option>
              <option value="div">div</option>
            </select>
            <input
              value={delta}
              onChange={(e) => setDelta(e.target.value)}
              placeholder="delta"
            />
            <button
              onClick={() => {
                const d = Number(delta);
                if (op === "div" && d === 0) {
                  setError("Cannot divide by 0.");
                  return;
                }
                setError(null);
                replyRoot.mutate();
              }}
              disabled={!delta}
            >
              Submit
            </button>
          </div>
        )}
      </Card>

      <TreeList rootId={rootId} nodes={data.nodes} depth={0} />
    </div>
  );
}
