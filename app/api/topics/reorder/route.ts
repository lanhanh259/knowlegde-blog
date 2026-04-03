import { NextRequest, NextResponse } from "next/server";
import { reorderTopics } from "@/lib/topics";

export async function POST(req: NextRequest) {
  try {
    const { ids } = await req.json();
    if (!Array.isArray(ids)) return NextResponse.json({ error: "ids must be array" }, { status: 400 });
    if (ids.length === 0) return NextResponse.json({ error: "ids must not be empty" }, { status: 400 });
    const topics = reorderTopics(ids);
    return NextResponse.json(topics);
  } catch (e) {
    return NextResponse.json({ error: String(e) }, { status: 400 });
  }
}
