export default function DropDown({ title, options, value, onChange }) {
  return (
    <div className="relative max-w-full">
      <select
        aria-label={title}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="min-h-11 max-w-full cursor-pointer appearance-none rounded-lg border border-white/15 bg-[#292832] py-2 pl-3 pr-8 text-sm font-medium text-zinc-100 hover:border-white/35"
      >
        {options.map((option) => (
          <option key={option} value={option}>
            {option === "tv" ? "TV" : option.charAt(0).toUpperCase() + option.slice(1).replaceAll("_", " ")}
          </option>
        ))}
      </select>
      <i className="ri-arrow-down-s-line pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-zinc-400" aria-hidden="true" />
    </div>
  );
}
