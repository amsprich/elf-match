import { NextResponse } from "next/server";
import { appendMessage, getOrCreateConversation } from "@/lib/conversations";
import { candidateById } from "@/lib/data";

export const dynamic = "force-dynamic";

type Ctx = { params: Promise<{ elfId: string }> };

/** Open a thread, creating it with her opening messages the first time. */
export async function GET(_req: Request, { params }: Ctx) {
  const { elfId } = await params;
  if (!candidateById(elfId)) {
    return NextResponse.json({ error: "No such elf" }, { status: 404 });
  }
  try {
    return NextResponse.json(await getOrCreateConversation(elfId));
  } catch (err) {
    console.error(err);
    return NextResponse.json(
      { error: "Could not reach the message store" },
      { status: 502 }
    );
  }
}

/** Send one message. `from` defaults to Skeeter; admin sends "them". */
export async function POST(req: Request, { params }: Ctx) {
  const { elfId } = await params;
  if (!candidateById(elfId)) {
    return NextResponse.json({ error: "No such elf" }, { status: 404 });
  }

  let text = "";
  let from: "me" | "them" = "me";
  try {
    const body = (await req.json()) as { text?: unknown; from?: unknown };
    text = typeof body.text === "string" ? body.text.trim() : "";
    if (body.from === "them") from = "them";
  } catch {
    text = "";
  }
  if (!text) {
    return NextResponse.json({ error: "Message was empty" }, { status: 400 });
  }
  if (text.length > 500) text = text.slice(0, 500);

  try {
    return NextResponse.json(await appendMessage(elfId, text, from));
  } catch (err) {
    console.error(err);
    return NextResponse.json(
      { error: "Could not reach the message store" },
      { status: 502 }
    );
  }
}
