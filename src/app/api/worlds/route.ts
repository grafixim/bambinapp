import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

// GET: Get all worlds with activity counts and optional completion status
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const childId = searchParams.get('childId')

    const worlds = await db.world.findMany({
      orderBy: { orderIndex: 'asc' },
      include: {
        _count: {
          select: { activities: true },
        },
      },
    })

    // If childId provided, add completion info
    if (childId) {
      const childProgress = await db.childProgress.findMany({
        where: { childId },
        select: {
          activityId: true,
          completed: true,
          bestStars: true,
        },
      })

      const progressMap = new Map(childProgress.map((p) => [p.activityId, p]))

      // Get all activities grouped by world for completion stats
      const allActivities = await db.activity.findMany({
        select: { id: true, worldId: true },
      })

      const activitiesByWorld = new Map<string, string[]>()
      for (const act of allActivities) {
        if (!activitiesByWorld.has(act.worldId)) {
          activitiesByWorld.set(act.worldId, [])
        }
        activitiesByWorld.get(act.worldId)!.push(act.id)
      }

      const enrichedWorlds = worlds.map((world) => {
        const worldActivityIds = activitiesByWorld.get(world.id) || []
        const completedCount = worldActivityIds.filter(
          (actId) => progressMap.get(actId)?.completed
        ).length
        const totalActivities = worldActivityIds.length

        return {
          ...world,
          totalActivities,
          completedActivities: completedCount,
          completionPercent: totalActivities > 0
            ? Math.round((completedCount / totalActivities) * 100)
            : 0,
          isUnlocked: (world.unlockLevel || 1) <= 1, // Default: assume level 1 child
        }
      })

      return NextResponse.json(enrichedWorlds)
    }

    const simplified = worlds.map((w) => ({
      ...w,
      totalActivities: w._count.activities,
    }))

    return NextResponse.json(simplified)
  } catch (error) {
    console.error('Error fetching worlds:', error)
    return NextResponse.json(
      { error: 'Impossible de récupérer les mondes' },
      { status: 500 }
    )
  }
}
