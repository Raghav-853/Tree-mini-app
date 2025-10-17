import { NextFunction, Request, Response } from "express";

export function errorHandler(
  err: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction
): void {
  const known = typeof err === "object" && err !== null && (err as any).status;
  if (known) {
    const e = err as any;
    res.status(e.status || 400).json({ error: e.message || "Bad Request" });
    return;
  }
  console.error("Unhandled error:", err);
  res.status(500).json({ error: "Internal Server Error" });
}
