// Step generators: Array.
// Each takes the parsed input and returns the list of steps the player shows.

export const generateTwoSumSteps = (arr, target) => {
  const steps = [{
    array: arr,
    hashMap: {},
    currentIndex: -1,
    comparing: [],
    description: `Finding two numbers that sum to ${target}`,
    variables: { target, 'array length': arr.length },
    operations: { 'hash lookups': 0, 'hash inserts': 0 },
    phase: 'Initialize',
    insight: 'Two Sum uses a hash map to store seen numbers. For each number, we check if its complement (target - num) exists in the map.'
  }];

  const hashMap = {};
  let hashLookups = 0;
  let hashInserts = 0;

  for (let i = 0; i < arr.length; i++) {
    const currentValue = arr[i];
    const complement = target - currentValue;
    hashLookups++;

    // Check if complement exists in hash map
    steps.push({
      array: arr,
      hashMap: { ...hashMap },
      currentIndex: i,
      comparing: [i],
      complement,
      description: `Check if ${complement} (${target} - ${currentValue}) exists in hash map`,
      variables: {
        'current index': i,
        'current value': currentValue,
        'complement': complement,
        'in map?': complement in hashMap ? 'YES' : 'NO'
      },
      operations: { 'hash lookups': hashLookups, 'hash inserts': hashInserts },
      phase: `Searching (${i + 1}/${arr.length})`,
      insight: `Looking for ${complement} in hash map. Current map: {${Object.entries(hashMap).map(([k, v]) => `${k}:${v}`).join(', ')}}`
    });

    if (complement in hashMap) {
      // Found the answer!
      const complementIndex = hashMap[complement];

      steps.push({
        array: arr,
        hashMap: { ...hashMap },
        currentIndex: i,
        comparing: [i, complementIndex],
        found: true,
        result: [complementIndex, i],
        description: `✓ Found! ${arr[complementIndex]} + ${currentValue} = ${target}`,
        variables: {
          'index 1': complementIndex,
          'value 1': arr[complementIndex],
          'index 2': i,
          'value 2': currentValue,
          'sum': arr[complementIndex] + currentValue
        },
        operations: { 'hash lookups': hashLookups, 'hash inserts': hashInserts },
        phase: 'Found',
        insight: `Solution found at indices [${complementIndex}, ${i}]. Hash map enabled O(n) time complexity by storing previously seen values.`
      });

      return steps;
    }

    // Add current value to hash map
    hashMap[currentValue] = i;
    hashInserts++;

    steps.push({
      array: arr,
      hashMap: { ...hashMap },
      currentIndex: i,
      comparing: [],
      description: `Add ${currentValue} → ${i} to hash map`,
      variables: {
        'added': `${currentValue} → index ${i}`,
        'map size': Object.keys(hashMap).length
      },
      operations: { 'hash lookups': hashLookups, 'hash inserts': hashInserts },
      phase: `Searching (${i + 1}/${arr.length})`,
      insight: `Complement ${complement} not found. Store ${currentValue} at index ${i} for future lookups.`
    });
  }

  // No solution found
  steps.push({
    array: arr,
    hashMap: { ...hashMap },
    currentIndex: -1,
    comparing: [],
    found: false,
    description: `No two numbers sum to ${target}`,
    variables: { target, 'checked': arr.length },
    operations: { 'hash lookups': hashLookups, 'hash inserts': hashInserts },
    phase: 'No Solution',
    insight: `Checked all ${arr.length} numbers. No pair adds up to ${target}.`
  });

  return steps;
};

export const generateMaxSubarraySteps = (arr) => {
  const steps = [{
    array: arr,
    currentIndex: -1,
    comparing: [],
    description: 'Starting Maximum Subarray (Kadane\'s Algorithm)',
    variables: { 'array length': arr.length },
    operations: { iterations: 0 },
    phase: 'Initialize',
    insight: 'Kadane\'s algorithm finds the contiguous subarray with maximum sum in O(n) time by tracking current sum and global max.'
  }];

  let maxSum = arr[0];
  let currentSum = arr[0];
  let maxStart = 0;
  let maxEnd = 0;
  let currentStart = 0;

  steps.push({
    array: arr,
    currentIndex: 0,
    comparing: [0],
    currentSum,
    maxSum,
    subarrayRange: [maxStart, maxEnd],
    description: `Initialize: maxSum = ${maxSum}, currentSum = ${currentSum}`,
    variables: { currentSum, maxSum, 'start': 0, 'end': 0 },
    operations: { iterations: 0 },
    phase: 'Initialize',
    insight: `Start with first element ${arr[0]} as both current and max sum.`
  });

  for (let i = 1; i < arr.length; i++) {
    const prevSum = currentSum;

    if (currentSum + arr[i] > arr[i]) {
      currentSum = currentSum + arr[i];
    } else {
      currentSum = arr[i];
      currentStart = i;
    }

    steps.push({
      array: arr,
      currentIndex: i,
      comparing: [i],
      currentSum,
      maxSum,
      subarrayRange: [maxStart, maxEnd],
      description: `At ${arr[i]}: extend (${prevSum + arr[i]}) vs restart (${arr[i]})`,
      variables: {
        'current value': arr[i],
        'extend sum': prevSum + arr[i],
        'start new': arr[i],
        'decision': currentSum === arr[i] ? 'RESTART' : 'EXTEND',
        currentSum,
        maxSum
      },
      operations: { iterations: i },
      phase: `Iterating (${i + 1}/${arr.length})`,
      insight: currentSum === arr[i] ?
        `Starting new subarray from index ${i}` :
        `Extending current subarray`
    });

    if (currentSum > maxSum) {
      maxSum = currentSum;
      maxStart = currentStart;
      maxEnd = i;

      steps.push({
        array: arr,
        currentIndex: i,
        comparing: Array.from({ length: maxEnd - maxStart + 1 }, (_, idx) => maxStart + idx),
        currentSum,
        maxSum,
        subarrayRange: [maxStart, maxEnd],
        found: true,
        description: `✓ New max: ${maxSum}`,
        variables: {
          maxSum,
          'subarray': `[${maxStart}..${maxEnd}]`
        },
        operations: { iterations: i },
        phase: `New Max`,
        insight: `New max subarray at indices [${maxStart}..${maxEnd}]`
      });
    }
  }

  steps.push({
    array: arr,
    currentIndex: -1,
    comparing: Array.from({ length: maxEnd - maxStart + 1 }, (_, idx) => maxStart + idx),
    currentSum,
    maxSum,
    subarrayRange: [maxStart, maxEnd],
    found: true,
    description: `Complete! Max sum = ${maxSum}`,
    variables: {
      maxSum,
      'subarray': `[${maxStart}..${maxEnd}]`
    },
    operations: { iterations: arr.length - 1 },
    phase: 'Complete',
    insight: `Maximum subarray sum ${maxSum}. Time: O(n), Space: O(1).`
  });

  return steps;
};

export const generateProductExceptSelfSteps = (arr) => {
  const steps = [{
    array: arr,
    prefixProducts: new Array(arr.length).fill(1),
    suffixProducts: new Array(arr.length).fill(1),
    result: new Array(arr.length).fill(1),
    currentIndex: -1,
    description: `Computing product of array except self for [${arr.join(', ')}]`,
    variables: { 'array length': arr.length },
    operations: { 'multiplications': 0 },
    phase: 'Initialize',
    insight: 'Use prefix and suffix products. For each index: result[i] = prefix[i-1] × suffix[i+1]'
  }];

  const n = arr.length;
  const prefix = new Array(n).fill(1);
  const suffix = new Array(n).fill(1);
  const result = new Array(n).fill(1);
  let multiplications = 0;

  // Build prefix products
  for (let i = 1; i < n; i++) {
    prefix[i] = prefix[i - 1] * arr[i - 1];
    multiplications++;

    steps.push({
      array: arr,
      prefixProducts: [...prefix],
      suffixProducts: [...suffix],
      result: [...result],
      currentIndex: i,
      comparing: [i - 1, i],
      description: `Prefix[${i}] = Prefix[${i - 1}] × arr[${i - 1}] = ${prefix[i - 1]} × ${arr[i - 1]} = ${prefix[i]}`,
      variables: {
        'current index': i,
        'prefix[i-1]': prefix[i - 1],
        'arr[i-1]': arr[i - 1],
        'prefix[i]': prefix[i]
      },
      operations: { multiplications },
      phase: `Building Prefix (${i}/${n - 1})`,
      insight: `Prefix[${i}] stores the product of all elements before index ${i}`
    });
  }

  steps.push({
    array: arr,
    prefixProducts: [...prefix],
    suffixProducts: [...suffix],
    result: [...result],
    currentIndex: -1,
    description: `✓ Prefix products complete`,
    variables: { 'prefix': prefix.join(', ') },
    operations: { multiplications },
    phase: 'Prefix Complete',
    insight: `Prefix array built. Each prefix[i] = product of all elements left of i`
  });

  // Build suffix products
  for (let i = n - 2; i >= 0; i--) {
    suffix[i] = suffix[i + 1] * arr[i + 1];
    multiplications++;

    steps.push({
      array: arr,
      prefixProducts: [...prefix],
      suffixProducts: [...suffix],
      result: [...result],
      currentIndex: i,
      comparing: [i, i + 1],
      description: `Suffix[${i}] = Suffix[${i + 1}] × arr[${i + 1}] = ${suffix[i + 1]} × ${arr[i + 1]} = ${suffix[i]}`,
      variables: {
        'current index': i,
        'suffix[i+1]': suffix[i + 1],
        'arr[i+1]': arr[i + 1],
        'suffix[i]': suffix[i]
      },
      operations: { multiplications },
      phase: `Building Suffix (${n - 1 - i}/${n - 1})`,
      insight: `Suffix[${i}] stores the product of all elements after index ${i}`
    });
  }

  steps.push({
    array: arr,
    prefixProducts: [...prefix],
    suffixProducts: [...suffix],
    result: [...result],
    currentIndex: -1,
    description: `✓ Suffix products complete`,
    variables: { 'suffix': suffix.join(', ') },
    operations: { multiplications },
    phase: 'Suffix Complete',
    insight: `Suffix array built. Each suffix[i] = product of all elements right of i`
  });

  // Compute final result
  for (let i = 0; i < n; i++) {
    result[i] = prefix[i] * suffix[i];
    multiplications++;

    steps.push({
      array: arr,
      prefixProducts: [...prefix],
      suffixProducts: [...suffix],
      result: [...result],
      currentIndex: i,
      comparing: [i],
      description: `Result[${i}] = Prefix[${i}] × Suffix[${i}] = ${prefix[i]} × ${suffix[i]} = ${result[i]}`,
      variables: {
        'index': i,
        'prefix[i]': prefix[i],
        'suffix[i]': suffix[i],
        'result[i]': result[i]
      },
      operations: { multiplications },
      phase: `Computing Result (${i + 1}/${n})`,
      insight: `Result[${i}] = product of all elements except arr[${i}]`
    });
  }

  steps.push({
    array: arr,
    prefixProducts: [...prefix],
    suffixProducts: [...suffix],
    result: [...result],
    currentIndex: -1,
    found: true,
    description: `✓ Complete! Result: [${result.join(', ')}]`,
    variables: { 'result': result.join(', ') },
    operations: { multiplications },
    phase: 'Complete',
    insight: `Product except self computed. Time: O(n), Space: O(1) excluding output`
  });

  return steps;
};

export const generateContainsDuplicateSteps = (arr) => {
  const steps = [{
    array: arr,
    seen: new Set(),
    currentIndex: -1,
    comparing: [],
    description: `Checking for duplicates in [${arr.join(', ')}]`,
    variables: { 'array length': arr.length, 'seen size': 0 },
    operations: { 'checks': 0 },
    phase: 'Initialize',
    insight: 'Use a hash set to track seen numbers. If a number is already in the set, we found a duplicate.'
  }];

  const seen = new Set();
  let checks = 0;

  for (let i = 0; i < arr.length; i++) {
    const num = arr[i];
    checks++;

    // Check if number is in set
    steps.push({
      array: arr,
      seen: new Set(seen),
      currentIndex: i,
      comparing: [i],
      checking: num,
      description: `Check if ${num} exists in set`,
      variables: {
        'current index': i,
        'current value': num,
        'set size': seen.size,
        'in set?': seen.has(num) ? 'YES - DUPLICATE!' : 'NO'
      },
      operations: { checks },
      phase: `Checking (${i + 1}/${arr.length})`,
      insight: `Looking for ${num} in set: {${Array.from(seen).join(', ')}}`
    });

    if (seen.has(num)) {
      // Found duplicate!
      steps.push({
        array: arr,
        seen: new Set(seen),
        currentIndex: i,
        comparing: [i],
        found: true,
        duplicate: num,
        description: `✗ Duplicate found! ${num} appears more than once`,
        variables: {
          'duplicate': num,
          'index': i
        },
        operations: { checks },
        phase: 'Duplicate Found',
        insight: `${num} was already in the set. Array contains duplicates.`
      });

      return steps;
    }

    // Add to set
    seen.add(num);

    steps.push({
      array: arr,
      seen: new Set(seen),
      currentIndex: i,
      comparing: [],
      description: `Add ${num} to set`,
      variables: {
        'added': num,
        'set size': seen.size
      },
      operations: { checks },
      phase: `Checking (${i + 1}/${arr.length})`,
      insight: `${num} not found. Add to set for future lookups.`
    });
  }

  // No duplicates
  steps.push({
    array: arr,
    seen: new Set(seen),
    currentIndex: -1,
    comparing: [],
    found: false,
    description: `✓ No duplicates found!`,
    variables: {
      'checked': arr.length,
      'unique values': seen.size
    },
    operations: { checks },
    phase: 'Complete',
    insight: `All ${arr.length} values are unique. Time: O(n), Space: O(n)`
  });

  return steps;
};

export const generateContainerMostWaterSteps = (heights) => {
  const steps = [{
    array: heights,
    left: -1,
    right: -1,
    maxArea: 0,
    description: `Finding container with most water`,
    variables: { 'heights': heights.length },
    operations: { 'calculations': 0 },
    phase: 'Initialize',
    insight: 'Use two pointers. Area = min(height[left], height[right]) × distance. Move pointer with smaller height.'
  }];

  let left = 0;
  let right = heights.length - 1;
  let maxArea = 0;
  let bestLeft = 0;
  let bestRight = heights.length - 1;
  let calculations = 0;

  steps.push({
    array: heights,
    left,
    right,
    maxArea,
    description: `Start with pointers at both ends`,
    variables: { left, right },
    operations: { calculations },
    phase: 'Start',
    insight: `Initial width = ${right - left}`
  });

  while (left < right) {
    const width = right - left;
    const height = Math.min(heights[left], heights[right]);
    const area = width * height;
    calculations++;

    steps.push({
      array: heights,
      left,
      right,
      currentArea: area,
      maxArea,
      description: `Area = min(${heights[left]}, ${heights[right]}) × ${width} = ${area}`,
      variables: {
        'left': left,
        'right': right,
        'width': width,
        'min height': height,
        'area': area,
        'max area': maxArea
      },
      operations: { calculations },
      phase: 'Calculate',
      insight: `Container bounded by heights ${heights[left]} and ${heights[right]}`
    });

    if (area > maxArea) {
      maxArea = area;
      bestLeft = left;
      bestRight = right;

      steps.push({
        array: heights,
        left,
        right,
        currentArea: area,
        maxArea,
        bestLeft,
        bestRight,
        found: true,
        description: `✓ New max area: ${maxArea}`,
        variables: {
          'max area': maxArea,
          'container': `[${bestLeft}, ${bestRight}]`
        },
        operations: { calculations },
        phase: 'New Max',
        insight: `Best container so far: left=${bestLeft}, right=${bestRight}`
      });
    }

    // Move pointer with smaller height
    if (heights[left] < heights[right]) {
      steps.push({
        array: heights,
        left,
        right,
        currentArea: area,
        maxArea,
        moveLeft: true,
        description: `Move left pointer (${heights[left]} < ${heights[right]})`,
        variables: {
          'moving': 'left',
          'reason': `${heights[left]} < ${heights[right]}`
        },
        operations: { calculations },
        phase: 'Move Pointer',
        insight: `Left height is smaller, so moving right pointer can't increase area`
      });
      left++;
    } else {
      steps.push({
        array: heights,
        left,
        right,
        currentArea: area,
        maxArea,
        moveRight: true,
        description: `Move right pointer (${heights[right]} ≤ ${heights[left]})`,
        variables: {
          'moving': 'right',
          'reason': `${heights[right]} ≤ ${heights[left]}`
        },
        operations: { calculations },
        phase: 'Move Pointer',
        insight: `Right height is smaller/equal, so moving left pointer can't increase area`
      });
      right--;
    }
  }

  steps.push({
    array: heights,
    left,
    right,
    maxArea,
    bestLeft,
    bestRight,
    found: true,
    description: `✓ Max area: ${maxArea}`,
    variables: {
      'max area': maxArea,
      'left index': bestLeft,
      'right index': bestRight,
      'width': bestRight - bestLeft,
      'height': Math.min(heights[bestLeft], heights[bestRight])
    },
    operations: { calculations },
    phase: 'Complete',
    insight: `Maximum water: ${maxArea} units. Container from index ${bestLeft} to ${bestRight}. Time: O(n), Space: O(1)`
  });

  return steps;
};

export const generateThreeSumSteps = (nums) => {
  const steps = [{
    array: nums,
    sorted: [],
    currentIndex: -1,
    description: `Finding all triplets that sum to 0`,
    variables: { 'array length': nums.length },
    operations: { 'iterations': 0 },
    phase: 'Initialize',
    insight: 'Sort array first. For each element, use two pointers to find pairs that sum to -element.'
  }];

  const sorted = [...nums].sort((a, b) => a - b);
  const result = [];
  let iterations = 0;

  steps.push({
    array: nums,
    sorted: [...sorted],
    currentIndex: -1,
    description: `Sorted array: [${sorted.join(', ')}]`,
    variables: { 'sorted': sorted.join(', ') },
    operations: { iterations },
    phase: 'Sorted',
    insight: `Sorted array to use two-pointer technique`
  });

  for (let i = 0; i < sorted.length - 2; i++) {
    // Skip duplicates
    if (i > 0 && sorted[i] === sorted[i - 1]) {
      steps.push({
        array: nums,
        sorted: [...sorted],
        currentIndex: i,
        description: `Skip duplicate ${sorted[i]}`,
        variables: { 'skipping': sorted[i] },
        operations: { iterations },
        phase: 'Skip Duplicate',
        insight: `Already processed ${sorted[i]} in previous iteration`
      });
      continue;
    }

    const target = -sorted[i];
    let left = i + 1;
    let right = sorted.length - 1;

    steps.push({
      array: nums,
      sorted: [...sorted],
      currentIndex: i,
      left,
      right,
      target,
      description: `Fix ${sorted[i]}, find pairs that sum to ${target}`,
      variables: {
        'i': i,
        'value': sorted[i],
        'target sum': target,
        'left': left,
        'right': right
      },
      operations: { iterations },
      phase: `Outer Loop (${i + 1}/${sorted.length - 2})`,
      insight: `Looking for pairs that sum to ${target} to make total sum = 0`
    });

    while (left < right) {
      iterations++;
      const sum = sorted[left] + sorted[right];

      steps.push({
        array: nums,
        sorted: [...sorted],
        currentIndex: i,
        left,
        right,
        sum,
        target,
        description: `${sorted[i]} + ${sorted[left]} + ${sorted[right]} = ${sorted[i] + sum}`,
        variables: {
          'sum': sorted[i] + sum,
          'target': 0,
          'diff': sum - target
        },
        operations: { iterations },
        phase: 'Two Pointer',
        insight: `Checking triplet [${sorted[i]}, ${sorted[left]}, ${sorted[right]}]`
      });

      if (sum === target) {
        result.push([sorted[i], sorted[left], sorted[right]]);

        steps.push({
          array: nums,
          sorted: [...sorted],
          currentIndex: i,
          left,
          right,
          found: true,
          triplet: [sorted[i], sorted[left], sorted[right]],
          result: result.map(r => [...r]),
          description: `✓ Found: [${sorted[i]}, ${sorted[left]}, ${sorted[right]}]`,
          variables: {
            'triplet': `[${sorted[i]}, ${sorted[left]}, ${sorted[right]}]`,
            'total found': result.length
          },
          operations: { iterations },
          phase: 'Found Triplet',
          insight: `${sorted[i]} + ${sorted[left]} + ${sorted[right]} = 0`
        });

        // Skip duplicates
        while (left < right && sorted[left] === sorted[left + 1]) left++;
        while (left < right && sorted[right] === sorted[right - 1]) right--;

        left++;
        right--;
      } else if (sum < target) {
        steps.push({
          array: nums,
          sorted: [...sorted],
          currentIndex: i,
          left,
          right,
          sum,
          target,
          moveLeft: true,
          description: `Sum too small (${sum} < ${target}), move left →`,
          operations: { iterations },
          phase: 'Adjust',
          insight: `Need larger sum, increment left pointer`
        });
        left++;
      } else {
        steps.push({
          array: nums,
          sorted: [...sorted],
          currentIndex: i,
          left,
          right,
          sum,
          target,
          moveRight: true,
          description: `Sum too large (${sum} > ${target}), move right ←`,
          operations: { iterations },
          phase: 'Adjust',
          insight: `Need smaller sum, decrement right pointer`
        });
        right--;
      }
    }
  }

  steps.push({
    array: nums,
    sorted: [...sorted],
    currentIndex: -1,
    result: result.map(r => [...r]),
    description: `✓ Found ${result.length} triplet(s)`,
    variables: {
      'total triplets': result.length,
      'triplets': result.map(r => `[${r.join(', ')}]`).join(', ')
    },
    operations: { iterations },
    phase: 'Complete',
    insight: result.length > 0 ?
      `All triplets: ${result.map(r => `[${r.join(', ')}]`).join(', ')}. Time: O(n²), Space: O(1)` :
      `No triplets sum to 0. Time: O(n²), Space: O(1)`
  });

  return steps;
};

export const generateMaxProductSubarraySteps = (nums) => {
  const steps = [{
    array: nums,
    currentIndex: -1,
    description: `Finding maximum product subarray in [${nums.join(', ')}]`,
    variables: { 'array length': nums.length },
    operations: { 'iterations': 0 },
    phase: 'Initialize',
    insight: 'Track both max and min products (negative × negative = positive)'
  }];

  let maxProduct = nums[0];
  let currentMax = nums[0];
  let currentMin = nums[0];

  steps.push({
    array: nums,
    currentIndex: 0,
    comparing: [0],
    currentMax,
    currentMin,
    maxProduct,
    description: `Initialize: max=${maxProduct}, currentMax=${currentMax}, currentMin=${currentMin}`,
    variables: { maxProduct, currentMax, currentMin },
    operations: { 'iterations': 0 },
    phase: 'Initialize',
    insight: 'Start with first element'
  });

  for (let i = 1; i < nums.length; i++) {
    const num = nums[i];
    // Values from before this step; the step text shows the calculation with these.
    const prevMax = currentMax;
    const prevMin = currentMin;

    // If current number is negative, swap max and min
    const candidates = [num, num * prevMax, num * prevMin];
    currentMax = Math.max(...candidates);
    currentMin = Math.min(...candidates);

    steps.push({
      array: nums,
      currentIndex: i,
      comparing: [i],
      currentMax,
      currentMin,
      maxProduct,
      candidates,
      description: `At ${num}: max(${num}, ${num}×${prevMax}, ${num}×${prevMin}) = ${currentMax}, min = ${currentMin}`,
      variables: {
        'current': num,
        'previous max': prevMax,
        'previous min': prevMin,
        'candidates': candidates.join(', '),
        'new max': currentMax,
        'new min': currentMin
      },
      operations: { 'iterations': i },
      phase: `Computing (${i+1}/${nums.length})`,
      insight: num < 0 ?
        `Negative number: min can become max!` :
        `Consider: number alone, extend max product, extend min product`
    });

    if (currentMax > maxProduct) {
      maxProduct = currentMax;

      steps.push({
        array: nums,
        currentIndex: i,
        comparing: [i],
        currentMax,
        currentMin,
        maxProduct,
        found: true,
        description: `✓ New max product: ${maxProduct}`,
        variables: { 'max product': maxProduct },
        operations: { 'iterations': i },
        phase: 'New Max',
        insight: `Best subarray product so far: ${maxProduct}`
      });
    }
  }

  steps.push({
    array: nums,
    currentIndex: -1,
    maxProduct,
    found: true,
    description: `✓ Maximum product: ${maxProduct}`,
    variables: { 'max product': maxProduct },
    operations: { 'iterations': nums.length - 1 },
    phase: 'Complete',
    insight: `Maximum subarray product: ${maxProduct}. Time: O(n), Space: O(1)`
  });

  return steps;
};

export const generateMissingNumberSteps = (nums) => {
  const n = nums.length;
  const steps = [{
    array: nums,
    n,
    currentIndex: -1,
    description: `Finding missing number from 0 to ${n}`,
    variables: { 'n': n, 'array length': nums.length },
    operations: { 'operations': 0 },
    phase: 'Initialize',
    insight: 'Expected sum: n×(n+1)/2. Missing = expected - actual.'
  }];

  const expectedSum = (n * (n + 1)) / 2;
  let actualSum = 0;
  let operations = 0;

  steps.push({
    array: nums,
    n,
    expectedSum,
    description: `Expected sum (0 to ${n}): ${n}×${n+1}/2 = ${expectedSum}`,
    variables: { 'expected sum': expectedSum },
    operations: { operations },
    phase: 'Calculate Expected',
    insight: `Sum of 0 to n = n×(n+1)/2`
  });

  for (let i = 0; i < nums.length; i++) {
    actualSum += nums[i];
    operations++;

    steps.push({
      array: nums,
      n,
      currentIndex: i,
      comparing: [i],
      actualSum,
      expectedSum,
      description: `Add ${nums[i]}, actual sum = ${actualSum}`,
      variables: {
        'current': nums[i],
        'actual sum': actualSum,
        'expected sum': expectedSum
      },
      operations: { operations },
      phase: `Summing (${i+1}/${nums.length})`,
      insight: `Running sum of array elements`
    });
  }

  const missing = expectedSum - actualSum;

  steps.push({
    array: nums,
    n,
    currentIndex: -1,
    actualSum,
    expectedSum,
    missing,
    found: true,
    description: `✓ Missing number: ${expectedSum} - ${actualSum} = ${missing}`,
    variables: {
      'expected': expectedSum,
      'actual': actualSum,
      'missing': missing
    },
    operations: { operations },
    phase: 'Complete',
    insight: `Missing number is ${missing}. Time: O(n), Space: O(1)`
  });

  return steps;
};

export const generateTopKFrequentSteps = (nums, k) => {
  const steps = [{
    array: nums,
    frequencyMap: {},
    buckets: [],
    result: [],
    k,
    description: `Finding top ${k} frequent elements in [${nums.join(', ')}]`,
    variables: { 'array length': nums.length, k },
    operations: { 'map operations': 0 },
    phase: 'Initialize',
    insight: 'Use hash map to count frequencies, then bucket sort to find top k elements efficiently.'
  }];

  // Count frequencies
  const frequencyMap = {};
  let mapOps = 0;

  for (let i = 0; i < nums.length; i++) {
    const num = nums[i];
    frequencyMap[num] = (frequencyMap[num] || 0) + 1;
    mapOps++;

    steps.push({
      array: nums,
      frequencyMap: { ...frequencyMap },
      buckets: [],
      result: [],
      currentIndex: i,
      k,
      description: `Count ${num}: frequency = ${frequencyMap[num]}`,
      variables: {
        'current': num,
        'frequency': frequencyMap[num],
        'map size': Object.keys(frequencyMap).length
      },
      operations: { 'map operations': mapOps },
      phase: `Counting (${i + 1}/${nums.length})`,
      insight: `${num} appears ${frequencyMap[num]} time(s) so far`
    });
  }

  steps.push({
    array: nums,
    frequencyMap: { ...frequencyMap },
    buckets: [],
    result: [],
    k,
    description: `Frequency map complete: ${Object.entries(frequencyMap).map(([k, v]) => `${k}:${v}`).join(', ')}`,
    variables: { 'unique elements': Object.keys(frequencyMap).length },
    operations: { 'map operations': mapOps },
    phase: 'Counting Complete',
    insight: 'Now create buckets where bucket[freq] contains all elements with that frequency'
  });

  // Bucket sort: bucket[i] contains elements with frequency i
  const buckets = Array.from({ length: nums.length + 1 }, () => []);

  for (const [num, freq] of Object.entries(frequencyMap)) {
    buckets[freq].push(parseInt(num));
    mapOps++;

    steps.push({
      array: nums,
      frequencyMap: { ...frequencyMap },
      buckets: buckets.map(b => [...b]),
      result: [],
      k,
      description: `Place ${num} in bucket[${freq}]`,
      variables: {
        'number': num,
        'frequency': freq,
        'bucket': buckets[freq].join(',')
      },
      operations: { 'map operations': mapOps },
      phase: 'Building Buckets',
      insight: `Elements with frequency ${freq}: [${buckets[freq].join(', ')}]`
    });
  }

  steps.push({
    array: nums,
    frequencyMap: { ...frequencyMap },
    buckets: buckets.map(b => [...b]),
    result: [],
    k,
    description: `Buckets created. Now collect top ${k} elements from highest frequencies`,
    variables: { k },
    operations: { 'map operations': mapOps },
    phase: 'Buckets Complete',
    insight: 'Traverse buckets from high to low frequency to get most frequent elements'
  });

  // Collect top k elements
  const result = [];

  for (let freq = buckets.length - 1; freq >= 0 && result.length < k; freq--) {
    if (buckets[freq].length > 0) {
      for (const num of buckets[freq]) {
        if (result.length < k) {
          result.push(num);
          mapOps++;

          steps.push({
            array: nums,
            frequencyMap: { ...frequencyMap },
            buckets: buckets.map(b => [...b]),
            result: [...result],
            k,
            currentFreq: freq,
            description: `Add ${num} (frequency ${freq}) to result`,
            variables: {
              'added': num,
              'frequency': freq,
              'result size': result.length,
              'remaining': k - result.length
            },
            operations: { 'map operations': mapOps },
            phase: `Collecting (${result.length}/${k})`,
            insight: `${num} appears ${freq} times. Added to top ${k} list.`
          });
        }
      }
    }
  }

  steps.push({
    array: nums,
    frequencyMap: { ...frequencyMap },
    buckets: buckets.map(b => [...b]),
    result: [...result],
    k,
    found: true,
    description: `✓ Top ${k} frequent: [${result.join(', ')}]`,
    variables: {
      'result': result.join(', '),
      'frequencies': result.map(n => `${n}:${frequencyMap[n]}`).join(', ')
    },
    operations: { 'map operations': mapOps },
    phase: 'Complete',
    insight: `Found top ${k} elements. Time: O(n), Space: O(n) using bucket sort`
  });

  return steps;
};

export const generateBestTimeStockSteps = (prices) => {
  const steps = [{
    array: prices,
    currentIndex: -1,
    minPrice: Infinity,
    maxProfit: 0,
    description: `Finding best time to buy and sell stock`,
    variables: { 'prices': prices.length },
    operations: { 'comparisons': 0 },
    phase: 'Initialize',
    insight: 'Track minimum price seen so far. At each price, calculate profit if sold today.'
  }];

  let minPrice = prices[0];
  let maxProfit = 0;
  let buyDay = 0;
  let sellDay = 0;
  let comparisons = 0;

  steps.push({
    array: prices,
    currentIndex: 0,
    comparing: [0],
    minPrice,
    maxProfit,
    buyDay,
    sellDay,
    description: `Initialize: minPrice = ${minPrice}, maxProfit = ${maxProfit}`,
    variables: { minPrice, maxProfit },
    operations: { comparisons },
    phase: 'Initialize',
    insight: `Start with day 0 as potential buy day`
  });

  for (let i = 1; i < prices.length; i++) {
    const price = prices[i];
    const profit = price - minPrice;
    comparisons++;

    steps.push({
      array: prices,
      currentIndex: i,
      comparing: [i, buyDay],
      minPrice,
      maxProfit,
      buyDay,
      sellDay,
      currentProfit: profit,
      description: `Day ${i}: Price = ${price}, Profit if sold = ${profit}`,
      variables: {
        'current price': price,
        'min price': minPrice,
        'profit if sold': profit,
        'max profit': maxProfit
      },
      operations: { comparisons },
      phase: `Day ${i + 1}/${prices.length}`,
      insight: `If bought at ${minPrice} (day ${buyDay}) and sold at ${price} (day ${i}), profit = ${profit}`
    });

    if (profit > maxProfit) {
      maxProfit = profit;
      sellDay = i;

      steps.push({
        array: prices,
        currentIndex: i,
        comparing: [buyDay, i],
        minPrice,
        maxProfit,
        buyDay,
        sellDay,
        found: true,
        description: `✓ New max profit: ${maxProfit}`,
        variables: {
          'max profit': maxProfit,
          'buy day': buyDay,
          'sell day': sellDay
        },
        operations: { comparisons },
        phase: 'New Max',
        insight: `Buy on day ${buyDay} at $${minPrice}, sell on day ${sellDay} at $${price}`
      });
    }

    if (price < minPrice) {
      minPrice = price;
      buyDay = i;

      steps.push({
        array: prices,
        currentIndex: i,
        comparing: [i],
        minPrice,
        maxProfit,
        buyDay,
        sellDay,
        description: `New minimum price: ${minPrice}`,
        variables: { 'min price': minPrice, 'buy day': buyDay },
        operations: { comparisons },
        phase: 'New Min',
        insight: `Day ${i} has lower price. Update potential buy day.`
      });
    }
  }

  steps.push({
    array: prices,
    currentIndex: -1,
    comparing: buyDay !== sellDay ? [buyDay, sellDay] : [],
    minPrice,
    maxProfit,
    buyDay,
    sellDay,
    found: true,
    description: `✓ Max profit: $${maxProfit}`,
    variables: {
      'max profit': maxProfit,
      'buy day': buyDay,
      'sell day': sellDay
    },
    operations: { comparisons },
    phase: 'Complete',
    insight: maxProfit > 0 ?
      `Buy on day ${buyDay} at $${prices[buyDay]}, sell on day ${sellDay} at $${prices[sellDay]}` :
      `No profitable transaction possible. Time: O(n), Space: O(1)`
  });

  return steps;
};

export const generateLongestConsecutiveSteps = (nums) => {
  const steps = [];
  const hashSet = new Set(nums);
  steps.push({
    array: nums, hashSet: [...hashSet], currentNum: null, streak: 0, best: 0,
    description: `Find longest consecutive sequence in [${nums.join(', ')}].`,
    variables: { 'nums count': nums.length, 'set size': hashSet.size },
    operations: { comparisons: 0 },
    phase: 'Build Set',
    insight: 'Build a hash set. For each num, only start counting if num-1 is NOT in set (start of sequence).'
  });
  let best = 0;
  for (const num of nums) {
    if (!hashSet.has(num - 1)) {
      let cur = num, streak = 0;
      steps.push({
        array: nums, hashSet: [...hashSet], currentNum: num, streak: 0, best,
        description: `${num}-1=${num-1} not in set → START sequence from ${num}.`,
        variables: { 'start': num, best },
        operations: { comparisons: 1 },
        phase: 'New Sequence',
        insight: `${num} is the beginning of a consecutive sequence.`
      });
      while (hashSet.has(cur)) {
        streak++;
        steps.push({
          array: nums, hashSet: [...hashSet], currentNum: cur, streak, best,
          description: `${cur} in set → streak = ${streak}. Check ${cur+1}...`,
          variables: { current: cur, streak, best },
          operations: { comparisons: streak + 1 },
          phase: 'Count',
          insight: `Found ${cur} in set. Streak grows to ${streak}.`
        });
        cur++;
      }
      best = Math.max(best, streak);
      steps.push({
        array: nums, hashSet: [...hashSet], currentNum: cur - 1, streak, best,
        description: `${cur} not in set → sequence ends. Best = max(${best}, ${streak}) = ${best}.`,
        variables: { streak, best },
        operations: { comparisons: streak + 2 },
        phase: 'Update Best',
        insight: `Sequence [${num}..${cur-1}] has length ${streak}. Update best.`
      });
    } else {
      steps.push({
        array: nums, hashSet: [...hashSet], currentNum: num, streak: 0, best,
        description: `${num}-1=${num-1} IS in set → skip (not a sequence start).`,
        variables: { num, 'num-1': num - 1, best },
        operations: { comparisons: 1 },
        phase: 'Skip',
        insight: `${num} is in the middle of a sequence — don't count from here.`
      });
    }
  }
  steps.push({
    array: nums, hashSet: [...hashSet], currentNum: null, streak: 0, best, found: true,
    description: `✓ Longest consecutive sequence: ${best}`,
    variables: { answer: best },
    operations: { comparisons: nums.length },
    phase: 'Complete',
    insight: `Time: O(n). Each number is only visited once per sequence.`
  });
  return steps;
};
