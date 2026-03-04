import { revalidateTag } from "next/cache";
import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  const body = await req.json();
  const { secret, tags } = body;

  if (secret !== process.env.REVALIDATE_SECRET) {
    return NextResponse.json({ message: "Invalid secret" }, { status: 401 });
  }

  if (!tags || !Array.isArray(tags)) {
    return NextResponse.json({ message: "Tags required" }, { status: 400 });
  }

  tags.forEach((tag: string) => revalidateTag(tag, {}));

  return NextResponse.json({ revalidated: true, tags, timestamp: Date.now() });
}
