import { getAllPosts } from "@/lib/posts";
import { getAllTopics } from "@/lib/topics";
import Header from "@/components/Header";
import AdminClient from "@/components/AdminClient";

export default function AdminPage() {
  const posts = getAllPosts();
  const topics = getAllTopics();

  return (
    <>
      <Header title="Quản lý — Kho Kiến Thức" showAdminLink={false} />
      <main className="mx-auto w-full max-w-4xl px-4 py-8">
        <AdminClient posts={posts} topics={topics} />
      </main>
    </>
  );
}
