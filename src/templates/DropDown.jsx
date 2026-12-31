import Icon from "../components/Icon";

const labels = {
  all: "All",
  tv: "TV Shows",
  movie: "Movies",
  day: "Today",
  week: "This week",
  popular: "Popular",
  upcoming: "Upcoming",
  now_playing: "Now playing",
  top_rated: "Top rated",
  airing_today: "Airing today",
  on_the_air: "On the air",
};

export default function DropDown({ title, options, value, onChange }) {
  return (
    <label className="select">
      <span className="sr-only">{title}</span>
      <select aria-label={title} value={value} onChange={(event) => onChange(event.target.value)}>
        {options.map((option) => (
          <option key={option} value={option}>
            {labels[option]}
          </option>
        ))}
      </select>
      <Icon name="down" size={16} />
    </label>
  );
}
