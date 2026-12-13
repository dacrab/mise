import { ConvexError } from "convex/values";
import { describe, expect, it, vi } from "vitest";
import type { Id } from "../../convex/_generated/dataModel";
import type { MutationCtx } from "../../convex/_generated/server";
import { checkRateLimit, LIMITS } from "../../convex/lib/rateLimit";

const USER_ID = "user-id" as Id<"users">;

type Constraint = { op: "eq" | "gte" | "lt"; field: string; value: unknown };

function makeCtx(rows: { _id: string; _creationTime: number }[]) {
  const withIndex = vi.fn((_index: string, build?: (q: unknown) => unknown) => {
    const constraints: Constraint[] = [];
    const q = {
      eq: (field: string, value: unknown) => {
        constraints.push({ op: "eq", field, value });
        return q;
      },
      gte: (field: string, value: unknown) => {
        constraints.push({ op: "gte", field, value });
        return q;
      },
      lt: (field: string, value: unknown) => {
        constraints.push({ op: "lt", field, value });
        return q;
      },
    };
    build?.(q);

    // eq constraints target userId/action, which every test row belongs to; only _creationTime ranges filter rows.
    const matched = rows.filter((row) =>
      constraints.every((c) => {
        if (c.field !== "_creationTime") return true;
        return c.op === "gte" ? row._creationTime >= (c.value as number) : row._creationTime < (c.value as number);
      }),
    );
    return {
      take: vi.fn(async (n: number) => matched.slice(0, n)),
      collect: vi.fn(async () => matched),
    };
  });
  const query = vi.fn(() => ({ withIndex }));
  const insert = vi.fn().mockResolvedValue("new-id");
  const deleteFn = vi.fn().mockResolvedValue(null);
  return {
    ctx: { db: { query, insert, delete: deleteFn } } as unknown as MutationCtx,
    query,
    withIndex,
    insert,
    deleteFn,
  };
}

describe("rate limits", () => {
  it("uses one-hour windows for all actions", () => {
    expect(LIMITS).toEqual({
      "recipe:create": { max: 10, windowMs: 3_600_000 },
      "recipe:update": { max: 120, windowMs: 3_600_000 },
      "bookmark:toggle": { max: 60, windowMs: 3_600_000 },
      "upload:generate": { max: 30, windowMs: 3_600_000 },
    });
  });

  it("queries by the user/action index and records each call", async () => {
    const { ctx, query, withIndex, insert } = makeCtx([]);
    await checkRateLimit(ctx, USER_ID, "recipe:create");

    expect(query).toHaveBeenCalledWith("rateLimits");
    expect(withIndex.mock.calls[0]?.[0]).toBe("by_user_action_creationTime");
    expect(insert).toHaveBeenCalledWith("rateLimits", { userId: USER_ID, action: "recipe:create" });
  });

  it("rejects once the window is full without recording the call", async () => {
    const rows = Array.from({ length: LIMITS["recipe:create"].max }, (_, index) => ({
      _id: `recent-${index}`,
      _creationTime: Date.now(),
    }));
    const { ctx, insert } = makeCtx(rows);

    await expect(checkRateLimit(ctx, USER_ID, "recipe:create")).rejects.toThrow(ConvexError);
    expect(insert).not.toHaveBeenCalled();
  });

  it("allows the last slot and ignores expired records", async () => {
    const rows = [
      ...Array.from({ length: LIMITS["recipe:create"].max - 1 }, (_, index) => ({
        _id: `recent-${index}`,
        _creationTime: Date.now(),
      })),
      { _id: "expired", _creationTime: 1 },
    ];
    const { ctx, deleteFn, insert } = makeCtx(rows);

    await checkRateLimit(ctx, USER_ID, "recipe:create");
    expect(deleteFn).toHaveBeenCalledWith("expired");
    expect(insert).toHaveBeenCalledTimes(1);
  });
});
