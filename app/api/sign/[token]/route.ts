import { NextRequest } from "next/server"

export async function Get(request: NextRequest, { params }: { params: Promise<{ token: string }> }) {
     const { token } = await params
     // This route checks the quoted hasn't expired, sets the quote to "seen", sends back the client side of the quote and everytime he clicks on the link, it adds a view event
}

export async function POST(request: NextRequest, { params }: { params: Promise<{ token: string }> }) {
     // This function triggers when the button is pressed. It checks the token again and that the quote isn't expired or signed/declined, generates the PDF, then calculate the PDF's SHA-256 fingerprint, save the proof into signature with his infos and set the quote to signed (and logs signed) + sends email to both of us
     // It must revoke the token in the end so that I can't send another one
}
