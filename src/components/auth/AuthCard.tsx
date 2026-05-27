import type { ReactNode } from "react";
import { MotiView } from "moti";

type AuthCardProps = {
  children: ReactNode;
};

export function AuthCard({ children }: AuthCardProps) {
  return (
    <MotiView
      from={{ opacity: 0, translateY: 24 }}
      animate={{ opacity: 1, translateY: 0 }}
      transition={{ type: "timing", duration: 500, delay: 80 }}
      style={{ marginTop: -64 }}
      className="flex-1 rounded-t-3xl bg-surface-1 px-6 pb-10 pt-8"
    >
      {children}
    </MotiView>
  );
}
