import { NextRequest, NextResponse } from "next/server";
import { assessUser } from "@/lib/engine";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const result = assessUser(body);
    return NextResponse.json(result);
  } catch (err) {
    console.error("Assessment error:", err);
    return NextResponse.json({ error: "Assessment failed" }, { status: 500 });
  }
}
