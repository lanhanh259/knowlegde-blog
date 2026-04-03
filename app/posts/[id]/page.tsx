import { notFound } from "next/navigation";
import Link from "next/link";
import dynamic from "next/dynamic";
import { getPostById, getRelatedPosts } from "@/lib/posts";
import { getAllTopics } from "@/lib/topics";
import Header from "@/components/Header";
import DateBadge from "@/components/DateBadge";
import TagList from "@/components/TagList";
import PostCard from "@/components/PostCard";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";

const PostContent = dynamic(() => import("@/components/PostContent"), { ssr: false });

type Props = { params: Promise<{ id: string }> };

export default async function PostDetailPage({ params }: Props) {
  const { id } = await params;
  const post = getPostById(id);
  if (!post) notFound();

  const relatedPosts = getRelatedPosts(post, 3);
  const topics = getAllTopics();
  const topicMap = Object.fromEntries(topics.map((t) => [t.id, t]));
  const topic = topicMap[post.topic];

  return (
    <>
      <Header />
      <main className="mx-auto w-full max-w-3xl px-4 py-8">
        {/* Back */}
        <Link
          href="/"
          className="mb-6 inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-primary transition-colors"
        >
          ← Quay lại
        </Link>

        {/* Article */}
        <article className="mb-12">
          <div className="mb-3 flex flex-wrap items-center gap-2">
            {topic && (
              <Badge
                className="text-white"
                style={{ backgroundColor: topic.color ?? "#6366f1" }}
              >
                {topic.label}
              </Badge>
            )}
            <DateBadge date={post.createdAt} format="full" />
            {post.updatedAt && (
              <span className="text-xs text-muted-foreground">
                (cập nhật <DateBadge date={post.updatedAt} format="relative" />)
              </span>
            )}
          </div>

          <h1 className="mb-4 text-3xl font-bold leading-snug text-foreground">
            {post.title}
          </h1>

          {post.tags && post.tags.length > 0 && (
            <div className="mb-8">
              <TagList tags={post.tags} />
            </div>
          )}

          <PostContent html={post.content} />
        </article>

        {/* Related posts */}
        {relatedPosts.length > 0 && (
          <section>
            <Separator className="mb-8" />
            <h2 className="mb-4 text-lg font-semibold text-foreground">
              Bài viết liên quan
            </h2>
            <div className="grid gap-4 sm:grid-cols-3">
              {relatedPosts.map((related) => (
                <Link key={related.id} href={`/posts/${related.id}`}>
                  <PostCard post={related} topic={topicMap[related.topic]} />
                </Link>
              ))}
            </div>
          </section>
        )}
      </main>
    </>
  );
}
