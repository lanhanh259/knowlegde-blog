"use client";

import type { Topic } from "@/types";
import { Button } from "@/components/ui/button";

type TopicFilterProps = {
  topics: Topic[];
  selectedTopicId: string | null;
  onChange: (topicId: string | null) => void;
};

export default function TopicFilter({ topics, selectedTopicId, onChange }: TopicFilterProps) {
  return (
    <div className="flex gap-2 overflow-x-auto pb-1">
      <Button
        variant={selectedTopicId === null ? "default" : "secondary"}
        size="sm"
        className="shrink-0 rounded-full"
        onClick={() => onChange(null)}
      >
        Tất cả
      </Button>

      {topics.map((topic) => (
        <Button
          key={topic.id}
          size="sm"
          className="shrink-0 rounded-full"
          variant={selectedTopicId === topic.id ? "default" : "secondary"}
          style={
            selectedTopicId === topic.id && topic.color
              ? { backgroundColor: topic.color, color: "#fff", border: "none" }
              : undefined
          }
          onClick={() => onChange(topic.id)}
        >
          {topic.label}
        </Button>
      ))}
    </div>
  );
}
