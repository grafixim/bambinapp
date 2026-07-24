import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

// GET: Get activity by ID with its questions
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const { searchParams } = new URL(request.url)
    const childId = searchParams.get('childId')

    const activity = await db.activity.findUnique({
      where: { id },
      include: {
        world: {
          select: { name: true, slug: true, emoji: true, color: true },
        },
        questions: {
          orderBy: { orderIndex: 'asc' },
        },
      },
    })

    if (!activity) {
      return NextResponse.json(
        { error: 'Activité non trouvée' },
        { status: 404 }
      )
    }

    // If childId provided, include progress
    let progress = null
    if (childId) {
      progress = await db.childProgress.findUnique({
        where: {
          childId_activityId: { childId, activityId: id },
        },
      })
    }

    return NextResponse.json({
      ...activity,
      progress,
    })
  } catch (error) {
    console.error('Error fetching activity:', error)
    return NextResponse.json(
      { error: 'Impossible de récupérer l\'activité' },
      { status: 500 }
    )
  }
}
