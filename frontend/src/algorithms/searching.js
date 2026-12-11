// Step generators: Searching.
// Each takes the parsed input and returns the list of steps the player shows.

export const generateBinarySearchSteps = (arr, target) => {
  const sorted = [...arr].sort((a, b) => a - b);
  const steps = [{
    array: sorted,
    comparing: [],
    left: 0,
    right: sorted.length - 1,
    mid: -1,
    description: `Binary search for ${target} in sorted array`,
    variables: { target, 'array size': sorted.length },
    operations: { comparisons: 0, steps: 0 },
    phase: 'Starting',
    insight: 'Binary search works on sorted arrays, eliminating half the search space each step'
  }];

  let left = 0;
  let right = sorted.length - 1;
  let totalComparisons = 0;
  let searchSteps = 0;

  while (left <= right) {
    const mid = Math.floor((left + right) / 2);
    searchSteps++;
    const searchSpaceSize = right - left + 1;

    steps.push({
      array: sorted,
      comparing: [mid],
      left,
      right,
      mid,
      description: `Checking middle element at index ${mid}: ${sorted[mid]}`,
      variables: { left, right, mid, 'search space': searchSpaceSize },
      operations: { comparisons: totalComparisons, steps: searchSteps },
      phase: `Step ${searchSteps}`,
      insight: `Search space reduced to ${searchSpaceSize} elements. Middle element divides the space in half.`
    });

    totalComparisons++;

    if (sorted[mid] === target) {
      steps.push({
        array: sorted,
        comparing: [mid],
        left,
        right,
        mid,
        found: true,
        description: `✓ Found ${target} at index ${mid}!`,
        variables: { left, right, mid, target },
        operations: { comparisons: totalComparisons, steps: searchSteps },
        phase: 'Found',
        insight: `Binary search found the target in ${searchSteps} steps! Time complexity: O(log n) - Much faster than linear O(n)!`
      });
      return steps;
    }

    if (sorted[mid] < target) {
      left = mid + 1;
      steps.push({
        array: sorted,
        comparing: [],
        left,
        right,
        mid,
        description: `${sorted[mid]} < ${target}, eliminating left half. Search right →`,
        variables: { left, right, mid, 'eliminated': mid + 1 },
        operations: { comparisons: totalComparisons, steps: searchSteps },
        phase: `Step ${searchSteps}`,
        insight: `Target is larger, so it must be in the right half. Left half is eliminated!`
      });
    } else {
      right = mid - 1;
      steps.push({
        array: sorted,
        comparing: [],
        left,
        right,
        mid,
        description: `${sorted[mid]} > ${target}, eliminating right half. Search left ←`,
        variables: { left, right, mid, 'eliminated': sorted.length - mid },
        operations: { comparisons: totalComparisons, steps: searchSteps },
        phase: `Step ${searchSteps}`,
        insight: `Target is smaller, so it must be in the left half. Right half is eliminated!`
      });
    }
  }

  steps.push({
    array: sorted,
    comparing: [],
    left,
    right,
    mid: -1,
    found: false,
    description: `✗ ${target} not found in array after ${searchSteps} steps`,
    variables: { left, right, target },
    operations: { comparisons: totalComparisons, steps: searchSteps },
    phase: 'Not Found',
    insight: `Search space exhausted. Target does not exist in the array. Still only took ${searchSteps} steps!`
  });
  return steps;
};

export const generateLinearSearchSteps = (arr, target) => {
  const steps = [{
    array: [...arr],
    comparing: [],
    current: -1,
    found: false,
    description: `Starting linear search for ${target}`,
    variables: { target, 'array length': arr.length },
    operations: { comparisons: 0 },
    phase: 'Initialize',
    insight: 'Linear search checks each element sequentially from left to right until the target is found or we reach the end.'
  }];

  let comparisons = 0;

  for (let i = 0; i < arr.length; i++) {
    comparisons++;

    steps.push({
      array: [...arr],
      comparing: [i],
      current: i,
      found: false,
      description: `Checking element at index ${i}: Is ${arr[i]} equal to ${target}?`,
      variables: { target, 'current index': i, 'current value': arr[i] },
      operations: { comparisons },
      phase: `Searching (${i + 1}/${arr.length})`,
      insight: arr[i] === target ?
        `Found it! ${arr[i]} matches our target ${target}.` :
        `${arr[i]} ≠ ${target}, continue searching...`
    });

    if (arr[i] === target) {
      steps.push({
        array: [...arr],
        comparing: [i],
        current: i,
        found: true,
        description: `Found ${target} at index ${i}!`,
        variables: { target, 'found at': i },
        operations: { comparisons },
        phase: 'Complete - Found',
        insight: `Success! Found target in ${comparisons} comparison(s). Best case: O(1), Worst case: O(n), Average: O(n/2).`
      });
      return steps;
    }
  }

  steps.push({
    array: [...arr],
    comparing: [],
    current: -1,
    found: false,
    description: `${target} not found in array`,
    variables: { target, 'elements checked': arr.length },
    operations: { comparisons },
    phase: 'Complete - Not Found',
    insight: `Target not found after checking all ${arr.length} elements. Time complexity: O(n) where n is array length.`
  });
  return steps;
};

export const generateFindMinRotatedSteps = (nums) => {
  const steps = [{
    array: nums,
    left: -1,
    right: -1,
    mid: -1,
    description: `Finding minimum in rotated sorted array [${nums.join(', ')}]`,
    variables: { 'array length': nums.length },
    operations: { 'iterations': 0 },
    phase: 'Initialize',
    insight: 'Binary search: compare mid with right. If mid > right, minimum is in right half.'
  }];

  let left = 0;
  let right = nums.length - 1;
  let iterations = 0;

  while (left < right) {
    const mid = Math.floor((left + right) / 2);
    iterations++;

    steps.push({
      array: nums,
      left,
      right,
      mid,
      comparing: [left, mid, right],
      description: `Compare nums[${mid}]=${nums[mid]} with nums[${right}]=${nums[right]}`,
      variables: {
        'left': left,
        'mid': mid,
        'right': right,
        'nums[mid]': nums[mid],
        'nums[right]': nums[right]
      },
      operations: { iterations },
      phase: 'Binary Search',
      insight: `Search space: [${left}...${right}], checking index ${mid}`
    });

    if (nums[mid] > nums[right]) {
      // Minimum is in right half
      left = mid + 1;

      steps.push({
        array: nums,
        left,
        right,
        mid,
        comparing: [left, mid, right],
        moveRight: true,
        description: `${nums[mid]} > ${nums[right]}: search right half`,
        variables: { 'new left': left },
        operations: { iterations },
        phase: 'Search Right',
        insight: `Rotation point (minimum) must be in [${left}...${right}]`
      });
    } else {
      // Minimum is in left half (including mid)
      right = mid;

      steps.push({
        array: nums,
        left,
        right,
        mid,
        comparing: [left, mid, right],
        moveLeft: true,
        description: `${nums[mid]} ≤ ${nums[right]}: search left half`,
        variables: { 'new right': right },
        operations: { iterations },
        phase: 'Search Left',
        insight: `Minimum could be at mid or to its left`
      });
    }
  }

  steps.push({
    array: nums,
    left,
    right,
    mid: left,
    comparing: [left],
    minimum: nums[left],
    found: true,
    description: `✓ Minimum: ${nums[left]} at index ${left}`,
    variables: {
      'minimum': nums[left],
      'index': left
    },
    operations: { iterations },
    phase: 'Complete',
    insight: `Found minimum ${nums[left]}. Time: O(log n), Space: O(1)`
  });

  return steps;
};
