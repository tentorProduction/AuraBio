import type { HTMLAttributes, JSX } from "react";

// Types for the React Bits JS component. Only the props we use are listed.
declare const Grainient: (
  props: HTMLAttributes<HTMLDivElement> & {
    colors?: string[];
    angle?: number;
    flow?: number;
    silk?: number;
    grainAmount?: number;
    speed?: number;
  }
) => JSX.Element;

export default Grainient;
