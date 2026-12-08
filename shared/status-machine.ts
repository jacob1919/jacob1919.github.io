/**
 * INPUT: shared/types.ts
 * OUTPUT: 有限状态机归约器（将增量状态事件折叠为状态节点、迁移边 Diff 与分维度轨迹）
 * POS: 个人状态机核心逻辑（构建期与测试共用，零外部依赖）
 */

import type {
  SiteStatus,
  StatusEventInput,
  StatusField,
  StatusFieldChange,
  StatusMachine,
  StatusNode,
  StatusTrackEntry,
  StatusTransition,
} from "./types";

export const STATUS_FIELDS: readonly StatusField[] = [
  "reading",
  "playing",
  "listening",
  "focus",
];

function diffDays(fromDate: string, toDate: string): number | undefined {
  const start = Date.parse(fromDate);
  const end = Date.parse(toDate);
  if (Number.isNaN(start) || Number.isNaN(end)) return undefined;
  const days = Math.round((end - start) / 86_400_000);
  return days >= 0 ? days : undefined;
}

function stateSignature(state: SiteStatus): string {
  return STATUS_FIELDS.map(f => (state[f] ?? "").trim()).join("||");
}

function cleanValue(value: unknown): string | undefined {
  if (typeof value !== "string") return undefined;
  const trimmed = value.trim();
  return trimmed || undefined;
}

export function buildStatusMachine(
  rawEvents: StatusEventInput[],
  fallbackStatus?: SiteStatus
): StatusMachine {
  const events: StatusEventInput[] =
    rawEvents.length > 0
      ? rawEvents
      : fallbackStatus &&
          STATUS_FIELDS.some(f => Boolean(cleanValue(fallbackStatus[f])))
        ? [
            {
              id: "S0",
              date: new Date().toISOString().slice(0, 10),
              trigger: "init",
              ...fallbackStatus,
            },
          ]
        : [];

  const nodes: StatusNode[] = [];
  const transitions: StatusTransition[] = [];
  const tracks: Record<StatusField, StatusTrackEntry[]> = {
    reading: [],
    playing: [],
    listening: [],
    focus: [],
  };

  const seenSignatures = new Map<string, string>();
  let runningState: SiteStatus = {};

  events.forEach((event, index) => {
    const id = event.id?.trim() || `S${index}`;
    const date = (event.date || "").trim().slice(0, 10) || "—";
    const trigger = event.trigger?.trim() || (index === 0 ? "init" : "update");
    const note = cleanValue(event.note);

    const prevState: SiteStatus = { ...runningState };
    const nextState: SiteStatus = { ...runningState };
    const changes: StatusFieldChange[] = [];

    for (const field of STATUS_FIELDS) {
      if (field in event) {
        const prevVal = prevState[field];
        const nextVal = cleanValue(event[field]);
        nextState[field] = nextVal;
        if (prevVal !== nextVal) {
          changes.push({ field, from: prevVal, to: nextVal });
          if (nextVal) {
            tracks[field].push({
              stateId: id,
              date,
              value: nextVal,
              trigger,
              note,
            });
          }
        }
      }
    }

    const sig = stateSignature(nextState);
    const revisitedOf = seenSignatures.get(sig);
    if (!revisitedOf) {
      seenSignatures.set(sig, id);
    }

    const prevNode = nodes[index - 1];
    const dwellDaysFromPrev = prevNode
      ? diffDays(prevNode.date, date)
      : undefined;

    const node: StatusNode = {
      id,
      index,
      date,
      trigger,
      note,
      state: nextState,
      changes,
      dwellDaysFromPrev,
      revisitedOf,
      isCurrent: index === events.length - 1,
    };
    nodes.push(node);

    if (prevNode) {
      transitions.push({
        id: `T${index}`,
        fromId: prevNode.id,
        toId: node.id,
        date,
        trigger,
        note,
        dwellDays: dwellDaysFromPrev,
        changes,
      });
    }

    runningState = nextState;
  });

  return {
    nodes,
    transitions,
    current: nodes.length > 0 ? nodes[nodes.length - 1] : null,
    tracks,
  };
}
