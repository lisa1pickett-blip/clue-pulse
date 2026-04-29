import { NextResponse } from "next/server";
import { readResults } from "@/lib/storage";

export async function GET() {
  try {
    const store = readResults();
    return NextResponse.json(store);
  } catch (err) {
    return NextResponse.json({ error: String(err) }, { status: 500 });
  }
}
