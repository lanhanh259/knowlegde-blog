"use client";

type TagListProps = {
  tags: string[];
  onTagClick?: (tag: string) => void;
};

export default function TagList({ tags, onTagClick }: TagListProps) {
  if (tags.length === 0) return null;

  return (
    <div className="flex flex-wrap gap-1.5">
      {tags.map((tag) => (
        <button
          type="button"
          key={tag}
          onClick={() => onTagClick?.(tag)}
          className={`rounded-full bg-secondary px-2.5 py-0.5 text-xs font-medium text-secondary-foreground transition-colors ${
            onTagClick
              ? "cursor-pointer hover:bg-primary/10 hover:text-primary"
              : "cursor-default"
          }`}
        >
          #{tag}
        </button>
      ))}
    </div>
  );
}
