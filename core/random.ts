export interface RandomNumberOptions {
  min: number;
  max: number;
  count: number;
  unique: boolean;
  sort?: 'asc' | 'desc' | null;
}

export function generateRandomNumbers(options: RandomNumberOptions): number[] {
  const { min, max, count, unique, sort } = options;
  const result: number[] = [];

  if (unique && (max - min + 1) < count) {
    throw new Error('Range too small for unique numbers');
  }

  const generated = new Set<number>();

  while (result.length < count) {
    const num = Math.floor(Math.random() * (max - min + 1)) + min;
    if (unique) {
      if (!generated.has(num)) {
        generated.add(num);
        result.push(num);
      }
    } else {
      result.push(num);
    }
  }

  if (sort === 'asc') {
    result.sort((a, b) => a - b);
  } else if (sort === 'desc') {
    result.sort((a, b) => b - a);
  }

  return result;
}
