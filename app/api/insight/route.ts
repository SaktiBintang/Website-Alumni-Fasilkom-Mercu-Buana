import { NextResponse } from 'next/server'
import { getInsight } from '@/lib/insight'

export const revalidate = 300

export async function GET() {
  return NextResponse.json(await getInsight())
}
