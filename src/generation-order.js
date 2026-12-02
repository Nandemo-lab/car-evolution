// Display generations chronologically while keeping their published indexes
// stable in comparison URLs and saved candidate keys.
export function chronologicalGenerationEntries(generations) {
  return generations.map((generation, index) => ({ generation, index }))
    .sort((a, b) => Number(a.generation.startYear) - Number(b.generation.startYear) || a.index - b.index)
}
