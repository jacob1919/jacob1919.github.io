import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { buildStatusMachine } from "../shared/status-machine";
import type { StatusEventInput } from "../shared/types";

describe("Status Finite State Machine", () => {
  it("folds incremental status transitions into nodes, edges, diffs, and tracks", () => {
    const machine = buildStatusMachine([
      {
        date: "2026-10-21",
        trigger: "init",
        reading: "DDIA",
        playing: "Disco Elysium",
        listening: "Synthwave",
        focus: "Minimalism",
      },
      {
        date: "2026-11-10",
        trigger: "new-game",
        note: "沉迷小丑牌",
        playing: "Balatro",
      },
      {
        date: "2026-12-01",
        trigger: "back",
        playing: "Disco Elysium",
      },
    ]);

    expect(machine.nodes).toHaveLength(3);
    expect(machine.transitions).toHaveLength(2);
    expect(machine.current?.id).toBe("S2");
    expect(machine.current?.isCurrent).toBe(true);
    expect(machine.nodes[0].isCurrent).toBe(false);

    // State S1 carries over unchanged fields and records only playing delta
    expect(machine.nodes[1].state).toEqual({
      reading: "DDIA",
      playing: "Balatro",
      listening: "Synthwave",
      focus: "Minimalism",
    });
    expect(machine.nodes[1].changes).toEqual([
      { field: "playing", from: "Disco Elysium", to: "Balatro" },
    ]);
    expect(machine.nodes[1].dwellDaysFromPrev).toBe(20);

    // State S2 returns to S0 signature -> detected as revisit
    expect(machine.nodes[2].revisitedOf).toBe("S0");
    expect(machine.tracks.playing.map(e => e.value)).toEqual([
      "Disco Elysium",
      "Balatro",
      "Disco Elysium",
    ]);
    expect(machine.tracks.reading).toHaveLength(1);
  });

  it("falls back to site.json status when event list is empty", () => {
    const machine = buildStatusMachine([], {
      reading: "SICP",
      focus: "Compilers",
    });
    expect(machine.nodes).toHaveLength(1);
    expect(machine.current?.state.reading).toBe("SICP");
    expect(machine.transitions).toHaveLength(0);
  });

  it("loads repository content/status.json cleanly", () => {
    const rootDir = path.resolve(import.meta.dirname, "..");
    const raw = JSON.parse(
      fs.readFileSync(path.join(rootDir, "content", "status.json"), "utf-8")
    ) as StatusEventInput[];
    const machine = buildStatusMachine(raw);

    expect(machine.nodes.length).toBeGreaterThanOrEqual(2);
    expect(machine.current?.state.reading).toBeTruthy();
    expect(machine.current?.state.playing).toBeTruthy();
  });
});
