export default function SearchBar({ value, onChange }) {
  return (
    <input
      className="search"
      type="text"
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder="Search any plant, e.g. Cassava or Manihot esculenta"
      aria-label="Search plants"
    />
  );
}