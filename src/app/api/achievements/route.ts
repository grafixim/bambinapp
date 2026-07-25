import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

// GET: Get all achievements, with unlocked status if childId provided
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const childId = searchParams.get('childId')

    const achievements = await db.achievement.findMany({
      orderBy: { createdAt: 'asc' },
    })

    if (childId) {
      const childAchievements = await db.childAchievement.findMany({
        where: { childId },
        select: {
          achievementId: true,
          unlockedAt: true,
        },
      })

      const unlockedMap = new Map(
        childAchievements.map((ca) => [ca.achievementId, ca.unlockedAt])
      )

      const enriched = achievements.map((ach) => ({
        ...ach,
        isUnlocked: unlockedMap.has(ach.id),
        unlockedAt: unlockedMap.get(ach.id) || null,
      }))

      return NextResponse.json(enriched)
    }

    return NextResponse.json(achievements)
  } catch (error) {
    console.error('Error fetching achievements:', error)
    return NextResponse.json(
      { error: 'Impossible de récupérer les succès' },
      { status: 500 }
    )
  }
}
