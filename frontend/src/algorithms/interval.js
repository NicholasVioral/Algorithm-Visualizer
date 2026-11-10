// Step generators: Interval.
// Each takes the parsed input and returns the list of steps the player shows.

export const generateMergeIntervalsSteps = (intervals) => {
  const steps = [{
    intervals: [...intervals],
    merged: [],
    currentIndex: -1,
    description: `Merging overlapping intervals`,
    variables: { 'total intervals': intervals.length },
    operations: { 'merges': 0 },
    phase: 'Initialize',
    insight: 'Sort intervals by start time, then merge overlapping ones'
  }];

  if (intervals.length === 0) {
    steps.push({
      intervals: [],
      merged: [],
      currentIndex: -1,
      description: `Empty input`,
      variables: {},
      operations: { 'merges': 0 },
      phase: 'Complete',
      insight: 'No intervals to merge'
    });
    return steps;
  }

  // Sort by start time
  const sorted = [...intervals].sort((a, b) => a[0] - b[0]);
  let merges = 0;

  steps.push({
    intervals: [...sorted],
    merged: [],
    currentIndex: -1,
    description: `Sorted intervals by start time`,
    variables: { 'sorted': JSON.stringify(sorted) },
    operations: { 'merges': 0 },
    phase: 'Sorted',
    insight: `Sorted: ${sorted.map(i => `[${i[0]},${i[1]}]`).join(', ')}`
  });

  const merged = [sorted[0]];

  steps.push({
    intervals: [...sorted],
    merged: [[...sorted[0]]],
    currentIndex: 0,
    comparing: [0],
    description: `Start with first interval [${sorted[0][0]}, ${sorted[0][1]}]`,
    variables: { 'first interval': `[${sorted[0][0]}, ${sorted[0][1]}]` },
    operations: { 'merges': 0 },
    phase: 'Processing (1/'+sorted.length+')',
    insight: `Initialize merged list with first interval`
  });

  for (let i = 1; i < sorted.length; i++) {
    const current = sorted[i];
    const lastMerged = merged[merged.length - 1];

    steps.push({
      intervals: [...sorted],
      merged: merged.map(m => [...m]),
      currentIndex: i,
      comparing: [i],
      lastMergedIndex: merged.length - 1,
      description: `Compare [${current[0]}, ${current[1]}] with last merged [${lastMerged[0]}, ${lastMerged[1]}]`,
      variables: {
        'current': `[${current[0]}, ${current[1]}]`,
        'last merged': `[${lastMerged[0]}, ${lastMerged[1]}]`,
        'overlap?': current[0] <= lastMerged[1] ? 'YES' : 'NO'
      },
      operations: { 'merges': merges },
      phase: `Processing (${i + 1}/${sorted.length})`,
      insight: current[0] <= lastMerged[1] ?
        `${current[0]} ≤ ${lastMerged[1]}: intervals overlap` :
        `${current[0]} > ${lastMerged[1]}: no overlap`
    });

    if (current[0] <= lastMerged[1]) {
      // Overlapping - merge
      lastMerged[1] = Math.max(lastMerged[1], current[1]);
      merges++;

      steps.push({
        intervals: [...sorted],
        merged: merged.map(m => [...m]),
        currentIndex: i,
        comparing: [i],
        lastMergedIndex: merged.length - 1,
        merged_into: true,
        description: `✓ Merge! Update end to ${lastMerged[1]}`,
        variables: {
          'merged interval': `[${lastMerged[0]}, ${lastMerged[1]}]`
        },
        operations: { 'merges': merges },
        phase: 'Merged',
        insight: `Extended last interval to [${lastMerged[0]}, ${lastMerged[1]}]`
      });
    } else {
      // No overlap - add as new interval
      merged.push([...current]);

      steps.push({
        intervals: [...sorted],
        merged: merged.map(m => [...m]),
        currentIndex: i,
        comparing: [i],
        lastMergedIndex: merged.length - 1,
        added_new: true,
        description: `No overlap - add new interval`,
        variables: {
          'added': `[${current[0]}, ${current[1]}]`,
          'merged count': merged.length
        },
        operations: { 'merges': merges },
        phase: 'Added New',
        insight: `Added [${current[0]}, ${current[1]}] as separate interval`
      });
    }
  }

  steps.push({
    intervals: [...sorted],
    merged: merged.map(m => [...m]),
    currentIndex: -1,
    found: true,
    description: `✓ Complete! ${merged.length} merged interval(s)`,
    variables: {
      'original': intervals.length,
      'merged': merged.length,
      'reduced by': intervals.length - merged.length
    },
    operations: { 'merges': merges },
    phase: 'Complete',
    insight: `Merged ${intervals.length} intervals into ${merged.length}. Time: O(n log n), Space: O(n)`
  });

  return steps;
};

// ─── Non-overlapping Intervals ────────────────────────────────────────────
export const generateNonOverlappingSteps = (intervals) => {
  const steps = [];
  const sorted = [...intervals].sort((a, b) => a[1] - b[1]);
  steps.push({
    intervals: sorted, kept: [], removed: [], endTime: -Infinity, currentIndex: -1,
    description: `Sort ${intervals.length} intervals by end time: ${sorted.map(([a,b]) => `[${a},${b}]`).join(', ')}`,
    variables: { 'interval count': sorted.length, 'removed count': 0 },
    operations: { comparisons: 0 },
    phase: 'Sort',
    insight: 'Greedy: sort by end time. Keep intervals that end earliest — they leave the most room for others.'
  });
  const kept = [], removed = [];
  let endTime = -Infinity, comps = 0;
  for (let i = 0; i < sorted.length; i++) {
    const [start, end] = sorted[i];
    comps++;
    const overlaps = start < endTime;
    if (!overlaps) {
      kept.push(sorted[i]);
      endTime = end;
      steps.push({
        intervals: sorted, kept: [...kept], removed: [...removed],
        currentIndex: i, endTime,
        description: `[${start},${end}] starts at ${start} ≥ ${endTime === -Infinity ? '-∞' : endTime} → KEEP. New end = ${end}.`,
        variables: { start, end, 'prev end': endTime === end ? 'updated' : endTime, 'removed': removed.length },
        operations: { comparisons: comps },
        phase: 'Keep',
        insight: `No overlap — keep this interval. Update boundary to ${end}.`
      });
    } else {
      removed.push(sorted[i]);
      steps.push({
        intervals: sorted, kept: [...kept], removed: [...removed],
        currentIndex: i, endTime,
        description: `[${start},${end}] starts at ${start} < ${endTime} → REMOVE (overlaps).`,
        variables: { start, end, 'prev end': endTime, 'removed': removed.length },
        operations: { comparisons: comps },
        phase: 'Remove',
        insight: `Overlaps with previous boundary. Remove this one — the earlier-ending interval is already kept.`
      });
    }
  }
  steps.push({
    intervals: sorted, kept: [...kept], removed: [...removed],
    currentIndex: -1, endTime, found: true,
    description: `✓ Remove ${removed.length} interval(s): ${removed.map(([a,b]) => `[${a},${b}]`).join(', ') || 'none'}`,
    variables: { 'removed count': removed.length, 'kept count': kept.length },
    operations: { comparisons: comps },
    phase: 'Complete',
    insight: `Minimum removals = ${removed.length}. Time: O(n log n) for sort.`
  });
  return steps;
};

export const generateInsertIntervalSteps = (intervals, toInsert) => {
  const steps = [];
  const result = [];
  let i = 0;
  const n = intervals.length;
  const [newStart, newEnd] = toInsert;
  steps.push({
    intervals, toInsert, result: [], currentIndex: -1, phase: 'Start',
    description: `Insert [${newStart},${newEnd}] into ${n} non-overlapping sorted intervals.`,
    variables: { 'to insert': `[${newStart},${newEnd}]`, 'total intervals': n },
    operations: { comparisons: 0 },
    insight: 'Three phases: add non-overlapping left intervals, merge overlapping ones, add remaining right intervals.'
  });
  // Phase 1: add all intervals that come before new interval
  while (i < n && intervals[i][1] < newStart) {
    result.push(intervals[i]);
    steps.push({
      intervals, toInsert, result: [...result], currentIndex: i, phase: 'Skip Left',
      description: `[${intervals[i][0]},${intervals[i][1]}] ends before ${newStart} → add to result as-is.`,
      variables: { 'interval end': intervals[i][1], 'new start': newStart },
      operations: { comparisons: i + 1 },
      insight: `Interval ends at ${intervals[i][1]} < ${newStart}. No overlap — keep it.`
    });
    i++;
  }
  // Phase 2: merge all overlapping intervals
  let mergedStart = newStart, mergedEnd = newEnd;
  while (i < n && intervals[i][0] <= mergedEnd) {
    mergedStart = Math.min(mergedStart, intervals[i][0]);
    mergedEnd = Math.max(mergedEnd, intervals[i][1]);
    steps.push({
      intervals, toInsert, result: [...result], currentIndex: i, phase: 'Merge',
      mergedSoFar: [mergedStart, mergedEnd],
      description: `[${intervals[i][0]},${intervals[i][1]}] overlaps → merge into [${mergedStart},${mergedEnd}].`,
      variables: { 'merged start': mergedStart, 'merged end': mergedEnd },
      operations: { comparisons: i + 1 },
      insight: `Overlap detected! Expand merged interval to encompass both.`
    });
    i++;
  }
  result.push([mergedStart, mergedEnd]);
  steps.push({
    intervals, toInsert, result: [...result], currentIndex: i, phase: 'Add Merged',
    mergedSoFar: [mergedStart, mergedEnd],
    description: `Add merged interval [${mergedStart},${mergedEnd}] to result.`,
    variables: { 'merged': `[${mergedStart},${mergedEnd}]` },
    operations: { comparisons: i },
    insight: 'All overlapping intervals merged into one.'
  });
  // Phase 3: add remaining
  while (i < n) {
    result.push(intervals[i]);
    steps.push({
      intervals, toInsert, result: [...result], currentIndex: i, phase: 'Add Right',
      description: `[${intervals[i][0]},${intervals[i][1]}] starts after merged end → add as-is.`,
      variables: { 'interval start': intervals[i][0], 'merged end': mergedEnd },
      operations: { comparisons: i + 1 },
      insight: `No overlap with merged interval — append directly.`
    });
    i++;
  }
  steps.push({
    intervals, toInsert, result: [...result], currentIndex: -1, phase: 'Complete', found: true,
    description: `✓ Result: ${result.map(([a, b]) => `[${a},${b}]`).join(', ')}`,
    variables: { 'output count': result.length },
    operations: { comparisons: n },
    insight: `Inserted [${newStart},${newEnd}]. Time: O(n).`
  });
  return steps;
};

export const generateMeetingRoomsSteps = (intervals) => {
  const steps = [];
  const sorted = [...intervals].sort((a, b) => a[0] - b[0]);
  steps.push({
    intervals: sorted, sorted: true, currentIndex: -1, hasConflict: false, conflictPair: null,
    description: `Sort ${intervals.length} meetings by start time to detect overlaps.`,
    variables: { 'meeting count': intervals.length },
    operations: { comparisons: 0 },
    phase: 'Sort',
    insight: 'Sort by start. If any meeting starts before the previous one ends → conflict.'
  });
  let hasConflict = false;
  for (let i = 1; i < sorted.length; i++) {
    const prev = sorted[i - 1], curr = sorted[i];
    const overlaps = curr[0] < prev[1];
    if (overlaps) hasConflict = true;
    steps.push({
      intervals: sorted, sorted: true, currentIndex: i, hasConflict,
      conflictPair: overlaps ? [i - 1, i] : null,
      description: overlaps
        ? `CONFLICT: meeting ${i} starts at ${curr[0]} < ${prev[1]} (prev ends). Cannot attend all!`
        : `OK: meeting ${i} starts at ${curr[0]} ≥ ${prev[1]}. No overlap.`,
      variables: { 'prev end': prev[1], 'curr start': curr[0] },
      operations: { comparisons: i },
      phase: overlaps ? 'Conflict' : 'OK',
      insight: overlaps
        ? `[${prev[0]},${prev[1]}] and [${curr[0]},${curr[1]}] overlap!`
        : `Meetings don't overlap — can attend both.`
    });
    if (overlaps) break;
  }
  steps.push({
    intervals: sorted, sorted: true, currentIndex: -1, hasConflict, found: true,
    description: hasConflict
      ? `✗ Cannot attend all meetings (conflicts found).`
      : `✓ Can attend all meetings! No conflicts.`,
    variables: { result: hasConflict ? 'false' : 'true' },
    operations: { comparisons: sorted.length },
    phase: 'Complete',
    insight: `Answer: ${hasConflict ? 'false' : 'true'}. Time: O(n log n).`
  });
  return steps;
};

export const generateMeetingRooms2Steps = (intervals) => {
  const steps = [];
  const sorted = [...intervals].sort((a, b) => a[0] - b[0]);
  steps.push({
    intervals: sorted, roomCount: 0, ends: [], currentIndex: -1, maxRooms: 0,
    description: `Find minimum meeting rooms needed for ${intervals.length} meetings.`,
    variables: { 'meeting count': intervals.length },
    operations: { comparisons: 0 },
    phase: 'Start',
    insight: 'Sort by start. Track end times in a min-heap: if earliest end ≤ current start, reuse that room.'
  });
  const ends = [];
  let maxRooms = 0;
  for (let i = 0; i < sorted.length; i++) {
    const [start, end] = sorted[i];
    // Simple min-heap simulation: find earliest end
    if (ends.length > 0 && ends[0] <= start) {
      // Reuse room: remove earliest end
      ends.shift();
      ends.push(end);
      ends.sort((a, b) => a - b);
      steps.push({
        intervals: sorted, roomCount: ends.length, ends: [...ends], currentIndex: i, maxRooms,
        description: `Meeting [${start},${end}]: reuse room (prev ended at ${ends[0] || '?'} ≤ ${start}).`,
        variables: { start, end, 'rooms in use': ends.length },
        operations: { comparisons: i + 1 },
        phase: 'Reuse',
        insight: `Room freed up! Reuse it for [${start},${end}].`
      });
    } else {
      ends.push(end);
      ends.sort((a, b) => a - b);
      maxRooms = Math.max(maxRooms, ends.length);
      steps.push({
        intervals: sorted, roomCount: ends.length, ends: [...ends], currentIndex: i, maxRooms,
        description: `Meeting [${start},${end}]: need new room (${ends.length} rooms now active).`,
        variables: { start, end, 'rooms in use': ends.length },
        operations: { comparisons: i + 1 },
        phase: 'New Room',
        insight: `No room free. Open a new room. Total: ${ends.length}.`
      });
    }
  }
  steps.push({
    intervals: sorted, roomCount: ends.length, ends: [...ends], currentIndex: -1, maxRooms, found: true,
    description: `✓ Minimum rooms needed: ${maxRooms}`,
    variables: { 'answer': maxRooms },
    operations: { comparisons: sorted.length },
    phase: 'Complete',
    insight: `${maxRooms} meeting rooms required. Time: O(n log n).`
  });
  return steps;
};
