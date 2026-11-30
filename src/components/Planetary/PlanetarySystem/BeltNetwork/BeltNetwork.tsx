import React, { useImperativeHandle, useRef } from "react";
import { readHslToken } from "@/lib/color-tokens";
import "./BeltNetwork.css";

export interface BeltNetworkHandle {
  update(points: { x: number; y: number }[]): void;
}

interface BeltNetworkProps {
  /** Stable list: defines the element count and their keys. */
  planetIds: string[];
  isHovered: boolean;
  beltColor?: string;
}

export const BeltNetwork = React.forwardRef<BeltNetworkHandle, BeltNetworkProps>(
  function BeltNetwork(
    {
      planetIds,
      isHovered,
      beltColor = readHslToken("--color-ai", 1, "#a9fc03"),
    },
    ref,
  ) {
    const lineRefs = useRef<(SVGLineElement | null)[]>([]);
    const nodeRefs = useRef<(SVGCircleElement | null)[]>([]);

    useImperativeHandle(
      ref,
      () => ({
        update(points) {
          const count = planetIds.length;
          points.forEach((point, i) => {
            const line = lineRefs.current[i];
            const next = points[(i + 1) % count];
            if (line && next) {
              line.setAttribute("x1", String(point.x));
              line.setAttribute("y1", String(point.y));
              line.setAttribute("x2", String(next.x));
              line.setAttribute("y2", String(next.y));
            }

            const node = nodeRefs.current[i];
            if (node) {
              node.setAttribute("cx", String(point.x));
              node.setAttribute("cy", String(point.y));
            }
          });
        },
      }),
      [planetIds.length],
    );

    if (planetIds.length < 2) return null;

    return (
      <svg className="orbit__belt-svg" preserveAspectRatio="none">
        <defs>
          <filter id="belt-glow">
            <feGaussianBlur stdDeviation="2" result="coloredBlur" />
            <feMerge>
              <feMergeNode in="coloredBlur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        <g filter="url(#belt-glow)">
          {planetIds.map((id, i) => {
            const nextId = planetIds[(i + 1) % planetIds.length];
            return (
              <line
                key={`belt-line-${id}-${nextId}`}
                ref={(element) => {
                  lineRefs.current[i] = element;
                }}
                className="orbit__belt-line"
                x1={0}
                y1={0}
                x2={0}
                y2={0}
                stroke={beltColor}
                strokeWidth={isHovered ? 2 : 1}
                strokeOpacity={isHovered ? 0.8 : 0.4}
                strokeDasharray="6, 4"
              />
            );
          })}
        </g>

        {planetIds.map((id, i) => (
          <circle
            key={`belt-node-${id}`}
            ref={(element) => {
              nodeRefs.current[i] = element;
            }}
            className="orbit__belt-node"
            cx={0}
            cy={0}
            r={isHovered ? 4 : 3}
            fill={beltColor}
            fillOpacity={isHovered ? 0.6 : 0.3}
          />
        ))}
      </svg>
    );
  },
);
