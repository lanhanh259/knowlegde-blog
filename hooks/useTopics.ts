"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import type { Topic } from "@/types";

const JSON_HEADERS = { "Content-Type": "application/json" };

export function useTopics(initialTopics: Topic[]) {
  const router = useRouter();
  const [topics, setTopics] = useState<Topic[]>(initialTopics);

  const add = async (label: string) => {
    const tempId = `__temp__${Date.now()}`;
    const optimistic: Topic = { id: tempId, label, order: topics.length };
    setTopics((prev) => [...prev, optimistic]);

    const res = await fetch("/api/topics", {
      method: "POST",
      headers: JSON_HEADERS,
      body: JSON.stringify({ label }),
    });

    if (!res.ok) {
      setTopics((prev) => prev.filter((t) => t.id !== tempId));
      return;
    }

    const created: Topic = await res.json();
    setTopics((prev) => prev.map((t) => (t.id === tempId ? created : t)));
    router.refresh();
  };

  const rename = async (id: string, newLabel: string) => {
    setTopics((prev) => prev.map((t) => (t.id === id ? { ...t, label: newLabel } : t)));

    const res = await fetch(`/api/topics/${id}`, {
      method: "PUT",
      headers: JSON_HEADERS,
      body: JSON.stringify({ label: newLabel }),
    });

    if (!res.ok) {
      router.refresh();
      return;
    }

    const updated: Topic = await res.json();
    setTopics((prev) => prev.map((t) => (t.id === updated.id ? updated : t)));
    router.refresh();
  };

  const remove = async (id: string) => {
    const snapshot = topics;
    setTopics((prev) => prev.filter((t) => t.id !== id));

    const res = await fetch(`/api/topics/${id}`, { method: "DELETE" });
    if (!res.ok) {
      setTopics(snapshot);
    } else {
      router.refresh();
    }
  };

  const reorder = async (reordered: Topic[]) => {
    setTopics(reordered);
    await fetch("/api/topics/reorder", {
      method: "POST",
      headers: JSON_HEADERS,
      body: JSON.stringify({ ids: reordered.map((t) => t.id) }),
    });
    router.refresh();
  };

  return { topics, add, rename, remove, reorder };
}
