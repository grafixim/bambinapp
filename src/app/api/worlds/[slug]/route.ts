import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

// GET: Get world by slug with its activities
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await params
    const { searchParams } = new URL(request.url)
    const childId = searchParams.get('childId')

    const world = await db.world.findUnique({
      where: { slug },
      include: {
        activities: {
          orderBy: { orderIndex: 'asc' },
        },
      },
    })

    if (!world) {
      return NextResponse.json(
        { error: 'Monde non trouvé' },
        { status: 404 }
      )
    }

    // If childId provided, add progress info for each activity
    if (childId) {
      const progress = await db.childProgress.findMany({
        where: {
          childId,
          activityId: { in: world.activities.map((a) => a.id) },
        },
      })

      const progressMap = new Map(progress.map((p) => [p.activityId, p]))

      const enrichedActivities = world.activities.map((activity) => ({
        ...activity,
        progress: progressMap.get(activity.id) || null,
      }))

      return NextResponse.json({
        ...world,
        activities: enrichedActivities,
      })
    }

    return NextResponse.json(world)
  } catch (error) {
    console.error('Error fetching world:', error)
    return NextResponse.json(
      { error: 'Impossible de récupérer le monde' },
      { status: 500 }
    )
  }
}
