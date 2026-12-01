import { NextRequest } from "next/server"

export async function POST(request: NextRequest, { params }: { params: Promise<{ token: string }> }) {
     // This route gets the reason why it was declined , sets the quote declined and you can't access the link anymore
}
