"use client";

import { useEffect, useState } from "react";
import type { Post, Topic } from "@/types";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import TiptapEditor from "./TiptapEditor";

type PostFormModalProps = {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: Omit<Post, "id" | "createdAt">) => void;
  initialData?: Partial<Post>;
  topics: Topic[];
};

const EMPTY: Omit<Post, "id" | "createdAt"> = {
  title: "",
  content: "",
  summary: "",
  topic: "",
  tags: [],
};

function Label({ children, required }: { children: React.ReactNode; required?: boolean }) {
  return (
    <label className="mb-1.5 block text-sm font-medium text-foreground">
      {children}
      {required && <span className="ml-1 text-destructive">*</span>}
    </label>
  );
}

export default function PostFormModal({
  isOpen,
  onClose,
  onSubmit,
  initialData,
  topics,
}: PostFormModalProps) {
  const [form, setForm] = useState<Omit<Post, "id" | "createdAt">>(EMPTY);
  const [tagsInput, setTagsInput] = useState("");
  const [saving, setSaving] = useState(false);

  const isEdit = Boolean(initialData?.id);

  useEffect(() => {
    if (isOpen) {
      setForm({
        title: initialData?.title ?? "",
        content: initialData?.content ?? "",
        summary: initialData?.summary ?? "",
        topic: initialData?.topic ?? topics[0]?.id ?? "",
        tags: initialData?.tags ?? [],
      });
      setTagsInput((initialData?.tags ?? []).join(", "));
    }
  }, [isOpen, initialData, topics]);

  const set = (field: keyof typeof form, value: string) =>
    setForm((f) => ({ ...f, [field]: value }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title.trim() || !form.content.trim() || !form.topic) return;
    const tags = tagsInput.split(",").map((t) => t.trim()).filter(Boolean);
    setSaving(true);
    try {
      await onSubmit({ ...form, tags });
      onClose();
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{isEdit ? "Sửa bài đăng" : "Thêm bài đăng mới"}</DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Title */}
          <div>
            <Label required>Tiêu đề</Label>
            <Input
              value={form.title}
              onChange={(e) => set("title", e.target.value)}
              required
              placeholder="Tiêu đề bài viết..."
            />
          </div>

          {/* Topic */}
          <div>
            <Label required>Topic</Label>
            <Select
              value={form.topic}
              onValueChange={(v) => set("topic", v)}
              required
            >
              <SelectTrigger>
                <SelectValue placeholder="-- Chọn topic --" />
              </SelectTrigger>
              <SelectContent>
                {topics.map((t) => (
                  <SelectItem key={t.id} value={t.id}>
                    {t.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Tags */}
          <div>
            <Label>
              Tags{" "}
              <span className="text-xs text-muted-foreground font-normal">(cách nhau bằng dấu phẩy)</span>
            </Label>
            <Input
              value={tagsInput}
              onChange={(e) => setTagsInput(e.target.value)}
              placeholder="react, hooks, performance"
            />
          </div>

          {/* Summary */}
          <div>
            <Label>
              Tóm tắt{" "}
              <span className="text-xs text-muted-foreground font-normal">(optional)</span>
            </Label>
            <Textarea
              value={form.summary}
              onChange={(e) => set("summary", e.target.value)}
              rows={2}
              placeholder="Mô tả ngắn hiện ở card..."
              className="resize-none"
            />
          </div>

          {/* Content */}
          <div>
            <Label required>Nội dung</Label>
            <TiptapEditor
              value={form.content}
              onChange={(html) => set("content", html)}
            />
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose}>
              Hủy
            </Button>
            <Button type="submit" disabled={saving}>
              {saving ? "Đang lưu..." : "Lưu"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
