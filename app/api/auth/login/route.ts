import bcrypt from "bcrypt"
import jwt from "jsonwebtoken"
import { sql } from "@/lib/db"
import { redis } from "@/lib/redis"
import { NextRequest, NextResponse } from "next/server"
import z from "zod"

const LoginSchema = z.object({
     email: z.email().nonempty(),
     password: z
          .string()
          .min(1)
          .max(255)
          .nonempty()
          .regex(/^(?=.*\d)(?=.*[^A-Za-z0-9]).+$/),
})

export async function POST(request: NextRequest) {
     const result = LoginSchema.safeParse(request.json())

     if (!result.success) {
          return NextResponse.json({ error: "Wrong Credentials" }, { status: 400 })
     }

     const { email, password } = result.data

     const ip = request.headers.get("x-forwarded-for") ?? "unknown"
     const key = `login_attempts:${ip}`
     const attempts = (await redis.get<number>(key)) ?? 0

     if (attempts >= 5) {
          return NextResponse.json({ error: "Rate limited, try again in 15 minutes" }, { status: 429 })
     }

     const users = await sql`SELECT * FROM utilisateur WHERE user_mail = ${email}`
     const user = users[0]
     // Use of fake hash to prevent scanning to know if a user exists or not (cybersecurity thing)
     const hash = user?.password_hash ?? "$2b$10$WSNV9Om5ouu7yuF9gjfgB.TiXz3SAGi2Z.iBhPOpQ7npmZIvx1EcK"

     const passwordCheck = await bcrypt.compare(password, hash)

     if (!user || !passwordCheck) {
          // Increase the rate limiting by one
          await redis.set(key, attempts + 1, { ex: 60 * 15 })
          return NextResponse.json({ error: "Wrong Credentials" }, { status: 401 })
     }

     // Everything's good from there

     const token = jwt.sign({ id: user.id, email }, process.env.JWT_SECRET!, {
          expiresIn: "24h",
     })

     const response = NextResponse.json({ success: true })
     response.cookies.set("token", token, {
          httpOnly: true,
          secure: process.env.NODE_ENV === "production",
          sameSite: "lax",
          maxAge: 60 * 60 * 24 * 7,
     })

     await redis.del(key)
     return response
}
