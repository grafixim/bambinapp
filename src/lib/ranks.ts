export const RANK_TITLES = ['Débutant', 'Débutant', 'Débutant', 'Explorateur', 'Explorateur', 'Explorateur', 'Aventurier', 'Aventurier', 'Aventurier', 'Expert', 'Expert', 'Expert', 'Maître', 'Maître', 'Maître', 'Champion', 'Champion', 'Champion', 'Légende', 'Légende', 'Légende']
export const RANK_EMOJIS = ['🌱', '🌱', '🌱', '🪴', '🪴', '🪴', '🌿', '🌿', '🌿', '🌳', '🌳', '🌳', '⭐', '⭐', '⭐', '🌟', '🌟', '🌟', '👑', '👑', '👑']
export const RANK_COLORS = ['#6BCB77', '#6BCB77', '#6BCB77', '#4D96FF', '#4D96FF', '#4D96FF', '#FF9A3C', '#FF9A3C', '#FF9A3C', '#9B59B6', '#9B59B6', '#9B59B6', '#FFD93D', '#FFD93D', '#FFD93D', '#FF6B6B', '#FF6B6B', '#FF6B6B', '#FF85A1', '#FF85A1', '#FF85A1']

export function getRank(level: number) {
  const idx = Math.min(Math.max(level - 1, 0), 20)
  return { title: RANK_TITLES[idx], emoji: RANK_EMOJIS[idx], color: RANK_COLORS[idx] }
}
