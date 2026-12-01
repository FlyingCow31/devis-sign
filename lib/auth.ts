import { cookies } from "next/headers"
import { connection, NextRequest } from "next/server"
import jwt from "jsonwebtoken"

export function AdminCheck(request: NextRequest): boolean {
     const token = request.cookies.get("token")?.value
     if (!token) return false

     try {
          const decoded = jwt.verify(token, process.env.JWT_SECRET!, { algorithms: ["HS256"] }) as {
               email: string
          }
          return decoded.email === process.env.ADMIN_EMAIL
     } catch {
          return false
     }
}

export async function AuthUser() {
     await connection()
     const token = (await cookies()).get("token")?.value
     if (!token) return null

     try {
          return jwt.verify(token, process.env.JWT_SECRET!, { algorithms: ["HS256"] }) as {
               id: number
               email: string
          }
     } catch {
          return null
     }
}
