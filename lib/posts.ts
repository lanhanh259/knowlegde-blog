import fs from "fs";
import path from "path";
import type { Post } from "@/types";

const DATA_PATH = path.join(process.cwd(), "data", "posts.json");

function readPosts(): Post[] {
  const raw = fs.readFileSync(DATA_PATH, "utf-8");
  return JSON.parse(raw) as Post[];
}

function writePosts(posts: Post[]): void {
  fs.writeFileSync(DATA_PATH, JSON.stringify(posts, null, 2), "utf-8");
}

export function getAllPosts(): Post[] {
  return readPosts().sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );
}

export function getPostById(id: string): Post | null {
  return readPosts().find((p) => p.id === id) ?? null;
}

export function getRelatedPosts(post: Post, limit = 3): Post[] {
  return readPosts()
    .filter((p) => p.topic === post.topic && p.id !== post.id)
    .sort(
      (a, b) =>
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    )
    .slice(0, limit);
}

export function searchPosts(query: string): Post[] {
  const q = query.toLowerCase();
  return getAllPosts().filter((p) => p.title.toLowerCase().includes(q));
}

export function createPost(data: Omit<Post, "id" | "createdAt">): Post {
  const posts = readPosts();
  const post: Post = {
    ...data,
    id: crypto.randomUUID(),
    createdAt: new Date().toISOString(),
  };
  writePosts([...posts, post]);
  return post;
}

export function updatePost(id: string, data: Partial<Post>): Post {
  const posts = readPosts();
  const index = posts.findIndex((p) => p.id === id);
  if (index === -1) throw new Error(`Post not found: ${id}`);
  const updated: Post = {
    ...posts[index],
    ...data,
    updatedAt: new Date().toISOString(),
  };
  posts[index] = updated;
  writePosts(posts);
  return updated;
}

export function deletePost(id: string): void {
  const posts = readPosts().filter((p) => p.id !== id);
  writePosts(posts);
}
