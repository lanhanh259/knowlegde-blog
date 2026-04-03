"use client";

import { useEffect, useState } from "react";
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
  onAdd: (label: string, color?: string) => void;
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
        type="button"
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
  const [items, setItems] = useState<Topic[]>(topics);
  const [newLabel, setNewLabel] = useState("");
  const [newColor, setNewColor] = useState("#6366f1");

  useEffect(() => {
    setItems(topics);
  }, [topics]);

  const sensors = useSensors(useSensor(PointerSensor));

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;
    const oldIndex = items.findIndex((t) => t.id === active.id);
    const newIndex = items.findIndex((t) => t.id === over.id);
    const reordered = arrayMove(items, oldIndex, newIndex);
    setItems(reordered);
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
    onAdd(trimmed, newColor);
    setNewLabel("");
    setNewColor("#6366f1");
  };

  return (
    <div className="space-y-4">
      <form onSubmit={handleAdd} className="flex gap-2">
        <input
          type="color"
          value={newColor}
          onChange={(e) => setNewColor(e.target.value)}
          className="h-9 w-9 shrink-0 cursor-pointer rounded-md border border-input p-0.5"
          title="Chọn màu"
        />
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
                  key={topic.id}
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
