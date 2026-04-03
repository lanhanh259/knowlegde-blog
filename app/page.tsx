import { getAllPosts } from "@/lib/posts";
import { getAllTopics } from "@/lib/topics";
import Header from "@/components/Header";
import HomeClient from "@/components/HomeClient";

export default function Home() {
  const posts = getAllPosts();
  const topics = getAllTopics();

  return (
    <>
      <Header />
      <main className="flex-1">
        <HomeClient posts={posts} topics={topics} />
      </main>
    </>
  );
}
