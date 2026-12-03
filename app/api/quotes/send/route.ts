import { AdminCheck } from "@/lib/auth"
import { NextRequest, NextResponse } from "next/server"

export async function POST(request: NextRequest) {
     if (!AdminCheck(request)) return NextResponse.json({ error: "Forbidden" }, { status: 403 })
     // This sends the quote from the quote ID:it creates a signing link with a token, save it and set status to sent (and event sent) + send the email
}
