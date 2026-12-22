/* eslint-disable react-refresh/only-export-components */
import type { ReactNode } from "react";

const Container = ({ children }: { children?: ReactNode }) => (
  <div>{children}</div>
);

export const fiberMocks = {
  Canvas: ({ children }: { children?: ReactNode }) => (
    <div data-testid="canvas">{children}</div>
  ),
  useThree: () => {
    const position = {
      set: () => undefined,
      clone: () => position,
      lerp: () => undefined,
    };
    return {
      camera: { position, lookAt: () => undefined },
      scene: { fog: null },
    };
  },
  useFrame: () => undefined,
};

export const dreiMocks = {
  OrbitControls: () => <div data-testid="orbit-controls" />,
  Instances: Container,
  Instance: (props: Record<string, unknown>) => (
    <div data-testid="instance" data-pos={JSON.stringify(props.position)} />
  ),
  Billboard: Container,
  Text: Container,
  Stars: () => <div />,
  Grid: () => <div />,
  GizmoHelper: Container,
  GizmoViewport: () => <div />,
};

export const postprocessingMocks = {
  EffectComposer: Container,
  Bloom: () => <div />,
};
