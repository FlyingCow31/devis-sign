import { AdminCheck } from "@/lib/auth"
import { NextRequest, NextResponse } from "next/server"
import jwt from "jsonwebtoken"
import { sql } from "@/lib/db"

export async function POST(request: NextRequest) {
     if (!AdminCheck(request)) return NextResponse.json({ error: "Forbidden" }, { status: 403 })
     // This sends the quote from the quote ID:it creates a signing link with a token, save it and set status to sent (and event sent) + send the email
     // TODO: in the frontend, don't wait until the process is done to return so that it stays fluid: validate in the background and show a notification if it failed
     const { quote_id } = await request.json()

     const quote = await sql`SELECT id, client_name, valid_until FROM quotes WHERE id = ${quote_id}`
     if (!quote[0]) return NextResponse.json({ error: "No quote found" }, { status: 404 })

     const validUntil = new Date(quote[0].valid_until)
     const exp = Math.floor(validUntil.getTime() / 1000)
     const validUntilIso = validUntil.toISOString()

     const sign_token =
          await sql`SELECT id, token_hash, revoked_at, used_at FROM sign_tokens WHERE quote_id = ${quote_id}`
     if (sign_token[0].revoked_at)
          return NextResponse.json({ error: "Token was already revoked, create a new one" }, { status: 404 })

     const token =
          sign_token[0].token_hash ??
          jwt.sign({ quote_id, client_name: quote[0].client_name, exp }, process.env.JWT_SECRET!)

     const [created] = await sql`
     WITH sign_token AS (
          INSERT INTO sign_tokens (quote_id, token_hash, expires_at, created_at)
          VALUES (${quote_id}, ${token}, ${validUntilIso}::timestamptz, now())
          RETURNING token_hash
     ), edit_quote AS (
          UPDATE quotes SET sent_at = now() WHERE id = ${quote_id}
     ),
      new_event AS (
      INSERT INTO quote_events (quote_id, type, detail) VALUES (${quote_id}, ${"sent"}, ${"Envoyé"})
     )
      SELECT s.token_hash
      FROM sign_token s
     `
     if (!created[0].token_hash) return NextResponse.json({ error: "Server error" }, { status: 501 })

     // TODO: include the mail sending script
}
