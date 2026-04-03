"use client";

import { useState, useMemo } from "react";
import { useRouter } from "next/navigation";
import type { Post, Topic } from "@/types";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import DateBadge from "./DateBadge";
import PostFormModal from "./PostFormModal";
import TopicManager from "./TopicManager";
import { useTopics } from "@/hooks/useTopics";

type AdminClientProps = {
  posts: Post[];
  topics: Topic[];
};

const JSON_HEADERS = { "Content-Type": "application/json" };

export default function AdminClient({ posts: initialPosts, topics: initialTopics }: AdminClientProps) {
  const router = useRouter();
  const [posts, setPosts] = useState<Post[]>(initialPosts);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingPost, setEditingPost] = useState<Post | undefined>();

  const { topics, add: handleAddTopic, rename: handleRenameTopic, remove: handleDeleteTopic, reorder: handleReorderTopics } = useTopics(initialTopics);

  const topicMap = useMemo(
    () => Object.fromEntries(topics.map((t) => [t.id, t])),
    [topics]
  );

  // --- Posts ---
  const handleCreatePost = async (data: Omit<Post, "id" | "createdAt">) => {
    const res = await fetch("/api/posts", { method: "POST", headers: JSON_HEADERS, body: JSON.stringify(data) });
    if (!res.ok) { console.error("Failed to create post"); return; }
    const created: Post = await res.json();
    setPosts((prev) => [created, ...prev]);
    router.refresh();
  };

  const handleUpdatePost = async (data: Omit<Post, "id" | "createdAt">) => {
    if (!editingPost) return;
    const res = await fetch(`/api/posts/${editingPost.id}`, { method: "PUT", headers: JSON_HEADERS, body: JSON.stringify(data) });
    if (!res.ok) { console.error("Failed to update post"); return; }
    const updated: Post = await res.json();
    setPosts((prev) => prev.map((p) => (p.id === updated.id ? updated : p)));
    router.refresh();
  };

  const handleDeletePost = async (id: string, title: string) => {
    if (!window.confirm(`Xóa bài "${title}"?`)) return;
    const res = await fetch(`/api/posts/${id}`, { method: "DELETE" });
    if (!res.ok) { console.error("Failed to delete post"); return; }
    setPosts((prev) => prev.filter((p) => p.id !== id));
    router.refresh();
  };

  return (
    <>
      <Tabs defaultValue="posts">
        <TabsList className="mb-6">
          <TabsTrigger value="posts">Bài đăng ({posts.length})</TabsTrigger>
          <TabsTrigger value="topics">Topics ({topics.length})</TabsTrigger>
        </TabsList>

        {/* Posts tab */}
        <TabsContent value="posts">
          <div className="mb-4 flex items-center justify-between">
            <h1 className="text-xl font-semibold">Danh sách bài đăng</h1>
            <Button onClick={() => { setEditingPost(undefined); setModalOpen(true); }}>
              + Thêm bài mới
            </Button>
          </div>

          {posts.length === 0 ? (
            <p className="py-12 text-center text-sm text-muted-foreground">Chưa có bài đăng nào.</p>
          ) : (
            <div className="rounded-xl border border-border overflow-hidden">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Tiêu đề</TableHead>
                    <TableHead>Topic</TableHead>
                    <TableHead>Ngày tạo</TableHead>
                    <TableHead className="text-right">Thao tác</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {posts.map((post) => {
                    const topic = topicMap[post.topic];
                    return (
                      <TableRow key={post.id}>
                        <TableCell className="max-w-xs">
                          <span className="line-clamp-1 font-medium">{post.title}</span>
                        </TableCell>
                        <TableCell>
                          {topic ? (
                            <Badge
                              className="text-white"
                              style={{ backgroundColor: topic.color ?? "#6366f1" }}
                            >
                              {topic.label}
                            </Badge>
                          ) : (
                            <span className="text-muted-foreground text-sm">{post.topic}</span>
                          )}
                        </TableCell>
                        <TableCell>
                          <DateBadge date={post.createdAt} format="full" />
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="flex justify-end gap-2">
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => { setEditingPost(post); setModalOpen(true); }}
                            >
                              Sửa
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              className="text-destructive hover:text-destructive"
                              onClick={() => handleDeletePost(post.id, post.title)}
                            >
                              Xóa
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </div>
          )}
        </TabsContent>

        {/* Topics tab */}
        <TabsContent value="topics">
          <h1 className="mb-1 text-xl font-semibold">Quản lý Topics</h1>
          <p className="mb-4 text-sm text-muted-foreground">
            Double-click tên để đổi tên. Kéo để thay đổi thứ tự.
          </p>
          <TopicManager
            topics={topics}
            onAdd={handleAddTopic}
            onRename={handleRenameTopic}
            onDelete={handleDeleteTopic}
            onReorder={handleReorderTopics}
          />
        </TabsContent>
      </Tabs>

      <PostFormModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        onSubmit={editingPost ? handleUpdatePost : handleCreatePost}
        initialData={editingPost}
        topics={topics}
      />
    </>
  );
}
