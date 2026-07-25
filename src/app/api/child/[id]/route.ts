import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

// GET: Get child by ID with progress and achievements
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params

    const child = await db.child.findUnique({
      where: { id },
      include: {
        progress: {
          include: {
            activity: {
              select: { name: true, emoji: true, type: true, worldId: true },
            },
          },
          orderBy: { updatedAt: 'desc' },
        },
        achievements: {
          include: {
            achievement: true,
          },
          orderBy: { unlockedAt: 'desc' },
        },
      },
    })

    if (!child) {
      return NextResponse.json(
        { error: 'Profil non trouvé' },
        { status: 404 }
      )
    }

    return NextResponse.json(child)
  } catch (error) {
    console.error('Error fetching child:', error)
    return NextResponse.json(
      { error: 'Impossible de récupérer le profil' },
      { status: 500 }
    )
  }
}

// PUT: Update child stats
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const body = await request.json()
    const { xp, coins, stars, streak, level, name, age, avatarSeed } = body

    // Check if child exists
    const existing = await db.child.findUnique({ where: { id } })
    if (!existing) {
      return NextResponse.json(
        { error: 'Profil non trouvé' },
        { status: 404 }
      )
    }

    // Build update data
    const updateData: Record<string, unknown> = { lastPlayed: new Date() }

    if (xp !== undefined) updateData.xp = xp
    if (coins !== undefined) updateData.coins = coins
    if (stars !== undefined) updateData.stars = stars
    if (streak !== undefined) updateData.streak = streak
    if (level !== undefined) updateData.level = level
    if (name !== undefined) updateData.name = name
    if (age !== undefined) updateData.age = age
    if (avatarSeed !== undefined) updateData.avatarSeed = avatarSeed

    const child = await db.child.update({
      where: { id },
      data: updateData,
    })

    return NextResponse.json(child)
  } catch (error) {
    console.error('Error updating child:', error)
    return NextResponse.json(
      { error: 'Impossible de mettre à jour le profil' },
      { status: 500 }
    )
  }
}
