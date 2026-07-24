import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params

    const child = await db.child.findUnique({
      where: { id },
      include: {
        achievements: { include: { achievement: true } },
        progress: {
          include: {
            activity: {
              include: { world: true },
            },
          },
        },
      },
    })

    if (!child) {
      return NextResponse.json({ error: 'Enfant non trouvé' }, { status: 404 })
    }

    const totalGamesPlayed = child.progress.reduce((s, p) => s + p.attempts, 0)

    const completedProgress = child.progress.filter((p) => p.completed)
    const averageScore =
      completedProgress.length > 0
        ? Math.round(
            completedProgress.reduce((s, p) => s + p.bestScore, 0) /
              completedProgress.length
          )
        : 0

    // Estimate time: ~2 min per question attempt
    const totalTimeMinutes = totalGamesPlayed * 2

    // Most played world
    const worldPlayCount = new Map<string, { name: string; emoji: string; count: number }>()
    for (const p of child.progress) {
      const worldName = p.activity.world?.name || 'Inconnu'
      const worldEmoji = p.activity.world?.emoji || '🌍'
      const existing = worldPlayCount.get(worldName)
      if (existing) {
        existing.count += p.attempts
      } else {
        worldPlayCount.set(worldName, { name: worldName, emoji: worldEmoji, count: p.attempts })
      }
    }

    let mostPlayedWorld = { name: 'Aucun', emoji: '🌍', count: 0 }
    for (const w of worldPlayCount.values()) {
      if (w.count > mostPlayedWorld.count) mostPlayedWorld = w
    }

    // Average star rating (out of 3)
    const averageStars =
      completedProgress.length > 0
        ? parseFloat(
            (
              completedProgress.reduce((s, p) => s + p.bestStars, 0) /
              completedProgress.length
            ).toFixed(1)
          )
        : 0

    // Current streak
    const currentStreak = child.streak

    // Longest streak is the same as current streak (we don't track historical streaks)
    const longestStreak = currentStreak

    // Achievements unlocked
    const achievementsUnlocked = child.achievements.length
    const totalAchievements = await db.achievement.count()

    return NextResponse.json({
      totalGamesPlayed,
      averageScore,
      totalTimeMinutes,
      totalTimeFormatted: totalTimeMinutes >= 60
        ? `${Math.floor(totalTimeMinutes / 60)}h ${totalTimeMinutes % 60}min`
        : `${totalTimeMinutes}min`,
      mostPlayedWorld,
      currentStreak,
      longestStreak,
      achievementsUnlocked,
      totalAchievements,
      averageStars,
      totalActivities: child.progress.length,
      completedActivities: completedProgress.length,
      totalXP: child.xp,
      totalStars: child.stars,
      totalCoins: child.coins,
      level: child.level,
    })
  } catch (err) {
    console.error('Child stats error:', err)
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 })
  }
}