import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

// GET: Get all children profiles
export async function GET() {
  try {
    const children = await db.child.findMany({
      orderBy: { createdAt: 'desc' },
    })
    return NextResponse.json(children)
  } catch (error) {
    console.error('Error fetching children:', error)
    return NextResponse.json(
      { error: 'Impossible de récupérer les profils' },
      { status: 500 }
    )
  }
}

// POST: Create a new child profile
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { name, age, avatarSeed } = body

    if (!name || !age) {
      return NextResponse.json(
        { error: 'Le nom et l\'âge sont requis' },
        { status: 400 }
      )
    }

    if (age < 3 || age > 12) {
      return NextResponse.json(
        { error: 'L\'âge doit être entre 3 et 12 ans' },
        { status: 400 }
      )
    }

    const child = await db.child.create({
      data: {
        name,
        age,
        avatarSeed: avatarSeed || 'default',
        xp: 0,
        level: 1,
        coins: 0,
        stars: 0,
        streak: 0,
      },
    })

    return NextResponse.json(child, { status: 201 })
  } catch (error) {
    console.error('Error creating child:', error)
    return NextResponse.json(
      { error: 'Impossible de créer le profil' },
      { status: 500 }
    )
  }
}
