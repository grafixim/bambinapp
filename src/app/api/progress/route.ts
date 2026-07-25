import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

// Helper: Check and unlock achievements for a child
async function checkAndUnlockAchievements(childId: string) {
  const child = await db.child.findUnique({
    where: { id: childId },
    include: {
      progress: true,
      achievements: {
        select: { achievementId: true },
      },
    },
  })

  if (!child) return []

  const unlockedIds = new Set(child.achievements.map((a) => a.achievementId))
  const allAchievements = await db.achievement.findMany()
  const newUnlocks: string[] = []

  // Get completed activity count
  const completedActivities = child.progress.filter((p) => p.completed).length

  // Get total stars
  const totalStars = child.stars

  // Get activities completed per world
  const completedActivityIds = new Set(
    child.progress.filter((p) => p.completed).map((p) => p.activityId)
  )
  const allActivities = await db.activity.findMany({
    select: { id: true, worldId: true, world: { select: { slug: true } } },
  })

  const completedByWorldSlug = new Map<string, number>()
  const totalByWorldSlug = new Map<string, number>()

  for (const act of allActivities) {
    const slug = act.world.slug
    totalByWorldSlug.set(slug, (totalByWorldSlug.get(slug) || 0) + 1)
    if (completedActivityIds.has(act.id)) {
      completedByWorldSlug.set(slug, (completedByWorldSlug.get(slug) || 0) + 1)
    }
  }

  // Get unique worlds visited
  const visitedWorlds = new Set<string>()
  for (const act of allActivities) {
    if (completedActivityIds.has(act.id)) {
      visitedWorlds.add(act.world.slug)
    }
  }

  // Check each achievement condition
  for (const achievement of allAchievements) {
    if (unlockedIds.has(achievement.id)) continue

    let condition: { type: string; value?: number | string; slug?: string }
    try {
      condition = JSON.parse(achievement.condition)
    } catch {
      continue
    }

    let shouldUnlock = false

    switch (condition.type) {
      case 'first_activity':
        shouldUnlock = completedActivities >= 1
        break
      case 'visit_all_worlds':
        shouldUnlock = visitedWorlds.size >= (condition.value as number || 7)
        break
      case 'complete_world':
        if (condition.slug) {
          const completed = completedByWorldSlug.get(condition.slug) || 0
          const total = totalByWorldSlug.get(condition.slug) || 0
          shouldUnlock = total > 0 && completed >= total
        }
        break
      case 'stars':
        shouldUnlock = totalStars >= (condition.value as number || 100)
        break
      case 'level':
        shouldUnlock = child.level >= (condition.value as number || 5)
        break
      case 'streak':
        shouldUnlock = child.streak >= (condition.value as number || 7)
        break
      case 'completed_activities':
        shouldUnlock = completedActivities >= (condition.value as number || 10)
        break
      case 'coins':
        shouldUnlock = child.coins >= (condition.value as number || 500)
        break
    }

    if (shouldUnlock) {
      await db.childAchievement.create({
        data: {
          childId,
          achievementId: achievement.id,
        },
      })
      newUnlocks.push(achievement.id)
    }
  }

  return newUnlocks
}

// POST: Save or update progress
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { childId, activityId, score, starsEarned } = body

    if (!childId || !activityId) {
      return NextResponse.json(
        { error: 'childId et activityId sont requis' },
        { status: 400 }
      )
    }

    if (score < 0 || score > 100) {
      return NextResponse.json(
        { error: 'Le score doit être entre 0 et 100' },
        { status: 400 }
      )
    }

    if (starsEarned < 0 || starsEarned > 3) {
      return NextResponse.json(
        { error: 'Les étoiles doivent être entre 0 et 3' },
        { status: 400 }
      )
    }

    // Verify child and activity exist
    const [child, activity] = await Promise.all([
      db.child.findUnique({ where: { id: childId } }),
      db.activity.findUnique({ where: { id: activityId } }),
    ])

    if (!child) {
      return NextResponse.json(
        { error: 'Profil enfant non trouvé' },
        { status: 404 }
      )
    }

    if (!activity) {
      return NextResponse.json(
        { error: 'Activité non trouvée' },
        { status: 404 }
      )
    }

    // Check if it's a new best score
    const existing = await db.childProgress.findUnique({
      where: {
        childId_activityId: { childId, activityId },
      },
    })

    const isNewBest = !existing || score > existing.bestScore
    const isNewBestStars = !existing || starsEarned > existing.bestStars
    const isCompleted = score >= 60 // 60% is passing

    // Upsert progress
    const progress = await db.childProgress.upsert({
      where: {
        childId_activityId: { childId, activityId },
      },
      update: {
        score,
        starsEarned,
        attempts: { increment: 1 },
        bestScore: isNewBest ? score : undefined,
        bestStars: isNewBestStars ? starsEarned : undefined,
        completed: existing?.completed || isCompleted,
        lastPlayed: new Date(),
      },
      create: {
        childId,
        activityId,
        score,
        starsEarned,
        attempts: 1,
        bestScore: score,
        bestStars: starsEarned,
        completed: isCompleted,
        lastPlayed: new Date(),
      },
    })

    // If new completion, award XP and coins
    let xpGained = 0
    let coinsGained = 0

    if (!existing?.completed && isCompleted) {
      xpGained = activity.xpReward
      coinsGained = activity.coinsReward

      await db.child.update({
        where: { id: childId },
        data: {
          xp: { increment: xpGained },
          coins: { increment: coinsGained },
          stars: { increment: starsEarned },
          lastPlayed: new Date(),
        },
      })
    } else if (isNewBestStars) {
      // Award stars even if already completed, if new best
      const starDiff = starsEarned - (existing?.bestStars || 0)
      if (starDiff > 0) {
        await db.child.update({
          where: { id: childId },
          data: {
            stars: { increment: starDiff },
            lastPlayed: new Date(),
          },
        })
      }
    }

    // Check achievements
    const newAchievements = await checkAndUnlockAchievements(childId)

    return NextResponse.json({
      progress,
      xpGained,
      coinsGained,
      newAchievements,
      isCompleted,
      isNewBest,
    })
  } catch (error) {
    console.error('Error saving progress:', error)
    return NextResponse.json(
      { error: 'Impossible de sauvegarder la progression' },
      { status: 500 }
    )
  }
}
