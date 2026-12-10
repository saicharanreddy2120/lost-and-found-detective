const STOP_WORDS = new Set([
  'a', 'an', 'and', 'are', 'as', 'at', 'be', 'by', 'for', 'from', 'has', 'have',
  'in', 'inside', 'into', 'is', 'it', 'its', 'near', 'of', 'on', 'or', 'some',
  'that', 'the', 'their', 'this', 'to', 'was', 'were', 'with', 'found', 'lost',
  'item', 'small', 'large', 'very', 'left', 'picked', 'up', 'around', 'outside',
])

const SYNONYM_GROUPS = [
  ['headphone', 'headphones', 'headset', 'earphone', 'earphones', 'earbud', 'earbuds', 'airpod', 'airpods'],
  ['laptop', 'macbook', 'notebook', 'ultrabook', 'chromebook', 'computer'],
  ['wallet', 'billfold', 'purse', 'cardholder', 'clutch', 'pouch'],
  ['phone', 'smartphone', 'iphone', 'mobile', 'android', 'cellphone', 'handset'],
  ['bag', 'backpack', 'rucksack', 'tote', 'satchel', 'duffel', 'luggage', 'suitcase'],
  ['key', 'keys', 'keychain', 'keyring', 'fob'],
  ['watch', 'smartwatch', 'timepiece', 'wristwatch'],
  ['glasses', 'eyeglasses', 'spectacles', 'sunglasses', 'shades'],
  ['metro', 'subway', 'station', 'train', 'transit', 'platform', 'terminal'],
  ['cafe', 'coffee', 'coffeeshop', 'bistro', 'bakery', 'espresso'],
  ['library', 'reading', 'study', 'hall', 'desk'],
  ['campus', 'university', 'college', 'student', 'union'],
  ['park', 'garden', 'trail', 'bench', 'fountain'],
  ['black', 'matte', 'dark', 'charcoal', 'onyx'],
  ['silver', 'gray', 'grey', 'metallic', 'aluminum', 'slate'],
  ['blue', 'navy', 'cobalt', 'azure', 'indigo'],
  ['brown', 'tan', 'camel', 'chocolate', 'leather', 'chestnut'],
  ['white', 'cream', 'ivory', 'beige'],
  ['red', 'crimson', 'burgundy', 'maroon', 'scarlet'],
  ['sticker', 'stickers', 'decal', 'decals', 'badge'],
  ['space', 'nasa', 'rocket', 'planet', 'astronaut'],
  ['id', 'card', 'pass', 'license', 'badge', 'membership'],
  ['sleeve', 'case', 'cover', 'pouch', 'hardcase'],
  ['scratch', 'mark', 'scuff', 'dent', 'nick'],
]

const CANONICAL_MAP = new Map()
SYNONYM_GROUPS.forEach((group, groupIndex) => {
  const canonical = `concept_${groupIndex}_${group[0]}`
  group.forEach((word) => {
    CANONICAL_MAP.set(word, canonical)
  })
})

const RELATED_CATEGORIES = {
  Electronics: ['Bags & Luggage', 'Documents & Books'],
  'Wallets & IDs': ['Documents & Books', 'Bags & Luggage'],
  'Bags & Luggage': ['Clothing & Accessories', 'Electronics', 'Wallets & IDs'],
  'Clothing & Accessories': ['Bags & Luggage', 'Jewelry & Watches'],
  'Jewelry & Watches': ['Clothing & Accessories', 'Keys'],
  Keys: ['Jewelry & Watches', 'Wallets & IDs'],
  'Documents & Books': ['Wallets & IDs', 'Electronics'],
}

function normalizeToken(raw) {
  let token = raw.toLowerCase().replace(/[^a-z0-9]/g, '')
  if (!token || token.length < 2 || STOP_WORDS.has(token)) return ''

  if (token.length > 4 && token.endsWith('ies')) {
    token = `${token.slice(0, -3)}y`
  } else if (token.length > 4 && /(ches|shes|xes|zes|sses)$/.test(token)) {
    token = token.slice(0, -2)
  } else if (token.length > 3 && token.endsWith('s') && !token.endsWith('ss')) {
    token = token.slice(0, -1)
  }

  return token
}

function tokenize(text) {
  if (!text) return []
  return text
    .split(/[\s,./;:!?()[\]"'_-]+/)
    .map(normalizeToken)
    .filter(Boolean)
}

function toSemanticKeys(tokens) {
  const keys = new Set()
  const labelByKey = new Map()

  tokens.forEach((token) => {
    const key = CANONICAL_MAP.get(token) || token
    keys.add(key)
    if (!labelByKey.has(key)) {
      labelByKey.set(key, token)
    }
  })

  return { keys, labelByKey }
}

function computeSetSimilarity(tokensA, tokensB) {
  if (!tokensA.length || !tokensB.length) return { score: 0, matches: [] }

  const semA = toSemanticKeys(tokensA)
  const semB = toSemanticKeys(tokensB)

  const intersection = []
  semA.keys.forEach((key) => {
    if (semB.keys.has(key)) {
      intersection.push(semA.labelByKey.get(key) || semB.labelByKey.get(key) || key)
    }
  })

  const unionSize = new Set([...semA.keys, ...semB.keys]).size
  const jaccard = unionSize > 0 ? intersection.length / unionSize : 0
  const minSize = Math.min(semA.keys.size, semB.keys.size)
  const overlapCoeff = minSize > 0 ? intersection.length / minSize : 0

  const combined = Math.min(1, jaccard * 0.35 + overlapCoeff * 0.65)
  return { score: combined, matches: intersection }
}

function diceBigrams(strA, strB) {
  const a = strA.toLowerCase().replace(/[^a-z0-9]/g, '')
  const b = strB.toLowerCase().replace(/[^a-z0-9]/g, '')
  if (a.length < 2 || b.length < 2) return 0
  if (a === b) return 1

  const bigramsA = new Map()
  for (let i = 0; i < a.length - 1; i += 1) {
    const gram = a.slice(i, i + 2)
    bigramsA.set(gram, (bigramsA.get(gram) || 0) + 1)
  }

  let overlap = 0
  for (let i = 0; i < b.length - 1; i += 1) {
    const gram = b.slice(i, i + 2)
    const count = bigramsA.get(gram) || 0
    if (count > 0) {
      bigramsA.set(gram, count - 1)
      overlap += 1
    }
  }

  return (2 * overlap) / (a.length - 1 + (b.length - 1))
}

function computeCategoryScore(catA, catB) {
  if (!catA || !catB) return 0.4
  if (catA === catB) return 1
  if (RELATED_CATEGORIES[catA]?.includes(catB)) return 0.45
  return 0
}

function computeLocationScore(locA, locB) {
  const tokensA = tokenize(locA)
  const tokensB = tokenize(locB)
  if (!tokensA.length || !tokensB.length) return { score: 0.3, matches: [] }

  const { score, matches } = computeSetSimilarity(tokensA, tokensB)
  const fuzzyTitle = diceBigrams(locA, locB)
  return {
    score: Math.min(1, Math.max(score, fuzzyTitle * 0.85)),
    matches,
  }
}

function computeAttributeScore(itemA, itemB) {
  let colorScore = 0.5
  let colorMatched = false
  if (itemA.color && itemB.color) {
    if (itemA.color === itemB.color) {
      colorScore = 1
      colorMatched = true
    } else {
      const colSim = computeSetSimilarity(tokenize(itemA.color), tokenize(itemB.color))
      colorScore = colSim.score > 0 ? 0.7 : 0.1
      colorMatched = colSim.score > 0
    }
  }

  let brandScore = 0.5
  let brandMatched = false
  const brandA = (itemA.brand || '').trim().toLowerCase()
  const brandB = (itemB.brand || '').trim().toLowerCase()

  if (brandA && brandB) {
    if (brandA === brandB || diceBigrams(brandA, brandB) >= 0.75) {
      brandScore = 1
      brandMatched = true
    } else {
      brandScore = 0.1
    }
  } else if (brandA || brandB) {
    const targetText = `${itemA.title} ${itemA.description} ${itemB.title} ${itemB.description}`.toLowerCase()
    const presentBrand = brandA || brandB
    if (targetText.includes(presentBrand)) {
      brandScore = 0.9
      brandMatched = true
    }
  }

  return {
    score: colorScore * 0.55 + brandScore * 0.45,
    colorMatched,
    brandMatched,
  }
}

function computeTimelineScore(lostItem, foundItem) {
  if (!lostItem.date || !foundItem.date) return { score: 0.6, note: '' }
  const lostTime = new Date(lostItem.date).getTime()
  const foundTime = new Date(foundItem.date).getTime()
  if (Number.isNaN(lostTime) || Number.isNaN(foundTime)) return { score: 0.6, note: '' }

  const diffDays = Math.round((foundTime - lostTime) / (1000 * 60 * 60 * 24))

  if (diffDays >= 0 && diffDays <= 2) {
    return {
      score: 1,
      note: diffDays === 0 ? 'Found on the same day' : `Found ${diffDays} day${diffDays > 1 ? 's' : ''} later`,
    }
  }
  if (diffDays > 2 && diffDays <= 7) {
    return { score: 0.8, note: `Found ${diffDays} days after lost date` }
  }
  if (diffDays > 7 && diffDays <= 21) {
    return { score: 0.55, note: `Found ${diffDays} days later` }
  }
  if (diffDays > 21) {
    return { score: 0.35, note: `Found ${diffDays} days later` }
  }
  if (diffDays === -1) {
    return { score: 0.5, note: '1 day date variance' }
  }
  return { score: 0.15, note: 'Found date precedes lost date' }
}

export function scoreMatch(itemA, itemB) {
  if (!itemA || !itemB || itemA.type === itemB.type) {
    return null
  }

  const lostItem = itemA.type === 'lost' ? itemA : itemB
  const foundItem = itemA.type === 'found' ? itemA : itemB

  const textA = [
    lostItem.title,
    lostItem.title, // weight title higher
    lostItem.description,
    ...(lostItem.tags || []),
  ].join(' ')

  const textB = [
    foundItem.title,
    foundItem.title,
    foundItem.description,
    ...(foundItem.tags || []),
  ].join(' ')

  const tokensA = tokenize(textA)
  const tokensB = tokenize(textB)
  const textSim = computeSetSimilarity(tokensA, tokensB)
  const titleDice = diceBigrams(lostItem.title, foundItem.title)
  const textScore = Math.min(1, textSim.score * 0.78 + titleDice * 0.22)

  const categoryScore = computeCategoryScore(lostItem.category, foundItem.category)
  const locationRes = computeLocationScore(lostItem.location, foundItem.location)
  const attrRes = computeAttributeScore(lostItem, foundItem)
  const timeRes = computeTimelineScore(lostItem, foundItem)

  const rawWeighted =
    textScore * 0.42 +
    categoryScore * 0.2 +
    locationRes.score * 0.16 +
    attrRes.score * 0.12 +
    timeRes.score * 0.1

  const percentage = Math.max(5, Math.min(99, Math.round(rawWeighted * 100)))

  let confidence = 'Weak Lead'
  if (percentage >= 72) confidence = 'High Match'
  else if (percentage >= 48) confidence = 'Possible Match'

  const reasons = []
  if (categoryScore === 1) {
    reasons.push(`Same category: ${lostItem.category}`)
  } else if (categoryScore > 0) {
    reasons.push(`Related categories (${lostItem.category} / ${foundItem.category})`)
  }
  if (textSim.matches.length > 0) {
    reasons.push(`Matched clues: ${textSim.matches.slice(0, 5).join(', ')}`)
  }
  if (locationRes.matches.length > 0) {
    reasons.push(`Area overlap: ${locationRes.matches.slice(0, 3).join(', ')}`)
  }
  if (attrRes.brandMatched) {
    reasons.push(`Brand match (${lostItem.brand || foundItem.brand})`)
  }
  if (attrRes.colorMatched) {
    reasons.push(`Color match (${lostItem.color})`)
  }
  if (timeRes.note) {
    reasons.push(timeRes.note)
  }

  return {
    id: `${lostItem.id}__${foundItem.id}`,
    lostItem,
    foundItem,
    score: percentage,
    confidence,
    matchedKeywords: textSim.matches,
    reasons,
    breakdown: {
      semantic: Math.round(textScore * 100),
      category: Math.round(categoryScore * 100),
      location: Math.round(locationRes.score * 100),
      attributes: Math.round(attrRes.score * 100),
      timeline: Math.round(timeRes.score * 100),
    },
  }
}

export function findMatchesForItem(targetItem, allItems, minScore = 30) {
  if (!targetItem) return []
  const oppositeType = targetItem.type === 'lost' ? 'found' : 'lost'

  return allItems
    .filter((item) => item.type === oppositeType && item.status !== 'resolved')
    .map((candidate) => scoreMatch(targetItem, candidate))
    .filter((match) => match && match.score >= minScore)
    .sort((a, b) => b.score - a.score)
}

export function findAllMatches(items, minScore = 38) {
  const openLost = items.filter((item) => item.type === 'lost' && item.status !== 'resolved')
  const openFound = items.filter((item) => item.type === 'found' && item.status !== 'resolved')

  const matches = []
  openLost.forEach((lost) => {
    openFound.forEach((found) => {
      const result = scoreMatch(lost, found)
      if (result && result.score >= minScore) {
        matches.push(result)
      }
    })
  })

  return matches.sort((a, b) => b.score - a.score)
}
