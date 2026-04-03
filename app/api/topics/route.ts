import { NextRequest, NextResponse } from "next/server";
import { getAllTopics, createTopic } from "@/lib/topics";

export async function GET() {
  try {
    return NextResponse.json(getAllTopics());
  } catch (e) {
    return NextResponse.json({ error: String(e) }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const { label, color } = await req.json();
    if (!label) return NextResponse.json({ error: "label required" }, { status: 400 });
    const topic = createTopic({ label, color });
    return NextResponse.json(topic, { status: 201 });
  } catch (e) {
    return NextResponse.json({ error: String(e) }, { status: 400 });
  }
}
