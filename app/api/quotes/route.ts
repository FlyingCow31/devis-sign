import { AdminCheck } from "@/lib/auth"
import { sql } from "@/lib/db"
import { computeTotals } from "@/lib/format"
import { QuoteInput } from "@/lib/types"
import { NextRequest, NextResponse } from "next/server"
import { success } from "zod"

// * Create a quote
export async function POST(request: NextRequest) {
     if (!AdminCheck(request)) return NextResponse.json({ error: "Forbidden" }, { status: 403 })
     // This gives a number, calculate the price and saves all the details, and event created
     const input = (await request.json()) as QuoteInput
     const { title, client, items, vatRate, notes, validUntil } = input
     const date = new Date()

     const address = client.address ?? "Pas d'adresse renseignée."
     const company = client.company ?? "Pas d'entreprise renseignée."

     const quotes = await sql`SELECT number FROM quotes`
     const number = quotes.length ?? 1
     const quoteNumber = `D${date.getFullYear()}-${String(number + 1).padStart(3, "0")}`

     const { subtotalCents, vatCents, totalCents } = computeTotals(items, vatRate)
     const newItems = items.map((item, index) => ({ ...item, position: index + 1 }))

     const [created] = await sql`
     WITH new_quote AS (
          INSERT INTO quotes (number, title, client_name, client_email, client_company, client_address, vat_rate, subtotal_cents, vat_cents, total_cents, notes, valid_until) VALUES (${quoteNumber}, ${title}, ${input.client.name}, ${input.client.email}, ${address}, ${company}, ${vatRate}, ${subtotalCents}, ${vatCents}, ${totalCents}, ${notes}, ${validUntil} ) RETURNING id, status
     ),
     new_items AS (
     INSERT INTO quote_items (quote_id, position, description, quantity, unit, unit_price_cents)
     SELECT 
          q.id, 
          (e.item->>'position')::integer,
          e.item->>'description',
          (e.item->>'quantity')::numeric,
          e.item->>'unit',
          (e.item->>'unitPriceCents')::integer
     FROM new_quote q,
          jsonb_array_elements(${JSON.stringify(newItems)}::jsonb) AS e(item)
     RETURNING id
     ),
     new_event AS (
      INSERT INTO quote_events (quote_id, type, detail) VALUES (q.id, ${"created"}, ${"Devis créé"})
      FROM new_quote q
      RETURNING quote_id
     )
      SELECT q.id, q.status, (SELECT count(*) FROM new_items) AS item_count
      FROM new_quote q
     `

     if (Number(created.item_count) !== newItems.length)
          return NextResponse.json({ error: "Server Error" }, { status: 501 })

     return NextResponse.json({ success: true, quote_id: created.id })
}
