// Step generators: Linked List.
// Each takes the parsed input and returns the list of steps the player shows.

export const generateReverseListSteps = (arr) => {
  const steps = [{
    list: [...arr],
    prev: null,
    current: 0,
    next: null,
    description: `Reversing linked list [${arr.join(' → ')}]`,
    variables: { 'list length': arr.length },
    operations: { 'pointer updates': 0 },
    phase: 'Initialize',
    insight: 'Use three pointers: prev (null), current (head), and next. Reverse each pointer one by one.'
  }];

  if (arr.length === 0) {
    steps.push({
      list: [],
      prev: null,
      current: null,
      next: null,
      description: 'Empty list - nothing to reverse',
      variables: {},
      operations: { 'pointer updates': 0 },
      phase: 'Complete',
      insight: 'Empty list is already reversed!'
    });
    return steps;
  }

  let prev = null;
  let current = 0;
  let pointerUpdates = 0;

  steps.push({
    list: [...arr],
    prev,
    current,
    next: current < arr.length - 1 ? current + 1 : null,
    description: `Start with prev=null, current=node 0 (${arr[0]})`,
    variables: { prev: 'null', current: 0, 'value': arr[0] },
    operations: { 'pointer updates': 0 },
    phase: 'Setup',
    insight: 'Initialize three pointers to iterate through the list'
  });

  while (current < arr.length) {
    const next = current < arr.length - 1 ? current + 1 : null;

    steps.push({
      list: [...arr],
      prev,
      current,
      next,
      description: `Save next pointer: ${next !== null ? `node ${next}` : 'null'}`,
      variables: {
        prev: prev !== null ? prev : 'null',
        current,
        next: next !== null ? next : 'null'
      },
      operations: { 'pointer updates': pointerUpdates },
      phase: `Reversing (${current + 1}/${arr.length})`,
      insight: 'Save reference to next node before we change the current node\'s pointer'
    });

    // Reverse the pointer
    pointerUpdates++;

    steps.push({
      list: [...arr],
      prev,
      current,
      next,
      reversing: true,
      description: `Reverse pointer: node ${current} now points to ${prev !== null ? `node ${prev}` : 'null'}`,
      variables: {
        'reversing': `${current} → ${prev !== null ? prev : 'null'}`,
        'old direction': `${current} → ${next !== null ? next : 'null'}`
      },
      operations: { 'pointer updates': pointerUpdates },
      phase: `Reversing (${current + 1}/${arr.length})`,
      insight: `Changed node ${current}'s next pointer from ${next !== null ? next : 'null'} to ${prev !== null ? prev : 'null'}`
    });

    // Move pointers forward
    prev = current;
    current = next !== null ? next : arr.length; // Move past end to exit loop

    if (current < arr.length) {
      steps.push({
        list: [...arr],
        prev,
        current,
        next: current < arr.length - 1 ? current + 1 : null,
        description: `Advance pointers: prev=${prev}, current=${current}`,
        variables: {
          'new prev': prev,
          'new current': current,
          'value': arr[current]
        },
        operations: { 'pointer updates': pointerUpdates },
        phase: `Advancing (${current + 1}/${arr.length})`,
        insight: 'Move all pointers one step forward to process next node'
      });
    }
  }

  steps.push({
    list: [...arr].reverse(),
    prev,
    current: null,
    next: null,
    found: true,
    description: `✓ Reversed! New head is node ${prev} (${arr[prev]})`,
    variables: {
      'new head': prev,
      'reversed list': arr.map((_, i) => arr[arr.length - 1 - i]).join(' → ')
    },
    operations: { 'pointer updates': pointerUpdates },
    phase: 'Complete',
    insight: `List reversed with ${pointerUpdates} pointer updates. Time: O(n), Space: O(1)`
  });

  return steps;
};

// ─── Detect Cycle (Floyd's) ───────────────────────────────────────────────
export const generateDetectCycleSteps = (arr, cycleAt) => {
  const steps = [];
  const hasCycle = cycleAt >= 0 && cycleAt < arr.length;
  steps.push({
    list: [...arr],
    slow: 0, fast: 0, cycleAt: hasCycle ? cycleAt : null,
    description: `Linked list: [${arr.join(' → ')}]${hasCycle ? ` with cycle back to index ${cycleAt}` : ' (no cycle)'}`,
    variables: { slow: 0, fast: 0 },
    operations: { steps: 0 },
    phase: 'Initialize',
    insight: 'Floyd\'s algorithm: slow moves 1 step, fast moves 2. If they meet → cycle exists.'
  });
  let slow = 0, fast = 0, stepCount = 0;
  const maxSteps = arr.length * 3 + 5;
  while (stepCount < maxSteps) {
    // advance slow 1 step
    const nextSlow = slow + 1;
    if (!hasCycle && nextSlow >= arr.length) break;
    const slowNext = hasCycle && nextSlow >= arr.length ? cycleAt : nextSlow;
    // advance fast 2 steps
    const f1 = fast + 1;
    const fast1 = hasCycle && f1 >= arr.length ? cycleAt : f1;
    const f2 = fast1 + 1;
    const fastNext = hasCycle && f2 >= arr.length ? cycleAt : f2;
    if (!hasCycle && (f1 >= arr.length || f2 >= arr.length)) break;
    slow = slowNext; fast = fastNext; stepCount++;
    const meeting = slow === fast;
    steps.push({
      list: [...arr], slow, fast, cycleAt: hasCycle ? cycleAt : null,
      description: meeting ? `✓ Slow and fast both at index ${slow} — cycle detected!` : `Slow at ${slow} (${arr[slow]}), fast at ${fast} (${arr[fast]})`,
      variables: { slow, fast, 'slow value': arr[slow], 'fast value': arr[fast] },
      operations: { steps: stepCount },
      phase: meeting ? 'Cycle Found!' : `Step ${stepCount}`,
      insight: meeting ? `Pointers met at index ${slow} — this confirms a cycle.` : `Fast gains on slow. If there's a cycle, they must eventually meet.`,
      found: meeting
    });
    if (meeting) return steps;
  }
  steps.push({
    list: [...arr], slow: null, fast: null, cycleAt: null,
    description: '✓ Fast pointer reached end — no cycle detected.',
    variables: {}, operations: { steps: stepCount },
    phase: 'No Cycle', found: true,
    insight: 'Fast pointer reached null. No cycle exists in this linked list.'
  });
  return steps;
};

// ─── Merge Two Sorted Lists ───────────────────────────────────────────────
export const generateMergeTwoListsSteps = (arr1, arr2) => {
  const steps = [];
  steps.push({
    list1: [...arr1], list2: [...arr2], merged: [],
    p1: 0, p2: 0,
    description: `Merge list1 [${arr1.join(' → ')}] and list2 [${arr2.join(' → ')}]`,
    variables: { p1: 0, p2: 0 },
    operations: { comparisons: 0 },
    phase: 'Initialize',
    insight: 'Two pointers, one per list. Always pick the smaller head value.'
  });
  const merged = [];
  let p1 = 0, p2 = 0, comps = 0;
  while (p1 < arr1.length && p2 < arr2.length) {
    comps++;
    const pick1 = arr1[p1] <= arr2[p2];
    steps.push({
      list1: [...arr1], list2: [...arr2], merged: [...merged],
      p1, p2, comparing1: pick1 ? p1 : null, comparing2: pick1 ? null : p2,
      description: `Compare ${arr1[p1]} vs ${arr2[p2]} → pick ${pick1 ? arr1[p1] : arr2[p2]} from list${pick1 ? '1' : '2'}`,
      variables: { 'list1[p1]': arr1[p1], 'list2[p2]': arr2[p2] },
      operations: { comparisons: comps },
      phase: 'Comparing',
      insight: `${pick1 ? arr1[p1] : arr2[p2]} is smaller — append to merged list.`
    });
    if (pick1) { merged.push(arr1[p1]); p1++; }
    else { merged.push(arr2[p2]); p2++; }
    steps.push({
      list1: [...arr1], list2: [...arr2], merged: [...merged],
      p1, p2,
      description: `Added to merged. Merged so far: [${merged.join(' → ')}]`,
      variables: { merged: merged.join(' → '), p1, p2 },
      operations: { comparisons: comps },
      phase: 'Appended',
      insight: `Merged list grows. Advance the pointer of the list we took from.`
    });
  }
  while (p1 < arr1.length) { merged.push(arr1[p1]); p1++; }
  while (p2 < arr2.length) { merged.push(arr2[p2]); p2++; }
  steps.push({
    list1: [...arr1], list2: [...arr2], merged: [...merged],
    p1: arr1.length, p2: arr2.length, found: true,
    description: `✓ Merged: [${merged.join(' → ')}]`,
    variables: { result: merged.join(' → ') },
    operations: { comparisons: comps },
    phase: 'Complete',
    insight: `One list exhausted — append remaining nodes from the other list. Done in O(m+n).`
  });
  return steps;
};

export const generateMergeKListsSteps = (listArrays) => {
  const steps = [];
  // Flatten to sorted pairs for visualization
  const lists = listArrays.map((arr, i) => ({ arr: [...arr], ptr: 0, id: i }));
  const merged = [];
  steps.push({
    lists: lists.map(l => ({ ...l })), merged: [], currentStep: 'init',
    description: `Merge ${lists.length} sorted lists using min-heap approach.`,
    variables: { 'list count': lists.length, 'total nodes': lists.reduce((s, l) => s + l.arr.length, 0) },
    operations: { comparisons: 0 },
    phase: 'Start',
    insight: 'Maintain a min-heap of list heads. Repeatedly extract minimum, add to result, push next node of that list.'
  });
  let comps = 0;
  // Simulate: always pick minimum from current heads
  while (true) {
    const active = lists.filter(l => l.ptr < l.arr.length);
    if (active.length === 0) break;
    // Find min
    let minVal = Infinity, minList = null;
    for (const l of active) {
      comps++;
      if (l.arr[l.ptr] < minVal) {
        minVal = l.arr[l.ptr];
        minList = l;
      }
    }
    steps.push({
      lists: lists.map(l => ({ ...l })), merged: [...merged], currentStep: `pick-${minVal}`,
      description: `Heads: [${active.map(l => l.arr[l.ptr]).join(', ')}]. Min = ${minVal} from list ${minList.id}.`,
      variables: { 'min value': minVal, 'from list': minList.id, 'merged so far': merged.join(', ') },
      operations: { comparisons: comps },
      phase: 'Pick Min',
      insight: `Extract ${minVal} from list ${minList.id} into merged result.`
    });
    merged.push(minVal);
    minList.ptr++;
    steps.push({
      lists: lists.map(l => ({ ...l })), merged: [...merged], currentStep: `add-${minVal}`,
      description: `Added ${minVal} to merged. Advance pointer in list ${minList.id}.`,
      variables: { 'merged': merged.join(' → '), 'merged length': merged.length },
      operations: { comparisons: comps },
      phase: 'Add',
      insight: `Merged: [${merged.join(' → ')}]`
    });
  }
  steps.push({
    lists: lists.map(l => ({ ...l })), merged: [...merged], currentStep: 'complete', found: true,
    description: `✓ Merged: [${merged.join(' → ')}]`,
    variables: { 'answer': merged.join(' → '), 'total': merged.length },
    operations: { comparisons: comps },
    phase: 'Complete',
    insight: `Time: O(N log k) where N=total nodes, k=list count.`
  });
  return steps;
};

export const generateRemoveNthSteps = (arr, n) => {
  const steps = [];
  if (arr.length === 0) return steps;
  steps.push({
    list: arr, fast: 0, slow: -1, gap: 0, phase: 'Start',
    description: `Remove ${n}th node from end of linked list [${arr.join(' → ')}].`,
    variables: { n, 'list length': arr.length },
    operations: { comparisons: 0 },
    insight: 'Two pointers: advance fast n+1 steps, then move both until fast reaches end. Slow points to node before target.'
  });
  // Advance fast n+1 steps (using dummy head concept)
  let fast = 0, slow = -1; // slow=-1 means dummy head
  for (let i = 0; i <= n; i++) {
    if (fast < arr.length) {
      steps.push({
        list: arr, fast, slow, gap: i, phase: 'Advance Fast',
        description: `Advance fast to index ${fast}: value=${arr[fast]}. Gap = ${i}/${n+1}.`,
        variables: { fast, slow: slow === -1 ? 'dummy' : slow, gap: i },
        operations: { comparisons: i },
        insight: `Need gap of n+1=${n+1} between slow (dummy) and fast.`
      });
      fast++;
    }
  }
  // Move both
  while (fast < arr.length) {
    slow++;
    steps.push({
      list: arr, fast, slow, gap: n + 1, phase: 'Move Both',
      description: `Move both: fast=${fast} (val=${arr[fast]}), slow=${slow} (val=${arr[slow]}).`,
      variables: { fast, slow, 'fast value': arr[fast], 'slow value': arr[slow] },
      operations: { comparisons: fast + 1 },
      insight: `Maintaining gap of ${n+1}.`
    });
    fast++;
  }
  slow++;
  const target = slow;
  const newList = arr.filter((_, idx) => idx !== target);
  steps.push({
    list: arr, fast: arr.length, slow: target, gap: n + 1, phase: 'Remove', targetIndex: target,
    description: `Remove node at index ${target} (value=${arr[target]}). slow points here.`,
    variables: { 'remove index': target, 'remove value': arr[target] },
    operations: { comparisons: arr.length },
    insight: `slow.next is the ${n}th from end.`
  });
  steps.push({
    list: newList, fast: -1, slow: -1, gap: n + 1, phase: 'Complete', found: true,
    description: `✓ Result: [${newList.join(' → ')}]`,
    variables: { 'removed': arr[target], 'new length': newList.length },
    operations: { comparisons: arr.length },
    insight: `Time: O(n) single pass. Two-pointer gap technique.`
  });
  return steps;
};

export const generateReorderListSteps = (arr) => {
  const steps = [];
  const n = arr.length;
  steps.push({
    list: arr, phase: 'Start', left: 0, right: n - 1,
    description: `Reorder [${arr.join('→')}] to: first, last, second, second-last, ...`,
    variables: { 'list length': n },
    operations: { comparisons: 0 },
    insight: 'Strategy: find middle, reverse second half, merge two halves alternately.'
  });
  // Find middle
  let slow = 0, fast = 0;
  while (fast < n - 1 && fast + 1 < n - 1) {
    slow++;
    fast += 2;
  }
  const mid = slow;
  steps.push({
    list: arr, phase: 'Find Middle', left: mid, right: n - 1,
    description: `Middle at index ${mid} (value=${arr[mid]}). First half: [0..${mid}], Second half: [${mid+1}..${n-1}].`,
    variables: { 'mid index': mid, 'mid value': arr[mid] },
    operations: { comparisons: mid },
    insight: `Split list at midpoint.`
  });
  // Reverse second half
  const secondHalf = arr.slice(mid + 1).reverse();
  steps.push({
    list: arr, phase: 'Reverse Second Half', left: 0, right: mid,
    secondHalf,
    description: `Reversed second half: [${secondHalf.join('→')}].`,
    variables: { 'second half': secondHalf.join(', ') },
    operations: { comparisons: mid + secondHalf.length },
    insight: `Reversing [${arr.slice(mid+1).join('→')}] → [${secondHalf.join('→')}].`
  });
  // Merge
  const firstHalf = arr.slice(0, mid + 1);
  const result = [];
  let l = 0, r = 0;
  while (l < firstHalf.length || r < secondHalf.length) {
    if (l < firstHalf.length) {
      result.push(firstHalf[l]);
      steps.push({
        list: arr, phase: 'Merge', left: l, right: r, result: [...result], secondHalf,
        description: `Take from first half: ${firstHalf[l]}. Result: [${result.join('→')}]`,
        variables: { 'from first': firstHalf[l], 'result length': result.length },
        operations: { comparisons: mid + secondHalf.length + result.length },
        insight: `Alternating: pick from first half.`
      });
      l++;
    }
    if (r < secondHalf.length) {
      result.push(secondHalf[r]);
      steps.push({
        list: arr, phase: 'Merge', left: l, right: r, result: [...result], secondHalf,
        description: `Take from second half: ${secondHalf[r]}. Result: [${result.join('→')}]`,
        variables: { 'from second': secondHalf[r], 'result length': result.length },
        operations: { comparisons: mid + secondHalf.length + result.length },
        insight: `Alternating: pick from second half (reversed).`
      });
      r++;
    }
  }
  steps.push({
    list: result, phase: 'Complete', left: 0, right: result.length - 1, found: true,
    description: `✓ Reordered: [${result.join('→')}]`,
    variables: { 'result': result.join('→') },
    operations: { comparisons: n },
    insight: `Time: O(n). Three steps: find middle, reverse, merge.`
  });
  return steps;
};
