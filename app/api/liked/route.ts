import { NextResponse } from "next/server";
import { addLike, listLiked, removeLike, resetLiked } from "@/lib/liked";
import { candidateById } from "@/lib/data";

export const dynamic = "force-dynamic";

/** Who Skeeter has liked, most recent first. */
export async function GET() {
  try {
    return NextResponse.json({ liked: await listLiked() });
  } catch (err) {
    console.error(err);
    // The deck still works offline; it just will not remember this session.
    return NextResponse.json({ liked: [] }, { status: 200 });
  }
}

/** Like an elf: { "elf": "tinselle" }. */
export async function POST(req: Request) {
  let elf: unknown;
  try {
    ({ elf } = (await req.json()) as { elf?: unknown });
  } catch {
    return NextResponse.json({ error: "bad json" }, { status: 400 });
  }

  if (typeof elf !== "string" || !elf.trim()) {
    return NextResponse.json({ error: "elf is required" }, { status: 400 });
  }
  if (!candidateById(elf)) {
    return NextResponse.json({ error: "no such elf" }, { status: 404 });
  }

  try {
    await addLike(elf);
    return NextResponse.json({ liked: await listLiked() });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "upstream failed" }, { status: 502 });
  }
}

/**
 * DELETE /api/liked?elf=tinselle  unlikes her.
 * DELETE /api/liked               starts over, leaving Sleighla in place.
 */
export async function DELETE(req: Request) {
  const elf = new URL(req.url).searchParams.get("elf");
  try {
    if (elf) {
      await removeLike(elf);
      return NextResponse.json({ liked: await listLiked() });
    }
    return NextResponse.json({ liked: await resetLiked() });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "upstream failed" }, { status: 502 });
  }
}
