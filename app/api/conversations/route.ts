import { NextResponse } from "next/server";
import { listConversations } from "@/lib/conversations";

export const dynamic = "force-dynamic";

/** Every thread, for the matches list. */
export async function GET() {
  try {
    return NextResponse.json(await listConversations());
  } catch (err) {
    console.error(err);
    return NextResponse.json([], { status: 200 });
  }
}
