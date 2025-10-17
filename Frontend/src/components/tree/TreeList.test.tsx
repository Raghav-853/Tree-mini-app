import { render, screen, fireEvent } from "@testing-library/react";
import { TreeList } from "./TreeList";
import type { NodeDoc } from "./TreeList";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

function renderTree(children: Partial<NodeDoc>[] = [], authed = false) {
  // Seed localStorage token for auth state
  if (authed) localStorage.setItem("token", "t");
  else localStorage.removeItem("token");
  const nodes: any[] = [
    {
      _id: "root",
      value: 5,
      op: null,
      delta: null,
      parentId: null,
      authorId: { _id: "u", username: "u" },
      createdAt: "",
    },
    ...children.map((c, i) => ({
      _id: `c${i}`,
      value: 5,
      op: "add",
      delta: 1,
      parentId: "root",
      authorId: { _id: "u2", username: "u2" },
      createdAt: "",
      ...c,
    })),
  ];
  const qc = new QueryClient();
  render(
    <QueryClientProvider client={qc}>
      <TreeList rootId="root" nodes={nodes as any} />
    </QueryClientProvider>
  );
}

it("shows login message when clicking reply logged out", () => {
  renderTree([{ _id: "n1" }], false);
  fireEvent.click(screen.getAllByText("Reply")[0]);
  expect(screen.getByText("Login to reply.")).toBeInTheDocument();
});

it("blocks div by 0 on submit", () => {
  renderTree([{ _id: "n1" }], true);
  fireEvent.click(screen.getAllByText("Reply")[0]);
  fireEvent.change(screen.getByDisplayValue("add"), {
    target: { value: "div" },
  });
  const delta = screen.getByPlaceholderText("delta");
  fireEvent.change(delta, { target: { value: "0" } });
  fireEvent.click(screen.getByText("Submit"));
  expect(screen.getByText("Cannot divide by 0.")).toBeInTheDocument();
});
