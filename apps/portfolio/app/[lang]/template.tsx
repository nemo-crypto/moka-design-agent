import { ViewTransition, type ReactNode } from "react";

export default function Template({ children }: { children: ReactNode }) {
  return (
    <ViewTransition default="none" enter="route-in" exit="route-out">
      {children}
    </ViewTransition>
  );
}
