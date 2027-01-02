import { ToolSkeleton } from "../../../components/tool-skeleton";
import "../directory.css";

export default function Loading() {
  return (
    <main className="directory" aria-busy="true">
      <div className="tool-placeholder" aria-hidden="true" />
      <div className="shelf-layout">
        <div
          className="shelf-filters tool-placeholder-nav"
          aria-hidden="true"
        />
        <ToolSkeleton />
      </div>
    </main>
  );
}
