import fs from "fs";
import path from "path";
import { randomUUID } from "crypto";
import type { Topic } from "@/types";
import { readPosts, writePosts } from "@/lib/posts";

const DATA_PATH = path.join(process.cwd(), "data", "topics.json");

function readTopics(): Topic[] {
  try {
    const raw = fs.readFileSync(DATA_PATH, "utf-8");
    return JSON.parse(raw) as Topic[];
  } catch (e: unknown) {
    if ((e as NodeJS.ErrnoException).code === "ENOENT") return [];
    throw e;
  }
}

function writeTopics(topics: Topic[]): void {
  fs.writeFileSync(DATA_PATH, JSON.stringify(topics, null, 2), "utf-8");
}

export function getAllTopics(): Topic[] {
  return readTopics().sort((a, b) => a.order - b.order);
}

export function createTopic(data: { label: string; color?: string }): Topic {
  const topics = readTopics();
  const topic: Topic = {
    id: randomUUID(),
    label: data.label,
    color: data.color,
    order: Math.max(-1, ...topics.map((t) => t.order)) + 1,
  };
  writeTopics([...topics, topic]);
  return topic;
}

export function updateTopic(id: string, data: Partial<Topic>): Topic {
  const topics = readTopics();
  const index = topics.findIndex((t) => t.id === id);
  if (index === -1) throw new Error(`Topic not found: ${id}`);
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { id: _id, order: _order, ...safeData } = data;
  const updated: Topic = { ...topics[index], ...safeData };
  topics[index] = updated;
  writeTopics(topics);
  return updated;
}

export function deleteTopic(id: string): void {
  writeTopics(readTopics().filter((t) => t.id !== id));
  const posts = readPosts();
  const updated = posts.map((p) => (p.topic === id ? { ...p, topic: "" } : p));
  writePosts(updated);
}

export function reorderTopics(ids: string[]): Topic[] {
  const topics = readTopics();
  const existingIds = new Set(topics.map((t) => t.id));
  const validIds = ids.filter((id) => existingIds.has(id));
  const reorderedIds = new Set(validIds);

  const reordered = validIds.map((id, index) => {
    const topic = topics.find((t) => t.id === id)!;
    return { ...topic, order: index };
  });

  const remaining = topics
    .filter((t) => !reorderedIds.has(t.id))
    .map((t, index) => ({ ...t, order: validIds.length + index }));

  const result = [...reordered, ...remaining];
  writeTopics(result);
  return result;
}
