import { NextResponse } from 'next/server'
import { getHomeStats } from '@/lib/stats'

export const revalidate = 300

export async function GET() {
  return NextResponse.json({ stats: await getHomeStats() })
}
