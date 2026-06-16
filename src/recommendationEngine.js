export const CATEGORIES = ["Product", "Video", "Article", "Course", "Advertisement"];
export const DATASET_SIZES = [10, 100, 1000, 5000];
export const TOP_N_OPTIONS = [5, 10, 20, "All"];

const TITLES = {
  Product: [
    "Gaming Laptop",
    "Noise Cancelling Headphones",
    "Smart Fitness Watch",
    "Mechanical Keyboard",
    "4K Study Monitor",
  ],
  Video: [
    "DSA Tutorial Video",
    "Graph Traversal Explained",
    "React Dashboard Walkthrough",
    "Quick Sort Animation",
    "System Design Basics",
  ],
  Article: [
    "AI Article",
    "Sorting Algorithms Guide",
    "Cloud Computing Notes",
    "Cybersecurity Checklist",
    "Recommendation Systems Primer",
  ],
  Course: [
    "Web Development Course",
    "C++ DSA Masterclass",
    "Database Foundations",
    "Machine Learning Basics",
    "Operating Systems Course",
  ],
  Advertisement: [
    "Phone Advertisement",
    "Laptop Festival Offer",
    "Coding Bootcamp Ad",
    "Online Book Sale",
    "Student Cloud Credits",
  ],
};

export function calculateScore(item) {
  const clean = sanitizeItem(item);
  return (
    clean.clicks * 0.25 +
    clean.rating * 20 * 0.3 +
    clean.viewTime * 0.2 +
    clean.saveCount * 0.15 +
    clean.categoryMatch * 10 * 0.1
  );
}

export function sanitizeItem(item) {
  return {
    itemId: Number(item.itemId) || 0,
    title: String(item.title || "Untitled Item").slice(0, 80),
    category: CATEGORIES.includes(item.category) ? item.category : "Product",
    clicks: clamp(Number(item.clicks), 0, 100000),
    rating: clamp(Number(item.rating), 0, 5),
    viewTime: clamp(Number(item.viewTime), 0, 100000),
    saveCount: clamp(Number(item.saveCount), 0, 100000),
    categoryMatch: Number(item.categoryMatch) ? 1 : 0,
    score: Number(item.score) || 0,
  };
}

export function getSampleItems() {
  return [
    {
      itemId: 101,
      title: "Gaming Laptop",
      category: "Product",
      clicks: 180,
      rating: 4.8,
      viewTime: 90,
      saveCount: 35,
      categoryMatch: 1,
    },
    {
      itemId: 102,
      title: "DSA Tutorial Video",
      category: "Video",
      clicks: 150,
      rating: 4.7,
      viewTime: 120,
      saveCount: 42,
      categoryMatch: 1,
    },
    {
      itemId: 103,
      title: "AI Article",
      category: "Article",
      clicks: 90,
      rating: 4.2,
      viewTime: 70,
      saveCount: 15,
      categoryMatch: 1,
    },
    {
      itemId: 104,
      title: "Web Development Course",
      category: "Course",
      clicks: 130,
      rating: 4.6,
      viewTime: 100,
      saveCount: 28,
      categoryMatch: 1,
    },
    {
      itemId: 105,
      title: "Phone Advertisement",
      category: "Advertisement",
      clicks: 80,
      rating: 3.9,
      viewTime: 45,
      saveCount: 10,
      categoryMatch: 0,
    },
  ].map((item) => ({
    ...item,
    score: calculateScore(item),
  }));
}

export function generateDataset(size) {
  const items = [];
  for (let index = 0; index < size; index += 1) {
    const category = CATEGORIES[index % CATEGORIES.length];
    const options = TITLES[category];
    const title = `${options[index % options.length]} ${Math.floor(index / options.length) + 1}`;
    const clicks = randomInt(15, 250 + Math.min(size, 900));
    const rating = Number((Math.random() * 2.2 + 2.8).toFixed(1));
    const viewTime = randomInt(20, 180 + Math.min(size, 900));
    const saveCount = randomInt(0, 90 + Math.floor(size / 80));
    const categoryMatch = Math.random() > 0.28 ? 1 : 0;
    const item = {
      itemId: 1000 + index + 1,
      title,
      category,
      clicks,
      rating,
      viewTime,
      saveCount,
      categoryMatch,
    };
    items.push({
      ...item,
      score: calculateScore(item),
    });
  }
  return items;
}

export function quickSortRank(inputItems, options = {}) {
  const arr = cloneItems(inputItems).map((item) => ({
    ...item,
    score: calculateScore(item),
  }));
  const metrics = {
    comparisons: 0,
    swaps: 0,
    pivots: 0,
    executionTime: 0,
  };
  const steps = [];
  const maxSteps = options.maxSteps ?? 60;
  let stepId = 1;
  const start = performance.now();

  function record(type, title, description) {
    if (steps.length >= maxSteps) return;
    steps.push({
      id: stepId,
      type,
      title,
      description,
    });
    stepId += 1;
  }

  function swap(left, right) {
    if (left === right) return;
    [arr[left], arr[right]] = [arr[right], arr[left]];
    metrics.swaps += 1;
  }

  function partition(low, high) {
    const pivotIndex = low + Math.floor(Math.random() * (high - low + 1));
    const pivotItem = arr[pivotIndex];
    metrics.pivots += 1;
    record(
      "pivot",
      `Pivot: ${pivotItem.title}`,
      `Selected score ${pivotItem.score.toFixed(2)} inside index range ${low}-${high}.`,
    );
    swap(pivotIndex, high);
    const pivotScore = arr[high].score;
    let boundary = low - 1;

    for (let scan = low; scan < high; scan += 1) {
      metrics.comparisons += 1;
      if (
        arr[scan].score > pivotScore ||
        (arr[scan].score === pivotScore && arr[scan].rating > arr[high].rating) ||
        (arr[scan].score === pivotScore &&
          arr[scan].rating === arr[high].rating &&
          arr[scan].clicks > arr[high].clicks)
      ) {
        boundary += 1;
        swap(boundary, scan);
      }
    }

    swap(boundary + 1, high);
    record(
      "partition",
      `Partition at index ${boundary + 1}`,
      `Higher scores moved left; lower scores moved right for range ${low}-${high}.`,
    );
    return boundary + 1;
  }

  function quickSort(low, high) {
    if (low >= high) return;
    const pivotPosition = partition(low, high);
    quickSort(low, pivotPosition - 1);
    quickSort(pivotPosition + 1, high);
  }

  quickSort(0, arr.length - 1);
  metrics.executionTime = performance.now() - start;

  if (!steps.length && arr.length) {
    record("done", "Already ranked", "The selected subset needed no partition operations.");
  }

  return {
    items: arr,
    metrics,
    steps,
  };
}

export function addPositionDelta(current, previous) {
  const oldPositions = new Map();
  previous.forEach((item, index) => oldPositions.set(item.itemId, index + 1));
  return current.map((item, index) => {
    const oldPosition = oldPositions.get(item.itemId);
    return {
      ...item,
      delta: oldPosition ? oldPosition - (index + 1) : 0,
    };
  });
}

export function cloneItems(items) {
  return items.map((item) => ({ ...item }));
}

function randomInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function clamp(value, min, max) {
  if (Number.isNaN(value)) return min;
  return Math.min(max, Math.max(min, value));
}
