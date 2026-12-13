import { NextResponse } from 'next/server'
import { getInsight } from '@/lib/insight'

export const dynamic = 'force-dynamic'

export async function GET() {
  return NextResponse.json(await getInsight())
}