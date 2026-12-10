interface CategoryBadgeProps {
  category: string;
  className?: string;
}

// ponytail: one badge style for every category (amber outline, styled in index.scss).
// The old per-category rainbow fought the single-accent palette.
export default function CategoryBadge({ category, className = '' }: CategoryBadgeProps) {
  return <span className={`category-badge${className ? ` ${className}` : ''}`}>{category}</span>;
}
