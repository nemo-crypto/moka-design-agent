export function ToolSkeleton() {
  return (
    <div className="kit-grid shelf-grid tool-skeleton" aria-hidden="true">
      {Array.from({ length: 6 }, (_, i) => (
        <div key={i}>
          <i />
          <i />
          <i />
        </div>
      ))}
    </div>
  );
}
