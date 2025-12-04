const categories: string[] = []

export function getCategories(): string[] {
  return categories
}

export function resetCategories(): void {
  categories.length = 0
}

export function addCategory(category: string): void {
  if (categories.includes(category)) {
    throw new Error('Category already exists.')
  }
  categories.push(category)
}

export function removeCategory(category: string): void {
  const index = categories.findIndex((c) => c === category)
  if (index !== -1) {
    categories.splice(index, 1)
  } else {
    throw new Error('Category not found.')
  }
}
