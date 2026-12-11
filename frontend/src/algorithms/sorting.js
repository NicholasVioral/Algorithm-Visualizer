// Step generators: Sorting.
// Each takes the parsed input and returns the list of steps the player shows.

export const generateBubbleSortSteps = (arr) => {
  const steps = [{
    array: [...arr],
    comparing: [],
    swapped: false,
    description: 'Initial array - Starting bubble sort',
    variables: {},
    operations: { comparisons: 0, swaps: 0 },
    phase: 'Starting',
    insight: 'Bubble sort repeatedly compares adjacent elements and swaps them if they are in the wrong order.'
  }];
  const n = arr.length;
  let totalComparisons = 0;
  let totalSwaps = 0;

  for (let i = 0; i < n - 1; i++) {
    for (let j = 0; j < n - i - 1; j++) {
      totalComparisons++;
      steps.push({
        array: [...arr],
        comparing: [j, j + 1],
        swapped: false,
        description: `Comparing ${arr[j]} and ${arr[j + 1]} (Pass ${i + 1})`,
        variables: { i, j, 'n-i-1': n - i - 1 },
        operations: { comparisons: totalComparisons, swaps: totalSwaps },
        phase: `Pass ${i + 1} of ${n - 1}`,
        insight: j === n - i - 2 ? `Largest element in unsorted portion will "bubble" to position ${n - i - 1}` : 'Comparing adjacent elements'
      });

      if (arr[j] > arr[j + 1]) {
        [arr[j], arr[j + 1]] = [arr[j + 1], arr[j]];
        totalSwaps++;
        steps.push({
          array: [...arr],
          comparing: [j, j + 1],
          swapped: true,
          description: `Swapped ${arr[j + 1]} and ${arr[j]} because ${arr[j + 1]} > ${arr[j]}`,
          variables: { i, j, 'n-i-1': n - i - 1 },
          operations: { comparisons: totalComparisons, swaps: totalSwaps },
          phase: `Pass ${i + 1} of ${n - 1}`,
          insight: 'Larger element moves right (towards the end)'
        });
      }
    }
  }

  steps.push({
    array: [...arr],
    comparing: [],
    swapped: false,
    description: `Sorted! Completed in ${totalComparisons} comparisons and ${totalSwaps} swaps`,
    variables: {},
    operations: { comparisons: totalComparisons, swaps: totalSwaps },
    phase: 'Complete',
    insight: `Bubble sort made ${n - 1} passes through the array. Time complexity: O(n²)`
  });
  return steps;
};

export const generateMergeSortSteps = (arr) => {
  let totalComparisons = 0;
  let totalMerges = 0;
  let divideCount = 0;

  const steps = [{
    array: [...arr],
    comparing: [],
    description: 'Starting Merge Sort',
    variables: { 'array length': arr.length },
    operations: { comparisons: 0, merges: 0, divides: 0 },
    phase: 'Initialize',
    insight: 'Merge sort uses divide-and-conquer: recursively divide array in half, sort each half, then merge them back together.'
  }];

  const merge = (left, right, start) => {
    totalMerges++;
    const result = [];
    let i = 0, j = 0;

    steps.push({
      array: [...arr],
      comparing: [],
      description: `Merging two sorted subarrays of size ${left.length} and ${right.length}`,
      variables: { 'left size': left.length, 'right size': right.length },
      operations: { comparisons: totalComparisons, merges: totalMerges, divides: divideCount },
      phase: `Merging ${totalMerges}`,
      insight: `Merging combines two sorted arrays into one. We compare elements and take the smaller one each time.`
    });

    while (i < left.length && j < right.length) {
      totalComparisons++;

      if (left[i] <= right[j]) {
        result.push(left[i]);
        steps.push({
          array: [...arr],
          comparing: [],
          description: `Take ${left[i]} from left subarray (${left[i]} ≤ ${right[j]})`,
          variables: { 'comparing': `${left[i]} vs ${right[j]}`, 'chose': left[i] },
          operations: { comparisons: totalComparisons, merges: totalMerges, divides: divideCount },
          phase: `Merging ${totalMerges}`,
          insight: `${left[i]} ≤ ${right[j]}, so take from left. This maintains sorted order.`
        });
        i++;
      } else {
        result.push(right[j]);
        steps.push({
          array: [...arr],
          comparing: [],
          description: `Take ${right[j]} from right subarray (${right[j]} < ${left[i]})`,
          variables: { 'comparing': `${left[i]} vs ${right[j]}`, 'chose': right[j] },
          operations: { comparisons: totalComparisons, merges: totalMerges, divides: divideCount },
          phase: `Merging ${totalMerges}`,
          insight: `${right[j]} < ${left[i]}, so take from right. This maintains sorted order.`
        });
        j++;
      }
    }

    const finalResult = result.concat(left.slice(i)).concat(right.slice(j));

    for (let k = 0; k < finalResult.length; k++) {
      arr[start + k] = finalResult[k];
    }

    steps.push({
      array: [...arr],
      comparing: Array.from({ length: finalResult.length }, (_, idx) => start + idx),
      description: `Merged into sorted subarray: [${finalResult.join(', ')}]`,
      variables: { 'merged size': finalResult.length },
      operations: { comparisons: totalComparisons, merges: totalMerges, divides: divideCount },
      phase: `Merge ${totalMerges} Complete`,
      insight: `Subarray is now sorted and merged back into the main array.`
    });

    return finalResult;
  };

  const mergeSortHelper = (array, start = 0) => {
    if (array.length <= 1) return array;

    divideCount++;
    const mid = Math.floor(array.length / 2);
    const left = array.slice(0, mid);
    const right = array.slice(mid);

    steps.push({
      array: [...arr],
      comparing: Array.from({ length: array.length }, (_, i) => start + i),
      description: `Divide array at position ${start + mid} into [${left.join(', ')}] and [${right.join(', ')}]`,
      variables: { 'divide #': divideCount, 'left size': left.length, 'right size': right.length },
      operations: { comparisons: totalComparisons, merges: totalMerges, divides: divideCount },
      phase: `Dividing ${divideCount}`,
      insight: `Split array in half. Each half will be sorted independently, then merged.`
    });

    const sortedLeft = mergeSortHelper(left, start);
    const sortedRight = mergeSortHelper(right, start + mid);
    return merge(sortedLeft, sortedRight, start);
  };

  mergeSortHelper([...arr]);

  steps.push({
    array: [...arr],
    comparing: [],
    description: `Merge Sort complete!`,
    variables: { 'total elements': arr.length },
    operations: { comparisons: totalComparisons, merges: totalMerges, divides: divideCount },
    phase: 'Complete',
    insight: `Sorted ${arr.length} elements with ${totalComparisons} comparisons and ${totalMerges} merges. Time complexity: O(n log n) always, Space: O(n).`
  });

  return steps;
};

export const generateQuickSortSteps = (arr) => {
  let totalComparisons = 0;
  let totalSwaps = 0;
  let partitionCount = 0;

  const steps = [{
    array: [...arr],
    comparing: [],
    pivot: -1,
    description: 'Starting Quick Sort',
    variables: { 'array length': arr.length },
    operations: { comparisons: 0, swaps: 0, partitions: 0 },
    phase: 'Initialize',
    insight: 'Quick sort uses divide-and-conquer: pick a pivot, partition around it, then recursively sort both sides.'
  }];

  const partition = (low, high) => {
    partitionCount++;
    const pivot = arr[high];
    const pivotValue = pivot;

    steps.push({
      array: [...arr],
      comparing: [high],
      pivot: high,
      description: `Select pivot: ${pivot} at index ${high}`,
      variables: { pivot: pivotValue, low, high, 'partition #': partitionCount },
      operations: { comparisons: totalComparisons, swaps: totalSwaps, partitions: partitionCount },
      phase: `Partitioning ${partitionCount}`,
      insight: `Pivot ${pivot} will be placed in its final sorted position. All elements < ${pivot} go left, all ≥ ${pivot} go right.`
    });

    let i = low - 1;

    for (let j = low; j < high; j++) {
      totalComparisons++;

      steps.push({
        array: [...arr],
        comparing: [j, high],
        pivot: high,
        description: `Compare ${arr[j]} with pivot ${pivot}`,
        variables: { pivot: pivotValue, i, j, 'arr[j]': arr[j] },
        operations: { comparisons: totalComparisons, swaps: totalSwaps, partitions: partitionCount },
        phase: `Partitioning ${partitionCount}`,
        insight: arr[j] < pivot ?
          `${arr[j]} < ${pivot}, so swap it to the left side` :
          `${arr[j]} ≥ ${pivot}, keep it on the right side`
      });

      if (arr[j] < pivot) {
        i++;
        totalSwaps++;
        const temp1 = arr[i];
        const temp2 = arr[j];
        [arr[i], arr[j]] = [arr[j], arr[i]];

        steps.push({
          array: [...arr],
          comparing: [i, j],
          swapped: true,
          pivot: high,
          description: `Swapped ${temp2} with ${temp1}`,
          variables: { pivot: pivotValue, i, j },
          operations: { comparisons: totalComparisons, swaps: totalSwaps, partitions: partitionCount },
          phase: `Partitioning ${partitionCount}`,
          insight: `Moved ${temp2} to left partition (elements < pivot).`
        });
      }
    }

    totalSwaps++;
    [arr[i + 1], arr[high]] = [arr[high], arr[i + 1]];

    steps.push({
      array: [...arr],
      comparing: [i + 1],
      swapped: true,
      pivot: i + 1,
      description: `Placed pivot ${pivotValue} in correct position at index ${i + 1}`,
      variables: { 'pivot position': i + 1, pivot: pivotValue },
      operations: { comparisons: totalComparisons, swaps: totalSwaps, partitions: partitionCount },
      phase: `Partition ${partitionCount} Complete`,
      insight: `Pivot ${pivotValue} is now in its final sorted position. Left side has elements < ${pivotValue}, right side has elements ≥ ${pivotValue}.`
    });

    return i + 1;
  };

  const quickSortHelper = (low, high) => {
    if (low < high) {
      const pi = partition(low, high);
      quickSortHelper(low, pi - 1);
      quickSortHelper(pi + 1, high);
    }
  };

  quickSortHelper(0, arr.length - 1);

  steps.push({
    array: [...arr],
    comparing: [],
    pivot: -1,
    description: `Quick Sort complete!`,
    variables: { 'total elements': arr.length },
    operations: { comparisons: totalComparisons, swaps: totalSwaps, partitions: partitionCount },
    phase: 'Complete',
    insight: `Sorted ${arr.length} elements with ${totalComparisons} comparisons and ${totalSwaps} swaps. Average time: O(n log n), Worst case: O(n²).`
  });

  return steps;
};

export const generateInsertionSortSteps = (arr) => {
  const steps = [{
    array: [...arr],
    sorted: [],
    current: -1,
    description: 'Starting Insertion Sort - Building sorted array one element at a time',
    variables: {},
    operations: { comparisons: 0, shifts: 0 },
    phase: 'Starting',
    insight: 'Insertion sort builds a sorted array by inserting each element into its correct position in the sorted portion'
  }];
  let totalComparisons = 0;
  let totalShifts = 0;

  for (let i = 1; i < arr.length; i++) {
    const key = arr[i];
    let j = i - 1;

    steps.push({
      array: [...arr],
      sorted: Array.from({ length: i }, (_, idx) => idx),
      current: i,
      description: `Pick element ${key} at index ${i} to insert into sorted portion`,
      variables: { i, 'key': key, j, 'sorted size': i },
      operations: { comparisons: totalComparisons, shifts: totalShifts },
      phase: `Inserting element ${i} of ${arr.length}`,
      insight: `First ${i} elements are sorted. Now inserting ${key} into its correct position by shifting larger elements.`
    });

    let shifted = false;
    while (j >= 0 && arr[j] > key) {
      totalComparisons++;
      steps.push({
        array: [...arr],
        sorted: Array.from({ length: i }, (_, idx) => idx),
        current: i,
        comparing: [j, j + 1],
        description: `${arr[j]} > ${key}, shift ${arr[j]} right`,
        variables: { i, 'key': key, j, 'comparing': arr[j] },
        operations: { comparisons: totalComparisons, shifts: totalShifts },
        phase: `Inserting element ${i} of ${arr.length}`,
        insight: `Element ${arr[j]} is larger than ${key}, so shift it right to make space`
      });

      arr[j + 1] = arr[j];
      totalShifts++;
      j--;
      shifted = true;
    }

    if (j >= 0) totalComparisons++; // Final comparison that broke the loop

    arr[j + 1] = key;
    steps.push({
      array: [...arr],
      sorted: Array.from({ length: i + 1 }, (_, idx) => idx),
      current: j + 1,
      description: `Inserted ${key} at index ${j + 1}${shifted ? ' after shifting' : ''}`,
      variables: { i, 'key': key, 'final position': j + 1 },
      operations: { comparisons: totalComparisons, shifts: totalShifts },
      phase: `Inserting element ${i} of ${arr.length}`,
      insight: shifted
        ? `${key} inserted at position ${j + 1}. Elements shifted right to make room. Sorted portion grows!`
        : `${key} was already in correct position! No shifting needed.`
    });
  }

  steps.push({
    array: [...arr],
    sorted: Array.from({ length: arr.length }, (_, idx) => idx),
    current: -1,
    description: `Sorted! Total: ${totalComparisons} comparisons, ${totalShifts} shifts`,
    variables: { 'total elements': arr.length },
    operations: { comparisons: totalComparisons, shifts: totalShifts },
    phase: 'Complete',
    insight: `Insertion sort efficient for small or nearly-sorted arrays! Time: O(n²) worst case, O(n) best case (already sorted)`
  });
  return steps;
};

export const generateSelectionSortSteps = (arr) => {
  const steps = [{
    array: [...arr],
    sorted: [],
    current: -1,
    minIdx: -1,
    description: 'Starting Selection Sort - Finding minimum elements',
    variables: {},
    operations: { comparisons: 0, swaps: 0 },
    phase: 'Starting',
    insight: 'Selection sort divides the array into sorted and unsorted regions, repeatedly finding the minimum from unsorted portion'
  }];
  const n = arr.length;
  let totalComparisons = 0;
  let totalSwaps = 0;

  for (let i = 0; i < n - 1; i++) {
    let minIdx = i;

    steps.push({
      array: [...arr],
      sorted: Array.from({ length: i }, (_, idx) => idx),
      current: i,
      minIdx: i,
      description: `Position ${i}: Search for minimum in unsorted portion`,
      variables: { i, minIdx, 'sorted count': i, 'remaining': n - i },
      operations: { comparisons: totalComparisons, swaps: totalSwaps },
      phase: `Round ${i + 1} of ${n - 1}`,
      insight: `First ${i} elements are sorted. Finding minimum from remaining ${n - i} elements.`
    });

    for (let j = i + 1; j < n; j++) {
      totalComparisons++;
      steps.push({
        array: [...arr],
        sorted: Array.from({ length: i }, (_, idx) => idx),
        current: i,
        comparing: [minIdx, j],
        minIdx,
        description: `Comparing: ${arr[minIdx]} vs ${arr[j]}`,
        variables: { i, j, minIdx, 'min value': arr[minIdx] },
        operations: { comparisons: totalComparisons, swaps: totalSwaps },
        phase: `Round ${i + 1} of ${n - 1}`,
        insight: `Searching for minimum. Current minimum is ${arr[minIdx]} at index ${minIdx}`
      });

      if (arr[j] < arr[minIdx]) {
        minIdx = j;
        steps.push({
          array: [...arr],
          sorted: Array.from({ length: i }, (_, idx) => idx),
          current: i,
          minIdx,
          description: `Found new minimum: ${arr[minIdx]} at index ${minIdx}`,
          variables: { i, j, minIdx, 'min value': arr[minIdx] },
          operations: { comparisons: totalComparisons, swaps: totalSwaps },
          phase: `Round ${i + 1} of ${n - 1}`,
          insight: `Updated minimum! ${arr[minIdx]} is smaller than previous minimum`
        });
      }
    }

    if (minIdx !== i) {
      const temp1 = arr[i];
      const temp2 = arr[minIdx];
      [arr[i], arr[minIdx]] = [arr[minIdx], arr[i]];
      totalSwaps++;
      steps.push({
        array: [...arr],
        sorted: Array.from({ length: i + 1 }, (_, idx) => idx),
        current: i,
        minIdx: -1,
        description: `Swapped ${temp2} (from index ${minIdx}) with ${temp1} (from index ${i})`,
        variables: { i, minIdx, 'swapped': temp2 },
        operations: { comparisons: totalComparisons, swaps: totalSwaps },
        phase: `Round ${i + 1} of ${n - 1}`,
        insight: `Minimum element ${temp2} moved to sorted position ${i}. Sorted region grows!`
      });
    } else {
      steps.push({
        array: [...arr],
        sorted: Array.from({ length: i + 1 }, (_, idx) => idx),
        current: i,
        minIdx: -1,
        description: `Element ${arr[i]} already in correct position`,
        variables: { i, 'sorted count': i + 1 },
        operations: { comparisons: totalComparisons, swaps: totalSwaps },
        phase: `Round ${i + 1} of ${n - 1}`,
        insight: `No swap needed! Element was already the minimum.`
      });
    }
  }

  steps.push({
    array: [...arr],
    sorted: Array.from({ length: arr.length }, (_, idx) => idx),
    current: -1,
    minIdx: -1,
    description: `Sorted! Completed with ${totalComparisons} comparisons and ${totalSwaps} swaps`,
    variables: { 'total elements': n },
    operations: { comparisons: totalComparisons, swaps: totalSwaps },
    phase: 'Complete',
    insight: `Selection sort always performs n(n-1)/2 comparisons but minimizes swaps. Time: O(n²), Swaps: O(n)`
  });
  return steps;
};

export const generateHeapSortSteps = (arr) => {
  let totalSwaps = 0;
  let totalHeapifies = 0;
  const n = arr.length;

  const steps = [{
    array: [...arr],
    comparing: [],
    heapSize: n,
    description: 'Starting Heap Sort',
    variables: { 'array length': n, 'heap size': n },
    operations: { swaps: 0, heapifies: 0 },
    phase: 'Initialize',
    insight: 'Heap sort first builds a max heap where parent nodes are larger than children, then repeatedly extracts the maximum element.'
  }];

  const heapify = (heapSize, i) => {
    totalHeapifies++;
    let largest = i;
    const left = 2 * i + 1;
    const right = 2 * i + 2;

    if (left < heapSize && arr[left] > arr[largest]) largest = left;
    if (right < heapSize && arr[right] > arr[largest]) largest = right;

    if (largest !== i) {
      totalSwaps++;
      const temp1 = arr[i];
      const temp2 = arr[largest];

      steps.push({
        array: [...arr],
        comparing: [i, largest],
        swapped: true,
        heapSize,
        description: `Swap ${temp1} with ${temp2} to maintain max heap property`,
        variables: { parent: i, child: largest, 'parent value': temp1, 'child value': temp2, 'heap size': heapSize },
        operations: { swaps: totalSwaps, heapifies: totalHeapifies },
        phase: 'Building Heap',
        insight: `Child ${temp2} is larger than parent ${temp1}, so swap them to maintain max heap property (parent ≥ children).`
      });

      [arr[i], arr[largest]] = [arr[largest], arr[i]];
      heapify(heapSize, largest);
    }
  };

  // Build max heap
  steps.push({
    array: [...arr],
    comparing: [],
    heapSize: n,
    description: 'Building max heap from bottom up',
    variables: { 'heap size': n, 'starting from': Math.floor(n / 2) - 1 },
    operations: { swaps: totalSwaps, heapifies: totalHeapifies },
    phase: 'Build Heap Phase',
    insight: 'Start from last non-leaf node and heapify each subtree. This ensures max heap property throughout the tree.'
  });

  for (let i = Math.floor(n / 2) - 1; i >= 0; i--) {
    steps.push({
      array: [...arr],
      comparing: [i],
      heapSize: n,
      description: `Heapify subtree rooted at index ${i} (value: ${arr[i]})`,
      variables: { 'heapifying': i, value: arr[i], 'heap size': n },
      operations: { swaps: totalSwaps, heapifies: totalHeapifies },
      phase: 'Build Heap Phase',
      insight: `Check if node ${arr[i]} at index ${i} is larger than its children. If not, swap with largest child.`
    });
    heapify(n, i);
  }

  steps.push({
    array: [...arr],
    comparing: [],
    heapSize: n,
    description: 'Max heap built! Root has largest element',
    variables: { 'max element': arr[0], 'heap size': n },
    operations: { swaps: totalSwaps, heapifies: totalHeapifies },
    phase: 'Heap Built',
    insight: `Heap is complete! The root (${arr[0]}) is the maximum element. Now extract it repeatedly to sort.`
  });

  // Extract elements from heap
  for (let i = n - 1; i > 0; i--) {
    totalSwaps++;
    const maxElement = arr[0];

    steps.push({
      array: [...arr],
      comparing: [0, i],
      swapped: true,
      heapSize: i + 1,
      description: `Extract max ${maxElement}, swap with last element ${arr[i]}`,
      variables: { max: maxElement, 'last element': arr[i], 'heap size': i + 1, 'sorted count': n - i },
      operations: { swaps: totalSwaps, heapifies: totalHeapifies },
      phase: `Extracting (${n - i}/${n})`,
      insight: `Root ${maxElement} is the maximum. Swap it to end of array (sorted position), then restore heap property.`
    });

    [arr[0], arr[i]] = [arr[i], arr[0]];

    steps.push({
      array: [...arr],
      comparing: [0],
      heapSize: i,
      description: `Restore heap property with reduced heap size ${i}`,
      variables: { 'heap size': i, 'sorted elements': n - i },
      operations: { swaps: totalSwaps, heapifies: totalHeapifies },
      phase: `Extracting (${n - i}/${n})`,
      insight: `New root might violate heap property. Heapify to restore it, then repeat extraction.`
    });

    heapify(i, 0);
  }

  steps.push({
    array: [...arr],
    comparing: [],
    heapSize: 0,
    description: 'Heap Sort complete!',
    variables: { 'total elements': n },
    operations: { swaps: totalSwaps, heapifies: totalHeapifies },
    phase: 'Complete',
    insight: `Sorted ${n} elements with ${totalSwaps} swaps. Time: O(n log n) always, Space: O(1). Great for consistent performance!`
  });

  return steps;
};
