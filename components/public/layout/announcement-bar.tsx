export function AnnouncementBar({ text }: { text: string }) {
  return (
    <div className="bg-[color:var(--color-ink)] text-[color:var(--color-paper)]">
      <div className="shell py-2.5 text-center">
        <p className="type-label">{text}</p>
      </div>
    </div>
  )
}
