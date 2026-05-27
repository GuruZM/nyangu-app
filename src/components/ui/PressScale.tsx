import { MotiPressable } from "moti/interactions";
import { useMemo, type ComponentProps, type ReactNode } from "react";

type Props = Omit<ComponentProps<typeof MotiPressable>, "animate" | "transition" | "children"> & {
  scale?: number;
  children: ReactNode;
};

export function PressScale({ scale = 0.97, children, ...rest }: Props) {
  const animate = useMemo(
    () =>
      ({ pressed }: { pressed: boolean }) => {
        "worklet";
        return {
          scale: pressed ? scale : 1,
          opacity: pressed ? 0.92 : 1,
        };
      },
    [scale],
  );

  return (
    <MotiPressable
      animate={animate}
      transition={{ type: "timing", duration: 140 }}
      {...rest}
    >
      {children}
    </MotiPressable>
  );
}
