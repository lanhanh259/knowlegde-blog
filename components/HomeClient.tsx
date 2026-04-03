"use client";

import { useState } from "react";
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

  const topicMap = Object.fromEntries(topics.map((t) => [t.id, t]));

  const filtered = posts.filter((post) => {
    const matchesSearch = post.title
      .toLowerCase()
      .includes(search.toLowerCase());
    const matchesTopic =
      selectedTopicId === null || post.topic === selectedTopicId;
    return matchesSearch && matchesTopic;
  });

  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-8 space-y-6">
      <SearchBar value={search} onChange={setSearch} />
      <TopicFilter
        topics={topics}
        selectedTopicId={selectedTopicId}
        onChange={setSelectedTopicId}
      />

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
            />
          ))}
        </div>
      )}
    </div>
  );
}
