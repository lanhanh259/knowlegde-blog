"use client";

import { useMemo, useRef, useState } from "react";
import {
  DndContext,
  closestCenter,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent,
} from "@dnd-kit/core";
import {
  SortableContext,
  verticalListSortingStrategy,
  useSortable,
  arrayMove,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { GripVertical, Pencil, Trash2 } from "lucide-react";
import type { Topic } from "@/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

type TopicManagerProps = {
  topics: Topic[];
  onAdd: (label: string) => void;
  onRename: (id: string, newLabel: string) => void;
  onDelete: (id: string) => void;
  onReorder: (reorderedTopics: Topic[]) => void;
};

function SortableTopicRow({
  topic,
  allTopics,
  onRename,
  onDelete,
}: {
  topic: Topic;
  allTopics: Topic[];
  onRename: (id: string, newLabel: string) => void;
  onDelete: (id: string) => void;
}) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: topic.id });

  const [editing, setEditing] = useState(false);
  const [label, setLabel] = useState(topic.label);

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  const commitRename = () => {
    const trimmed = label.trim();
    if (trimmed && trimmed !== topic.label) {
      const isDuplicate = allTopics.some(
        (t) =>
          t.id !== topic.id && t.label.toLowerCase() === trimmed.toLowerCase(),
      );
      if (isDuplicate) {
        alert(`Topic "${trimmed}" đã tồn tại.`);
        setLabel(topic.label);
      } else {
        onRename(topic.id, trimmed);
      }
    } else {
      setLabel(topic.label);
    }
    setEditing(false);
  };

  return (
    <li
      ref={setNodeRef}
      style={style}
      className="flex items-center gap-3 rounded-lg border border-border bg-card p-3"
    >
      <button
        {...attributes}
        {...listeners}
        className="cursor-grab text-muted-foreground hover:text-foreground active:cursor-grabbing"
        aria-label="Kéo để sắp xếp"
      >
        <GripVertical className="size-4" />
      </button>

      <span
        className="h-3 w-3 shrink-0 rounded-full"
        style={{ backgroundColor: topic.color ?? "#6366f1" }}
      />

      {editing ? (
        <Input
          autoFocus
          value={label}
          onChange={(e) => setLabel(e.target.value)}
          onBlur={commitRename}
          onKeyDown={(e) => {
            if (e.key === "Enter") commitRename();
            if (e.key === "Escape") {
              setLabel(topic.label);
              setEditing(false);
            }
          }}
          className="h-7 flex-1 text-sm"
        />
      ) : (
        <span
          onDoubleClick={() => setEditing(true)}
          className="flex-1 cursor-default select-none text-sm"
          title="Double-click để đổi tên"
        >
          {topic.label}
        </span>
      )}

      <Button
        variant="ghost"
        size="icon"
        className="h-7 w-7"
        onClick={() => setEditing(true)}
        title="Đổi tên"
      >
        <Pencil className="size-3" />
      </Button>
      <Button
        variant="ghost"
        size="icon"
        className="h-7 w-7 text-destructive hover:text-destructive"
        onClick={() => {
          if (window.confirm(`Xóa topic "${topic.label}"?`)) onDelete(topic.id);
        }}
        title="Xóa"
      >
        <Trash2 className="size-3" />
      </Button>
    </li>
  );
}

export default function TopicManager({
  topics,
  onAdd,
  onRename,
  onDelete,
  onReorder,
}: TopicManagerProps) {
  const [reorderedItems, setReorderedItems] = useState<Topic[] | null>(null);
  const [newLabel, setNewLabel] = useState("");
  const prevTopicsRef = useRef(topics);

  const sensors = useSensors(useSensor(PointerSensor));

  // Derive items: use local reorder if topics prop hasn't changed, else use topics
  const items = useMemo(() => {
    const topicsChanged = prevTopicsRef.current !== topics;
    prevTopicsRef.current = topics;
    const base = topicsChanged ? topics : (reorderedItems ?? topics);
    const seen = new Set<string>();
    return base.filter((t) => {
      if (seen.has(t.id)) return false;
      seen.add(t.id);
      return true;
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [topics]);

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;
    const oldIndex = items.findIndex((t) => t.id === active.id);
    const newIndex = items.findIndex((t) => t.id === over.id);
    const reordered = arrayMove(items, oldIndex, newIndex);
    setReorderedItems(reordered);
    onReorder(reordered);
  };

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newLabel.trim();
    if (!trimmed) return;
    const isDuplicate = items.some(
      (t) => t.label.toLowerCase() === trimmed.toLowerCase(),
    );
    if (isDuplicate) {
      alert(`Topic "${trimmed}" đã tồn tại.`);
      return;
    }
    onAdd(trimmed);
    setNewLabel("");
  };

  return (
    <div className="space-y-4">
      <form onSubmit={handleAdd} className="flex gap-2">
        <Input
          value={newLabel}
          onChange={(e) => setNewLabel(e.target.value)}
          placeholder="Tên topic mới..."
        />
        <Button type="submit">+ Thêm</Button>
      </form>

      {items.length === 0 ? (
        <p className="py-4 text-center text-sm text-muted-foreground">
          Chưa có topic nào.
        </p>
      ) : (
        <DndContext
          sensors={sensors}
          collisionDetection={closestCenter}
          onDragEnd={handleDragEnd}
        >
          <SortableContext
            items={items.map((t) => t.id)}
            strategy={verticalListSortingStrategy}
          >
            <ul className="space-y-2">
              {items.map((topic) => (
                <SortableTopicRow
                  key={`${topic.id}-${topic.label}`}
                  topic={topic}
                  allTopics={items}
                  onRename={onRename}
                  onDelete={onDelete}
                />
              ))}
            </ul>
          </SortableContext>
        </DndContext>
      )}
    </div>
  );
}
