import { Star } from 'lucide-react';

export default function Rating({ value, count }) {
  return (
    <span className="rating" aria-label={`Rated ${value} out of 5 (demo)`}>
      <Star />
      {Number(value).toFixed(1)}
      {count != null && <span>({count} sample reviews)</span>}
    </span>
  );
}
