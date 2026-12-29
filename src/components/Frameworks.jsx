export function Frameworks({ groups }) {
  return (
    <div className="border-y border-line">
      {groups.map((group) => (
        <div key={group.label} className="border-b border-line py-4 last:border-b-0">
          <p className="mb-3 font-mono text-xs uppercase tracking-[0.2em] text-stone/80">{group.label}</p>
          <ul className="flex flex-wrap gap-x-6 gap-y-3">
            {group.items.map(({ name, iconUrl }) => (
              <li key={name} className="flex items-center gap-2">
                {iconUrl && <img src={iconUrl} alt="" width="20" height="20" className="size-5 shrink-0 object-contain" />}
                <span className="font-mono text-sm text-stone">{name}</span>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}
