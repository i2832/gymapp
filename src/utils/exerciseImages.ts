// src/utils/exerciseImages.ts

const imageModules = import.meta.glob('../data/exercises/*.{png,jpg,jpeg,webp}', {
  eager: true,
  import: 'default'
});

const imageMap: Record<string, string> = {};
for (const [path, url] of Object.entries(imageModules)) {
  const fileName = path.split('/').pop() || '';
  const nameWithoutExt = fileName.replace(/\.[^.]+$/, '').toLowerCase();
  imageMap[nameWithoutExt] = url as string;
}

// Нормализация названия упражнения для поиска файла
export const normalizeExerciseName = (name: string): string => {
  return name
    .toLowerCase()
    .trim()
    .replace(/[^\p{L}\p{N}\s-]/gu, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-');
};

// Поиск фото по названию упражнения
export const getExerciseImage = (exerciseName: string): string | null => {
  const slug = normalizeExerciseName(exerciseName);
  
  // 1. Точное совпадение
  if (imageMap[slug]) return imageMap[slug];
  
  // 2. Совпадение с ё→е
  const altSlug = slug.replace(/ё/g, 'е');
  if (imageMap[altSlug]) return imageMap[altSlug];
  
  // 3. Частичное совпадение
  for (const key in imageMap) {
    if (key === slug || slug.startsWith(key) || key.startsWith(slug)) {
      return imageMap[key];
    }
  }
  
  return null;
};

// Для отладки в консоли
export const getAllLoadedImages = () => Object.keys(imageMap);