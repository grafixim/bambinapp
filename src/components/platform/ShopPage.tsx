'use client'

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useAppStore } from '@/lib/store'

const SHOP_ITEMS = [
  // Avatar Frames
  { id: 'frame-rainbow', name: 'Arc-en-ciel', emoji: '🌈', description: 'Un cadre coloré pour ton avatar !', price: 100, category: 'frames' },
  { id: 'frame-fire', name: 'Flamboyant', emoji: '🔥', description: 'Un cadre de feu pour les champions !', price: 200, category: 'frames' },
  { id: 'frame-star', name: 'Stellaire', emoji: '⭐', description: 'Un cadre brillant comme les étoiles !', price: 150, category: 'frames' },
  { id: 'frame-galaxy', name: 'Galaxie', emoji: '🌌', description: 'Un cadre cosmique magnifique !', price: 300, category: 'frames' },
  { id: 'frame-crystal', name: 'Cristal', emoji: '💎', description: 'Un cadre précieux et éblouissant !', price: 400, category: 'frames' },
  { id: 'frame-crown', name: 'Couronne', emoji: '👑', description: 'Le cadre des rois et reines !', price: 500, category: 'frames' },
  // Background Themes
  { id: 'bg-ocean', name: 'Océan', emoji: '🌊', description: 'Un fond marin apaisant', price: 120, category: 'backgrounds' },
  { id: 'bg-forest', name: 'Forêt', emoji: '🌲', description: 'Un fond nature et verdoyant', price: 120, category: 'backgrounds' },
  { id: 'bg-space', name: 'Espace', emoji: '🚀', description: 'Un fond spatial avec des étoiles', price: 200, category: 'backgrounds' },
  { id: 'bg-sunset', name: 'Coucher de soleil', emoji: '🌅', description: 'Un fond de soirée chaleureux', price: 150, category: 'backgrounds' },
  { id: 'bg-rainbow', name: 'Arc-en-ciel', emoji: '🌈', description: 'Un fond multicolore magique !', price: 250, category: 'backgrounds' },
  { id: 'bg-candy', name: 'Bonbon', emoji: '🍭', description: 'Un fond sucré et amusant !', price: 180, category: 'backgrounds' },
  // Title Badges
  { id: 'badge-explorer', name: 'Explorateur', emoji: '🗺️', description: 'Tu es un vrai explorateur !', price: 150, category: 'badges' },
  { id: 'badge-genius', name: 'Génie', emoji: '🧠', description: 'Le titre des grands penseurs', price: 250, category: 'badges' },
  { id: 'badge-champion', name: 'Champion', emoji: '🏆', description: 'Tu es le meilleur !', price: 350, category: 'badges' },
  { id: 'badge-legend', name: 'Légende', emoji: '✨', description: 'Un titre légendaire !', price: 500, category: 'badges' },
  { id: 'badge-ninja', name: 'Ninja', emoji: '🥷', description: 'Rapide et silencieux !', price: 200, category: 'badges' },
  { id: 'badge-pirate', name: 'Pirate', emoji: '🏴‍☠️', description: 'Trésor et aventures !', price: 200, category: 'badges' },
  // Power-Ups
  { id: 'power-hint', name: 'Indice Magique', emoji: '💡', description: 'Révèle un indice pendant un quiz !', price: 50, category: 'powerups' },
  { id: 'power-time', name: 'Sablier Magique', emoji: '⏳', description: '+30 secondes de temps bonus !', price: 75, category: 'powerups' },
  { id: 'power-double', name: 'Double Récompense', emoji: '✖️2', description: 'Double les pièces gagnées !', price: 150, category: 'powerups' },
  { id: 'power-shield', name: 'Bouclier', emoji: '🛡️', description: 'Annule une mauvaise réponse !', price: 100, category: 'powerups' },
  { id: 'power-lucky', name: 'Trèfle Chanceux', emoji: '🍀', description: 'Chance augmentée de 50% !', price: 200, category: 'powerups' },
  { id: 'power-star', name: 'Étoile Filante', emoji: '🌠', description: 'Gagne +2 étoiles bonus !', price: 250, category: 'powerups' },
]

const CATEGORIES = [
  { id: 'all', label: 'Tout', emoji: '🏪' },
  { id: 'frames', label: 'Cadres d\'avatar', emoji: '🎯' },
  { id: 'backgrounds', label: 'Thèmes de fond', emoji: '🎨' },
  { id: 'badges', label: 'Titres', emoji: '🏅' },
  { id: 'powerups', label: 'Power-Ups', emoji: '⚡' },
]

const CATEGORY_COLORS: Record<string, string> = {
  frames: '#FF6B6B',
  backgrounds: '#4D96FF',
  badges: '#FFD93D',
  powerups: '#FF9A3C',
}

export function ShopPage() {
  const navigate = useAppStore((s) => s.navigate)
  const currentChild = useAppStore((s) => s.currentChild)
  const coins = currentChild?.coins ?? 0
  const purchasedItems = useAppStore((s) => s.purchasedItems)
  const purchaseItem = useAppStore((s) => s.purchaseItem)
  const [activeCategory, setActiveCategory] = useState('all')
  const [purchasingId, setPurchasingId] = useState<string | null>(null)
  const [justPurchased, setJustPurchased] = useState<string | null>(null)

  const filteredItems = activeCategory === 'all'
    ? SHOP_ITEMS
    : SHOP_ITEMS.filter((item) => item.category === activeCategory)

  const handlePurchase = (item: typeof SHOP_ITEMS[0]) => {
    if (purchasedItems.includes(item.id)) return
    setPurchasingId(item.id)
    const success = purchaseItem(item.id, item.price)
    if (success) {
      setJustPurchased(item.id)
      setTimeout(() => setJustPurchased(null), 2000)
    }
    setTimeout(() => setPurchasingId(null), 300)
  }

  const categoryColor = activeCategory !== 'all' ? CATEGORY_COLORS[activeCategory] : '#6BCB77'

  return (
    <div className="page-enter min-h-screen relative">
      {/* Header */}
      <div className="gradient-shift bg-gradient-to-r from-purple-500/10 via-pink-500/10 to-orange-500/10 border-b border-border sticky top-0 z-10 backdrop-blur-sm">
        <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <button
              onClick={() => navigate('world-map')}
              className="text-sm text-muted-foreground hover:text-foreground transition-colors"
            >
              ← Retour
            </button>
          </div>
          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-orange-400 to-yellow-400 shadow-lg"
          >
            <motion.span
              animate={{ scale: [1, 1.2, 1] }}
              transition={{ duration: 1.5, repeat: Infinity }}
              className="text-lg"
            >
              🪙
            </motion.span>
            <span className="font-black text-white text-lg">{coins}</span>
          </motion.div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 py-6">
        {/* Title */}
        <motion.div
          initial={{ y: -20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          className="text-center mb-6"
        >
          <h1 className="text-3xl sm:text-4xl font-black mb-2">
            <span className="gradient-text">🛒 Boutique 🛍️</span>
          </h1>
          <p className="text-muted-foreground">
            Dépense tes pièces pour des objets cool !
          </p>
        </motion.div>

        {/* Categories */}
        <div className="flex gap-2 mb-6 overflow-x-auto pb-2 scrollbar-hide">
          {CATEGORIES.map((cat) => {
            const isActive = activeCategory === cat.id
            return (
              <motion.button
                key={cat.id}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => setActiveCategory(cat.id)}
                className={`flex-shrink-0 px-4 py-2 rounded-xl font-bold text-sm transition-all border-2 ${
                  isActive
                    ? 'text-white shadow-lg'
                    : 'bg-white text-muted-foreground border-border/50 hover:border-border'
                }`}
                style={
                  isActive
                    ? {
                        background: `linear-gradient(135deg, ${cat.id === 'all' ? '#6BCB77' : CATEGORY_COLORS[cat.id]}, ${cat.id === 'all' ? '#4D96FF' : CATEGORY_COLORS[cat.id]}cc)`,
                        borderColor: 'transparent',
                      }
                    : {}
                }
              >
                <span className="mr-1">{cat.emoji}</span>
                <span className="hidden sm:inline">{cat.label}</span>
              </motion.button>
            )
          })}
        </div>

        {/* Items Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
          <AnimatePresence mode="popLayout">
            {filteredItems.map((item, i) => {
              const isOwned = purchasedItems.includes(item.id)
              const canAfford = coins >= item.price
              const isJustBought = justPurchased === item.id
              const color = CATEGORY_COLORS[item.category]

              return (
                <motion.div
                  key={item.id}
                  layout
                  initial={{ scale: 0, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0, opacity: 0 }}
                  transition={{ delay: i * 0.05, type: 'spring', stiffness: 200, damping: 15 }}
                  className="relative"
                >
                  {/* Glow effect */}
                  <div
                    className="absolute -inset-0.5 rounded-2xl opacity-0 hover:opacity-100 transition-opacity duration-300 blur-sm"
                    style={{ background: `linear-gradient(135deg, ${color}40, ${color}10)` }}
                  />

                  {/* Purchase success animation */}
                  <AnimatePresence>
                    {isJustBought && (
                      <motion.div
                        initial={{ scale: 0, opacity: 1 }}
                        animate={{ scale: 2.5, opacity: 0 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 1 }}
                        className="absolute inset-0 flex items-center justify-center z-20 pointer-events-none"
                      >
                        <span className="text-5xl">✨</span>
                      </motion.div>
                    )}
                  </AnimatePresence>

                  <div className="relative bg-white rounded-2xl p-4 shadow-md hover:shadow-xl transition-all border border-border/50 overflow-hidden">
                    {/* Category color bar */}
                    <div
                      className="h-1.5 -mt-4 -mx-4 mb-3"
                      style={{ background: `linear-gradient(90deg, ${color}, ${color}80)` }}
                    />

                    {/* Emoji */}
                    <div className="text-center mb-2">
                      <motion.span
                        className="text-4xl inline-block"
                        animate={isOwned ? { y: [0, -5, 0] } : {}}
                        transition={{ duration: 2, repeat: isOwned ? Infinity : 0 }}
                      >
                        {item.emoji}
                      </motion.span>
                    </div>

                    {/* Name & Description */}
                    <h3 className="font-black text-sm text-center mb-1 truncate" style={{ color }}>{item.name}</h3>
                    <p className="text-xs text-muted-foreground text-center mb-3 line-clamp-2 min-h-[2rem]">
                      {item.description}
                    </p>

                    {/* Price & Button */}
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-1">
                        <span className="text-sm">🪙</span>
                        <span className={`font-black text-sm ${canAfford ? 'text-orange' : 'text-red-400'}`}>
                          {item.price}
                        </span>
                      </div>

                      {isOwned ? (
                        <motion.div
                          initial={{ scale: 0.8 }}
                          animate={{ scale: 1 }}
                          className="px-3 py-1.5 rounded-lg bg-lime/10 text-lime text-xs font-bold border border-lime/20"
                        >
                          Possédé ✓
                        </motion.div>
                      ) : (
                        <motion.button
                          whileHover={{ scale: 1.05 }}
                          whileTap={{ scale: 0.9 }}
                          onClick={() => handlePurchase(item)}
                          disabled={!canAfford || purchasingId !== null}
                          className={`px-3 py-1.5 rounded-lg text-xs font-bold text-white transition-all ${
                            canAfford
                              ? 'shadow-md hover:shadow-lg cursor-pointer'
                              : 'opacity-50 cursor-not-allowed bg-gray-400'
                          }`}
                          style={canAfford ? { background: `linear-gradient(135deg, ${color}, ${color}cc)` } : {}}
                        >
                          {purchasingId === item.id ? '⏳' : 'Acheter'}
                        </motion.button>
                      )}
                    </div>

                    {/* Owned badge */}
                    {isOwned && (
                      <motion.div
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        className="absolute top-2 right-2 w-6 h-6 rounded-full bg-lime flex items-center justify-center text-white text-xs font-bold shadow-sm"
                      >
                        ✓
                      </motion.div>
                    )}
                  </div>
                </motion.div>
              )
            })}
          </AnimatePresence>
        </div>

        {/* Purchase Summary */}
        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.5 }}
          className="mt-8 bg-white rounded-2xl p-5 shadow-lg border border-border/50"
        >
          <div className="flex items-center gap-2 mb-3">
            <span className="text-lg">🛍️</span>
            <h3 className="font-bold text-sm">Résumé de ta collection</h3>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="text-center p-2 rounded-xl bg-orange/10">
              <span className="text-xl">🪙</span>
              <div className="text-sm font-black text-orange">{coins} pièces</div>
              <div className="text-[10px] text-muted-foreground">Solde actuel</div>
            </div>
            <div className="text-center p-2 rounded-xl bg-coral/10">
              <span className="text-xl">🎯</span>
              <div className="text-sm font-black text-coral">
                {purchasedItems.filter((id) => id.startsWith('frame-')).length}/6
              </div>
              <div className="text-[10px] text-muted-foreground">Cadres</div>
            </div>
            <div className="text-center p-2 rounded-xl bg-sky/10">
              <span className="text-xl">🎨</span>
              <div className="text-sm font-black text-sky">
                {purchasedItems.filter((id) => id.startsWith('bg-')).length}/6
              </div>
              <div className="text-[10px] text-muted-foreground">Fonds</div>
            </div>
            <div className="text-center p-2 rounded-xl bg-sun/10">
              <span className="text-xl">🏅</span>
              <div className="text-sm font-black text-sun">
                {purchasedItems.filter((id) => id.startsWith('badge-')).length}/6
              </div>
              <div className="text-[10px] text-muted-foreground">Titres</div>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  )
}
