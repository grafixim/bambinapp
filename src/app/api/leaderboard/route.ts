import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

// GET: Leaderboard - all children sorted by XP descending
// Supports ?period=week for filtering by last 7 days
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const period = searchParams.get('period') || 'all'

    const whereClause: any = {}

    if (period === 'week') {
      const sevenDaysAgo = new Date()
      sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7)
      whereClause.lastPlayed = {
        gte: sevenDaysAgo,
      }
    }

    const children = await db.child.findMany({
      where: whereClause,
      orderBy: { xp: 'desc' },
      select: {
        id: true,
        name: true,
        age: true,
        avatarSeed: true,
        xp: true,
        level: true,
        coins: true,
        stars: true,
        streak: true,
        lastPlayed: true,
      },
    })

    // Add rank to each child
    const leaderboard = children.map((child, index) => ({
      ...child,
      rank: index + 1,
    }))

    return NextResponse.json(leaderboard)
  } catch (error) {
    console.error('Error fetching leaderboard:', error)
    return NextResponse.json(
      { error: 'Impossible de récupérer le classement' },
      { status: 500 }
    )
  }
}
