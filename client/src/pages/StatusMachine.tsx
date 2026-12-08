import { getStatusMachine } from "@/lib/content";
import { usePageTitle } from "@/lib/usePageTitle";
import type { StatusField, StatusNode } from "@shared/types";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Compass,
  Disc3,
  Gamepad2,
  Pause,
  Play,
  RotateCcw,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { Link, useSearch } from "wouter";

const FIELD_META: Record<
  StatusField,
  {
    label: string;
    icon: typeof BookOpen;
    textClass: string;
    dotColor: string;
    borderClass: string;
  }
> = {
  reading: {
    label: "在读",
    icon: BookOpen,
    textClass: "text-retro-green",
    dotColor: "var(--retro-green)",
    borderClass: "border-retro-green/60",
  },
  playing: {
    label: "在玩",
    icon: Gamepad2,
    textClass: "text-retro-amber",
    dotColor: "var(--retro-amber)",
    borderClass: "border-retro-amber/60",
  },
  listening: {
    label: "在听",
    icon: Disc3,
    textClass: "text-retro-cyan",
    dotColor: "var(--retro-cyan)",
    borderClass: "border-retro-cyan/60",
  },
  focus: {
    label: "关注",
    icon: Compass,
    textClass: "text-retro-green",
    dotColor: "var(--retro-green)",
    borderClass: "border-retro-green/60",
  },
};

const ALL_FIELDS: readonly StatusField[] = [
  "reading",
  "playing",
  "listening",
  "focus",
];

type TrackFilter = "all" | StatusField;

function isStatusField(v: string | null): v is StatusField {
  return Boolean(v && ALL_FIELDS.includes(v as StatusField));
}

export default function StatusMachinePage() {
  usePageTitle("状态机");

  const machine = getStatusMachine();
  const searchString = useSearch();

  const initialTrack = useMemo<TrackFilter>(() => {
    const param = new URLSearchParams(searchString).get("track");
    return isStatusField(param) ? param : "all";
  }, [searchString]);

  const [selectedIndex, setSelectedIndex] = useState<number>(() =>
    Math.max(0, machine.nodes.length - 1)
  );
  const [trackFilter, setTrackFilter] = useState<TrackFilter>(initialTrack);
  const [isPlaying, setIsPlaying] = useState(false);

  useEffect(() => {
    setTrackFilter(initialTrack);
  }, [initialTrack]);

  // Keyboard arrow navigation
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement
      ) {
        return;
      }
      if (e.key === "ArrowLeft") {
        setIsPlaying(false);
        setSelectedIndex(i => Math.max(0, i - 1));
      } else if (e.key === "ArrowRight") {
        setIsPlaying(false);
        setSelectedIndex(i => Math.min(machine.nodes.length - 1, i + 1));
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [machine.nodes.length]);

  // Auto-replay animation across states
  useEffect(() => {
    if (!isPlaying || machine.nodes.length <= 1) return;
    const timer = window.setInterval(() => {
      setSelectedIndex(prev => {
        if (prev >= machine.nodes.length - 1) {
          setIsPlaying(false);
          return prev;
        }
        return prev + 1;
      });
    }, 1500);
    return () => window.clearInterval(timer);
  }, [isPlaying, machine.nodes.length]);

  const handleTogglePlay = () => {
    if (machine.nodes.length <= 1) return;
    if (isPlaying) {
      setIsPlaying(false);
      return;
    }
    if (selectedIndex >= machine.nodes.length - 1) {
      setSelectedIndex(0);
    }
    setIsPlaying(true);
  };

  if (machine.nodes.length === 0) {
    return (
      <main className="py-14">
        <div className="container max-w-2xl">
          <div className="terminal-panel p-10 text-center text-sm text-retro-dim">
            暂无状态记录
          </div>
        </div>
      </main>
    );
  }

  const activeNode: StatusNode =
    machine.nodes[selectedIndex] ?? machine.nodes[machine.nodes.length - 1];
  const changeMap = new Map(activeNode.changes.map(c => [c.field, c]));

  // SVG Layout geometry
  const nodeW = 148;
  const nodeH = 74;
  const gapX = 112;
  const startX = 68;
  const centerY = 104;
  const svgWidth = Math.max(
    680,
    startX + machine.nodes.length * nodeW + Math.max(0, machine.nodes.length - 1) * gapX + 56
  );
  const svgHeight = 208;

  const getNodeX = (idx: number) => startX + idx * (nodeW + gapX);

  const visibleHistory =
    trackFilter === "all"
      ? [...machine.nodes].reverse()
      : [...machine.nodes]
          .filter(
            n =>
              n.index === 0
                ? Boolean(n.state[trackFilter])
                : n.changes.some(c => c.field === trackFilter)
          )
          .reverse();

  return (
    <main className="py-10 md:py-14">
      <div className="container space-y-8">
        <div className="flex items-center justify-between gap-4">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-xs text-retro-green-light hover:text-retro-green transition-colors"
          >
            <ArrowLeft size={14} />
            <span>返回首页</span>
          </Link>

          <div className="text-xs text-retro-dim">
            {machine.nodes.length} 状态 · {machine.transitions.length} 次迁移
          </div>
        </div>

        {/* Title & Playback Controls */}
        <section className="terminal-panel p-6 md:p-8 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <h1 className="text-2xl md:text-3xl font-bold text-retro-body">
                状态机
              </h1>
              {machine.current && (
                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 text-xs border border-retro-green/40 bg-retro-green/10 text-retro-green font-semibold">
                  <span className="w-1.5 h-1.5 rounded-full bg-retro-green animate-pulse" />
                  {machine.current.id}
                </span>
              )}
            </div>

            {machine.nodes.length > 1 && (
              <div className="flex items-center gap-2 text-xs">
                <button
                  type="button"
                  disabled={selectedIndex <= 0}
                  onClick={() => {
                    setIsPlaying(false);
                    setSelectedIndex(i => Math.max(0, i - 1));
                  }}
                  aria-label="上一状态"
                  className="p-2 border border-retro-border text-retro-green-light hover:text-retro-green hover:border-retro-green disabled:opacity-35 disabled:cursor-not-allowed transition-colors"
                >
                  <ChevronLeft size={14} />
                </button>

                <button
                  type="button"
                  onClick={handleTogglePlay}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-retro-border text-retro-green-light hover:text-retro-green hover:border-retro-green transition-colors"
                >
                  {isPlaying ? <Pause size={13} /> : <Play size={13} />}
                  <span>{isPlaying ? "暂停" : "回放迁移"}</span>
                </button>

                <button
                  type="button"
                  disabled={selectedIndex >= machine.nodes.length - 1}
                  onClick={() => {
                    setIsPlaying(false);
                    setSelectedIndex(i =>
                      Math.min(machine.nodes.length - 1, i + 1)
                    );
                  }}
                  aria-label="下一状态"
                  className="p-2 border border-retro-border text-retro-green-light hover:text-retro-green hover:border-retro-green disabled:opacity-35 disabled:cursor-not-allowed transition-colors"
                >
                  <ChevronRight size={14} />
                </button>
              </div>
            )}
          </div>

          {/* Interactive SVG Finite State Automaton */}
          <div className="border border-retro-border bg-retro-code overflow-x-auto">
            <svg
              width={svgWidth}
              height={svgHeight}
              viewBox={`0 0 ${svgWidth} ${svgHeight}`}
              className="block select-none"
              role="img"
              aria-label="个人状态迁移自动机"
            >
              <defs>
                <marker
                  id="fsm-arrow"
                  viewBox="0 0 10 10"
                  refX="8"
                  refY="5"
                  markerWidth="6"
                  markerHeight="6"
                  orient="auto-start-reverse"
                >
                  <path d="M 0 1.5 L 8.5 5 L 0 8.5 z" fill="var(--text-dim)" />
                </marker>
                <marker
                  id="fsm-arrow-active"
                  viewBox="0 0 10 10"
                  refX="8"
                  refY="5"
                  markerWidth="6"
                  markerHeight="6"
                  orient="auto-start-reverse"
                >
                  <path
                    d="M 0 1.5 L 8.5 5 L 0 8.5 z"
                    fill="var(--retro-green)"
                  />
                </marker>
              </defs>

              {/* Entry initial-state arrow -> S0 */}
              <circle
                cx={20}
                cy={centerY}
                r={4}
                fill="var(--retro-green)"
                opacity={0.75}
              />
              <line
                x1={24}
                y1={centerY}
                x2={startX - 6}
                y2={centerY}
                stroke="var(--retro-green)"
                strokeWidth={1.5}
                markerEnd="url(#fsm-arrow-active)"
              />

              {/* Transition Edges */}
              {machine.transitions.map((edge, idx) => {
                const x1 = getNodeX(idx) + nodeW;
                const x2 = getNodeX(idx + 1) - 4;
                const midX = (x1 + x2) / 2;
                const isActiveEdge = idx + 1 === selectedIndex;
                const deltaLabels = edge.changes
                  .map(c => FIELD_META[c.field].label)
                  .slice(0, 2)
                  .join("·");

                return (
                  <g
                    key={edge.id}
                    onClick={() => {
                      setIsPlaying(false);
                      setSelectedIndex(idx + 1);
                    }}
                    className="cursor-pointer"
                  >
                    <line
                      x1={x1}
                      y1={centerY}
                      x2={x2}
                      y2={centerY}
                      stroke={
                        isActiveEdge ? "var(--retro-green)" : "var(--text-dim)"
                      }
                      strokeWidth={isActiveEdge ? 2 : 1.5}
                      markerEnd={
                        isActiveEdge
                          ? "url(#fsm-arrow-active)"
                          : "url(#fsm-arrow)"
                      }
                    />
                    <text
                      x={midX}
                      y={centerY - 12}
                      textAnchor="middle"
                      fill={
                        isActiveEdge
                          ? "var(--retro-green)"
                          : "var(--text-secondary)"
                      }
                      fontSize="11"
                      fontFamily="var(--font-mono)"
                      fontWeight={isActiveEdge ? 700 : 500}
                    >
                      {edge.trigger}
                    </text>
                    <text
                      x={midX}
                      y={centerY + 18}
                      textAnchor="middle"
                      fill="var(--text-dim)"
                      fontSize="10"
                      fontFamily="var(--font-mono)"
                    >
                      {[
                        deltaLabels ? `Δ${deltaLabels}` : null,
                        edge.dwellDays !== undefined
                          ? `${edge.dwellDays}d`
                          : null,
                      ]
                        .filter(Boolean)
                        .join(" · ")}
                    </text>
                  </g>
                );
              })}

              {/* State Nodes */}
              {machine.nodes.map((node, idx) => {
                const x = getNodeX(idx);
                const y = centerY - nodeH / 2;
                const isSelected = idx === selectedIndex;
                const isCurrent = node.isCurrent;
                const changedFields =
                  idx === 0
                    ? ALL_FIELDS.filter(f => Boolean(node.state[f]))
                    : node.changes.map(c => c.field);

                return (
                  <g
                    key={node.id}
                    onClick={() => {
                      setIsPlaying(false);
                      setSelectedIndex(idx);
                    }}
                    className="cursor-pointer"
                  >
                    {/* Revisit dashed arc if returning to an earlier identical state */}
                    {node.revisitedOf && (
                      <text
                        x={x + nodeW / 2}
                        y={y - 10}
                        textAnchor="middle"
                        fill="var(--retro-amber)"
                        fontSize="10"
                        fontFamily="var(--font-mono)"
                      >
                        ↺ {node.revisitedOf}
                      </text>
                    )}

                    {/* Outer double-border for current/accepting state */}
                    {isCurrent && (
                      <rect
                        x={x - 4}
                        y={y - 4}
                        width={nodeW + 8}
                        height={nodeH + 8}
                        rx={3}
                        fill="none"
                        stroke="var(--retro-green)"
                        strokeWidth={1}
                        strokeDasharray={isSelected ? undefined : "3 3"}
                        opacity={0.7}
                      />
                    )}

                    <rect
                      x={x}
                      y={y}
                      width={nodeW}
                      height={nodeH}
                      rx={2}
                      fill={
                        isSelected ? "var(--bg-elevated)" : "var(--bg-surface)"
                      }
                      stroke={
                        isSelected
                          ? "var(--retro-green)"
                          : "var(--retro-border)"
                      }
                      strokeWidth={isSelected ? 2 : 1.25}
                    />

                    {/* State ID */}
                    <text
                      x={x + 12}
                      y={y + 22}
                      fill={
                        isSelected ? "var(--retro-green)" : "var(--text-body)"
                      }
                      fontSize="13"
                      fontWeight="700"
                      fontFamily="var(--font-mono)"
                    >
                      {node.id}
                    </text>

                    {/* Current badge */}
                    {isCurrent && (
                      <text
                        x={x + nodeW - 12}
                        y={y + 21}
                        textAnchor="end"
                        fill="var(--retro-green)"
                        fontSize="9"
                        fontWeight="700"
                        fontFamily="var(--font-mono)"
                      >
                        NOW
                      </text>
                    )}

                    {/* Date */}
                    <text
                      x={x + 12}
                      y={y + 42}
                      fill="var(--text-dim)"
                      fontSize="11"
                      fontFamily="var(--font-mono)"
                    >
                      {node.date}
                    </text>

                    {/* Mutated field indicator dots */}
                    {changedFields.map((field, dotIdx) => (
                      <circle
                        key={field}
                        cx={x + 16 + dotIdx * 12}
                        cy={y + 58}
                        r={3.5}
                        fill={FIELD_META[field].dotColor}
                      />
                    ))}

                    <text
                      x={x + nodeW - 12}
                      y={y + 61}
                      textAnchor="end"
                      fill="var(--text-secondary)"
                      fontSize="10"
                      fontFamily="var(--font-mono)"
                    >
                      {idx === 0
                        ? "INIT"
                        : `${node.changes.length} Δ`}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>

          {/* Active State Snapshot & Transition Diff */}
          <div className="space-y-4 pt-2">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="px-2 py-0.5 border border-retro-green bg-retro-green/10 text-retro-green font-bold">
                  {activeNode.id}
                </span>
                <span className="text-retro-body font-semibold">
                  {activeNode.date}
                </span>
                <span className="text-retro-dim">·</span>
                <span className="text-retro-amber">{activeNode.trigger}</span>
                {activeNode.dwellDaysFromPrev !== undefined && (
                  <>
                    <span className="text-retro-dim">·</span>
                    <span className="text-retro-dim">
                      距上一状态 {activeNode.dwellDaysFromPrev} 天
                    </span>
                  </>
                )}
                {activeNode.revisitedOf && (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 border border-retro-amber/40 bg-retro-amber/10 text-retro-amber">
                    <RotateCcw size={11} />
                    回到 {activeNode.revisitedOf}
                  </span>
                )}
              </div>

              {activeNode.note && (
                <p className="text-retro-green-light">{activeNode.note}</p>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {ALL_FIELDS.map(field => {
                const meta = FIELD_META[field];
                const Icon = meta.icon;
                const value = activeNode.state[field];
                const diff = activeNode.index > 0 ? changeMap.get(field) : undefined;

                return (
                  <div
                    key={field}
                    className={`p-3.5 bg-retro-dark border transition-colors ${
                      diff ? meta.borderClass : "border-retro-border"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 mb-1.5">
                      <span className="inline-flex items-center gap-1.5 text-[11px] text-retro-dim">
                        <Icon size={13} className={meta.textClass} />
                        <span>{meta.label}</span>
                      </span>
                      {diff && (
                        <span className="text-[10px] px-1.5 py-0.5 bg-retro-green/15 text-retro-green font-semibold">
                          迁移
                        </span>
                      )}
                    </div>

                    <div className="text-xs text-retro-body font-medium break-words">
                      {value || "—"}
                    </div>

                    {diff?.from && (
                      <div className="mt-2 pt-2 border-t border-retro-border/60 text-[11px] text-retro-dim flex items-center gap-1.5">
                        <span className="line-through truncate">
                          {diff.from}
                        </span>
                        <ArrowRight size={10} className="shrink-0 text-retro-green" />
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Per-Slot Transition Ledger */}
        <section className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-lg font-bold text-retro-body">迁移日志</h2>

            <div className="flex flex-wrap items-center gap-2 text-xs">
              <button
                type="button"
                onClick={() => setTrackFilter("all")}
                className={`px-2.5 py-1 border transition-colors ${
                  trackFilter === "all"
                    ? "border-retro-green bg-retro-green text-retro-green-fg font-semibold"
                    : "border-retro-border text-retro-green-light hover:border-retro-green"
                }`}
              >
                全部
              </button>
              {ALL_FIELDS.map(field => (
                <button
                  key={field}
                  type="button"
                  onClick={() => setTrackFilter(field)}
                  className={`px-2.5 py-1 border transition-colors ${
                    trackFilter === field
                      ? "border-retro-green bg-retro-green text-retro-green-fg font-semibold"
                      : "border-retro-border text-retro-green-light hover:border-retro-green"
                  }`}
                >
                  {FIELD_META[field].label} ({machine.tracks[field].length})
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-3">
            {visibleHistory.map(node => {
              const isSelected = node.index === selectedIndex;
              const itemsToShow =
                trackFilter === "all"
                  ? node.index === 0
                    ? ALL_FIELDS.filter(f => Boolean(node.state[f])).map(
                        f => ({ field: f, from: undefined, to: node.state[f] })
                      )
                    : node.changes
                  : node.index === 0
                    ? [{ field: trackFilter, from: undefined, to: node.state[trackFilter] }]
                    : node.changes.filter(c => c.field === trackFilter);

              return (
                <button
                  key={node.id}
                  type="button"
                  onClick={() => {
                    setIsPlaying(false);
                    setSelectedIndex(node.index);
                  }}
                  className={`w-full text-left p-4 border transition-colors ${
                    isSelected
                      ? "border-retro-green bg-retro-elevated"
                      : "border-retro-border bg-retro-surface hover:border-retro-green/50"
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs mb-2">
                    <div className="flex items-center gap-2.5">
                      <span className="font-bold text-retro-green">
                        {node.id}
                      </span>
                      <span className="text-retro-dim">{node.date}</span>
                      <span className="text-retro-amber">{node.trigger}</span>
                      {node.isCurrent && (
                        <span className="px-1.5 py-0.5 text-[10px] border border-retro-green/40 bg-retro-green/10 text-retro-green">
                          CURRENT
                        </span>
                      )}
                    </div>
                    {node.note && (
                      <span className="text-retro-green-light">{node.note}</span>
                    )}
                  </div>

                  <div className="flex flex-wrap gap-2 text-xs">
                    {itemsToShow.map(item => {
                      const meta = FIELD_META[item.field];
                      return (
                        <span
                          key={item.field}
                          className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-retro-dark border border-retro-border"
                        >
                          <span className={meta.textClass}>{meta.label}</span>
                          {item.from && (
                            <>
                              <span className="text-retro-dim line-through">
                                {item.from}
                              </span>
                              <ArrowRight size={11} className="text-retro-green" />
                            </>
                          )}
                          <span className="text-retro-body">
                            {item.to || "（清空）"}
                          </span>
                        </span>
                      );
                    })}
                  </div>
                </button>
              );
            })}
          </div>
        </section>
      </div>
    </main>
  );
}
