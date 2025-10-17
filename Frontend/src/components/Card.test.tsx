import { render, screen, fireEvent } from "@testing-library/react";
import Card from "./Card";

it("renders title and subtitle", () => {
  render(<Card title="User • 5" subtitle="(Root)" />);
  expect(screen.getByText("User • 5")).toBeInTheDocument();
  expect(screen.getByText("(Root)")).toBeInTheDocument();
});

it("shows reply button and triggers handler", () => {
  const onReplyClick = vi.fn();
  render(<Card title="t" showReply onReplyClick={onReplyClick} />);
  fireEvent.click(screen.getByText("Reply"));
  expect(onReplyClick).toHaveBeenCalled();
});
