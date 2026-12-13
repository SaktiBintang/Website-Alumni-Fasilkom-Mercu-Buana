import { NextResponse } from 'next/server'
import { getHomeStats } from '@/lib/stats'

export const dynamic = 'force-dynamic'

export async function GET() {
  return NextResponse.json({ stats: await getHomeStats() })
}