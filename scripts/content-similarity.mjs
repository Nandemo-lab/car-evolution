// Count shared 8-grams only for pages that actually share a gram. The former
// all-pairs Set intersection scanned every gram for every pair of pages.
export function findNearestPages(pages) {
  const count = pages.length
  const pairCounts = new Uint32Array((count * (count - 1)) / 2)
  const postings = new Map()
  const pairIndex = (a, b) => a * count - (a * (a + 1)) / 2 + b - a - 1

  for (let index = 0; index < count; index++) {
    for (const gram of pages[index].grams) {
      let owners = postings.get(gram)
      if (!owners) {
        owners = []
        postings.set(gram, owners)
      }
      owners.push(index)
    }
  }

  for (const owners of postings.values()) {
    for (let i = 0; i < owners.length; i++) {
      for (let j = i + 1; j < owners.length; j++) {
        pairCounts[pairIndex(owners[i], owners[j])]++
      }
    }
  }

  const nearest = pages.map(() => ({ url: '', score: 0 }))
  // Walk pairs in ascending page order. Strict comparison preserves the
  // original first-match tie behavior for both sides of each pair.
  for (let i = 0; i < count; i++) {
    for (let j = i + 1; j < count; j++) {
      const shared = pairCounts[pairIndex(i, j)]
      if (!shared) continue
      const score = shared / Math.max(1, Math.min(pages[i].grams.size, pages[j].grams.size))
      if (score > nearest[i].score) nearest[i] = { url: pages[j].url, score: Number(score.toFixed(3)) }
      if (score > nearest[j].score) nearest[j] = { url: pages[i].url, score: Number(score.toFixed(3)) }
    }
  }
  return nearest
}
