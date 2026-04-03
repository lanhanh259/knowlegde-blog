"use client";

import type { Post, Topic } from "@/types";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import DateBadge from "./DateBadge";
import TagList from "./TagList";

type PostCardProps = {
  post: Post;
  topic?: Topic;
  onClick?: () => void;
};

function stripHtml(html: string): string {
  return html.replace(/<[^>]*>/g, "");
}

export default function PostCard({ post, topic, onClick }: PostCardProps) {
  const summary = post.summary ?? stripHtml(post.content).slice(0, 120) + "...";

  return (
    <Card
      onClick={onClick}
      className="group cursor-pointer transition-shadow hover:shadow-md"
    >
      <CardHeader className="pb-2">
        {topic && (
          <Badge
            className="w-fit text-white"
            style={{ backgroundColor: topic.color ?? "#6366f1" }}
          >
            {topic.label}
          </Badge>
        )}
        <CardTitle className="text-base leading-snug group-hover:text-primary">
          {post.title}
        </CardTitle>
      </CardHeader>

      <CardContent className="pb-2">
        <p className="text-sm leading-relaxed text-muted-foreground line-clamp-3">
          {summary}
        </p>
      </CardContent>

      <CardFooter className="flex flex-col items-start gap-2 pt-0">
        {post.tags && post.tags.length > 0 && <TagList tags={post.tags} />}
        <DateBadge date={post.createdAt} format="full" />
      </CardFooter>
    </Card>
  );
}
