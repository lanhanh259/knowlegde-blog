import fs from "fs";
import path from "path";
import { randomUUID } from "crypto";
import type { Topic } from "@/types";

const DATA_PATH = path.join(process.cwd(), "data", "topics.json");

function readTopics(): Topic[] {
  const raw = fs.readFileSync(DATA_PATH, "utf-8");
  return JSON.parse(raw) as Topic[];
}

function writeTopics(topics: Topic[]): void {
  fs.writeFileSync(DATA_PATH, JSON.stringify(topics, null, 2), "utf-8");
}

export function getAllTopics(): Topic[] {
  return readTopics().sort((a, b) => a.order - b.order);
}

export function createTopic(label: string): Topic {
  const topics = readTopics();
  const topic: Topic = {
    id: randomUUID(),
    label,
    order: topics.length,
  };
  writeTopics([...topics, topic]);
  return topic;
}

export function updateTopic(id: string, data: Partial<Topic>): Topic {
  const topics = readTopics();
  const index = topics.findIndex((t) => t.id === id);
  if (index === -1) throw new Error(`Topic not found: ${id}`);
  topics[index] = { ...topics[index], ...data };
  writeTopics(topics);
  return topics[index];
}

export function deleteTopic(id: string): void {
  writeTopics(readTopics().filter((t) => t.id !== id));
}

export function reorderTopics(ids: string[]): Topic[] {
  const topics = readTopics();
  const reordered = ids.map((id, index) => {
    const topic = topics.find((t) => t.id === id);
    if (!topic) throw new Error(`Topic not found: ${id}`);
    return { ...topic, order: index };
  });
  writeTopics(reordered);
  return reordered;
}
