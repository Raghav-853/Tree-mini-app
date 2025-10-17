import { useState } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { api } from "../api/client";
import { getToken } from "../store/auth";
import { useNavigate } from "react-router-dom";
import Card from "../components/Card";

type RootDoc = {
  _id: string;
  value: number;
  createdAt: string;
  authorId: { _id: string; username: string } | string;
};

type RootsResponse = { roots: RootDoc[] };

export default function Home() {
  const [value, setValue] = useState<string>("");
  const navigate = useNavigate();
  const { data } = useQuery({
    queryKey: ["roots"],
    queryFn: () => api<RootsResponse>(`/api/tree`),
  });
  const createRoot = useMutation({
    mutationFn: async () =>
      api<{ id: string; value: number }>("/api/tree", {
        method: "POST",
        body: JSON.stringify({ value: Number(value) }),
      }),
    onSuccess: (data) => {
      navigate(`/tree/${data.id}`);
    },
  });

  const authed = !!getToken();

  return (
    <div>
      <h1>Computation Trees</h1>
      <p>Enter a number to start a new discussion (requires login):</p>
      <div style={{ display: "flex", gap: 8 }}>
        <input
          value={value}
          onChange={(e) => setValue(e.target.value)}
          placeholder="e.g. 5"
        />
        <button
          onClick={() => createRoot.mutate()}
          disabled={!authed || !value}
        >
          Create Root
        </button>
      </div>
      {!authed && <p style={{ color: "#c00" }}>Login to create or reply.</p>}

      <h2 style={{ marginTop: 24 }}>Recent discussions</h2>
      <div>
        {data?.roots.map((r) => {
          const authorName =
            typeof r.authorId === "string" ? r.authorId : r.authorId?.username;
          return (
            <Card
              key={r._id}
              title={`${authorName || "Unknown"} • ${r.value}`}
              subtitle="(Root)"
              showReply={false}
              onClick={() => navigate(`/tree/${r._id}`)}
            />
          );
        })}
      </div>
    </div>
  );
}
