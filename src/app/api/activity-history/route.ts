import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const childId = searchParams.get('childId')

    if (!childId) {
      return NextResponse.json({ error: 'childId requis' }, { status: 400 })
    }

    const thirtyDaysAgo = new Date()
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30)

    const progressRecords = await db.childProgress.findMany({
      where: {
        childId,
        lastPlayed: { gte: thirtyDaysAgo },
      },
      include: {
        activity: {
          include: { world: true },
        },
      },
      orderBy: { lastPlayed: 'asc' },
    })

    const dateMap = new Map<string, { count: number; xp: number; worlds: Set<string> }>()

    for (let i = 29; i >= 0; i--) {
      const d = new Date()
      d.setDate(d.getDate() - i)
      const key = d.toISOString().split('T')[0]
      dateMap.set(key, { count: 0, xp: 0, worlds: new Set() })
    }

    for (const record of progressRecords) {
      if (!record.lastPlayed) continue
      const key = record.lastPlayed.toISOString().split('T')[0]
      const entry = dateMap.get(key)
      if (entry) {
        entry.count += Math.max(record.attempts, 1)
        const activityXP = record.activity.xpReward || 10
        entry.xp += Math.round(activityXP * (record.bestStars / Math.max(record.activity.starsMax, 1)))
        if (record.activity.world) {
          entry.worlds.add(record.activity.world.name)
        }
      }
    }

    const dates: string[] = []
    const activityCounts: number[] = []
    const xpPerDay: number[] = []
    const topicsPerDay: string[][] = []

    for (const [date, data] of dateMap) {
      const [, month, day] = date.split('-')
      dates.push(`${day}/${month}`)
      activityCounts.push(data.count)
      xpPerDay.push(data.xp)
      topicsPerDay.push(Array.from(data.worlds))
    }

    return NextResponse.json({ dates, activityCounts, xpPerDay, topicsPerDay })
  } catch (err) {
    console.error('Activity history error:', err)
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 })
  }
}
