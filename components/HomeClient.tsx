"use client";

import { useState, useMemo } from "react";
import { useRouter } from "next/navigation";
import type { Post, Topic } from "@/types";
import SearchBar from "./SearchBar";
import TopicFilter from "./TopicFilter";
import PostCard from "./PostCard";

type HomeClientProps = {
  posts: Post[];
  topics: Topic[];
};

export default function HomeClient({ posts, topics }: HomeClientProps) {
  const router = useRouter();
  const [search, setSearch] = useState("");
  const [selectedTopicId, setSelectedTopicId] = useState<string | null>(null);
  const [selectedTag, setSelectedTag] = useState<string | null>(null);

  const topicMap = useMemo(
    () => Object.fromEntries(topics.map((t) => [t.id, t])),
    [topics]
  );

  const filtered = useMemo(
    () =>
      posts.filter((post) => {
        const matchesSearch = post.title
          .toLowerCase()
          .includes(search.toLowerCase());
        const matchesTopic =
          selectedTopicId === null || post.topic === selectedTopicId;
        const matchesTag =
          selectedTag === null || (post.tags ?? []).includes(selectedTag);
        return matchesSearch && matchesTopic && matchesTag;
      }),
    [posts, search, selectedTopicId, selectedTag]
  );

  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-8 space-y-6">
      <SearchBar value={search} onChange={setSearch} />
      <TopicFilter
        topics={topics}
        selectedTopicId={selectedTopicId}
        onChange={setSelectedTopicId}
      />

      {selectedTag && (
        <div className="flex items-center gap-2 text-sm">
          <span className="text-muted-foreground">Tag:</span>
          <button
            onClick={() => setSelectedTag(null)}
            className="inline-flex items-center gap-1 rounded-full bg-primary/10 px-2.5 py-0.5 text-xs font-medium text-primary hover:bg-primary/20"
          >
            #{selectedTag} ×
          </button>
        </div>
      )}

      {filtered.length === 0 ? (
        <p className="text-center text-sm text-muted-foreground py-16">
          Không tìm thấy bài đăng nào.
        </p>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {filtered.map((post) => (
            <PostCard
              key={post.id}
              post={post}
              topic={topicMap[post.topic]}
              onClick={() => router.push(`/posts/${post.id}`)}
              onTagClick={(tag) => setSelectedTag(tag)}
            />
          ))}
        </div>
      )}
    </div>
  );
}
