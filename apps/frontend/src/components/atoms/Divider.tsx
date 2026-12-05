export function Divider({ label }: { label?: string }) {
  return (
    <div className="flex items-center gap-4 text-xs font-medium tracking-wide text-muted">
      <hr className="flex-1 border-line" />
      {label && (
        <>
          <span>{label}</span>
          <hr className="flex-1 border-line" />
        </>
      )}
    </div>
  )
}
