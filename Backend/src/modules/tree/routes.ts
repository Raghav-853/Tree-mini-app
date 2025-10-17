import { Router } from "express";
import { Schema, model, Types } from "mongoose";
import { z } from "zod";
import { requireAuth } from "../../middleware/auth";

const NodeSchema = new Schema(
  {
    value: { type: Number, required: true },
    op: {
      type: String,
      enum: ["add", "sub", "mul", "div", null],
      default: null,
    },
    delta: { type: Number, default: null },
    parentId: { type: Types.ObjectId, ref: "Node", default: null, index: true },
    authorId: {
      type: Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

NodeSchema.index({ parentId: 1, createdAt: 1 });

const NodeModel = model("Node", NodeSchema);

const createRootSchema = z.object({ value: z.number() });
const replySchema = z.object({
  op: z.enum(["add", "sub", "mul", "div"]),
  delta: z.number(),
});

const router = Router();

// List recent root discussions
router.get("/", async (_req, res) => {
  const limit = 25;
  const roots = await NodeModel.find({ parentId: null })
    .sort({ createdAt: -1 })
    .limit(limit)
    .populate({ path: "authorId", select: "username" });
  res.json({ roots });
});

router.post("/", requireAuth, async (req, res) => {
  const parsed = createRootSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid input" });
    return;
  }
  const node = await NodeModel.create({
    value: parsed.data.value,
    op: null,
    delta: null,
    parentId: null,
    authorId: req.user!.userId,
  });
  res.status(201).json({ id: node._id, value: node.value });
});

router.get("/:rootId", async (req, res) => {
  const rootId = req.params.rootId;
  const root = await NodeModel.findById(rootId).populate({
    path: "authorId",
    select: "username",
  });
  if (!root) {
    res.status(404).json({ error: "Not found" });
    return;
  }
  // Traverse entire subtree starting from rootId
  const all: any[] = [root];
  let frontier: Types.ObjectId[] = [root._id as Types.ObjectId];
  while (frontier.length > 0) {
    const children = await NodeModel.find({
      parentId: { $in: frontier },
    }).populate({ path: "authorId", select: "username" });
    if (children.length === 0) break;
    all.push(...children);
    frontier = children.map((c) => c._id as Types.ObjectId);
  }
  res.json({ nodes: all });
});

router.post("/:parentId/reply", requireAuth, async (req, res) => {
  const parentId = req.params.parentId;
  const parsed = replySchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid input" });
    return;
  }
  const parent = await NodeModel.findById(parentId);
  if (!parent) {
    res.status(404).json({ error: "Parent not found" });
    return;
  }
  const { op, delta } = parsed.data;
  if (op === "div" && delta === 0) {
    res.status(400).json({ error: "Division by zero" });
    return;
  }
  const value = compute(parent.value, op, delta);
  const node = await NodeModel.create({
    value,
    op,
    delta,
    parentId: parent._id,
    authorId: req.user!.userId,
  });
  res.status(201).json({ id: node._id, value: node.value });
});

function compute(
  parent: number,
  op: "add" | "sub" | "mul" | "div",
  delta: number
): number {
  switch (op) {
    case "add":
      return parent + delta;
    case "sub":
      return parent - delta;
    case "mul":
      return parent * delta;
    case "div":
      return parent / delta;
  }
}

export default router;
