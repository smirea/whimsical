import type { Component, Snippet } from "svelte";
import type { SVGAttributes } from "svelte/elements";

export type LucideProps = Omit<SVGAttributes<SVGSVGElement>, "children"> & {
  size?: string | number;
  color?: string;
  strokeWidth?: string | number;
  absoluteStrokeWidth?: boolean;
  nonScalingStroke?: boolean;
  children?: Snippet;
  title?: string;
  /** Keep a menu lively or preserve the selected pose without looping. */
  active?: boolean | "selected";
  /** Run this drawing's loop without hover, for progress indicators. */
  busy?: boolean;
  /** Render the static Lucide artwork with no player registration. */
  animate?: boolean;
};

export type IconProps = LucideProps;
export type LucideIcon = Component<LucideProps>;
