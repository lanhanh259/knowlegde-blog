export type Post = {
  id: string;
  title: string;
  content: string;
  summary?: string;
  topic: string;
  tags?: string[];
  createdAt: string;
  updatedAt?: string;
};

export type Topic = {
  id: string;
  label: string;
  color?: string;
  order: number;
};
