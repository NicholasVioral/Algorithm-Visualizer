// Step generators: Dynamic Programming.
// Each takes the parsed input and returns the list of steps the player shows.

export const generateCoinChangeSteps = (coins, amount) => {
  const steps = [{
    coins,
    amount,
    dpArray: new Array(amount + 1).fill(Infinity),
    currentAmount: -1,
    description: `Finding minimum coins to make amount ${amount} using coins [${coins.join(', ')}]`,
    variables: { 'target amount': amount, 'coins': coins.join(', ') },
    operations: { 'dp updates': 0 },
    phase: 'Initialize',
    insight: 'Build DP array where dp[i] = minimum coins for amount i. dp[0] = 0 (base case).'
  }];

  const dp = new Array(amount + 1).fill(Infinity);
  dp[0] = 0;
  let dpUpdates = 0;

  steps.push({
    coins,
    amount,
    dpArray: [...dp],
    currentAmount: 0,
    description: `Base case: dp[0] = 0 (0 coins needed for amount 0)`,
    variables: { 'dp[0]': 0 },
    operations: { 'dp updates': dpUpdates },
    phase: 'Base Case',
    insight: `Zero coins needed to make amount 0`
  });

  for (let i = 1; i <= amount; i++) {
    for (let coin of coins) {
      if (coin <= i && dp[i - coin] !== Infinity) {
        const newValue = dp[i - coin] + 1;

        steps.push({
          coins,
          amount,
          dpArray: [...dp],
          currentAmount: i,
          currentCoin: coin,
          comparing: true,
          description: `Try coin ${coin}: dp[${i}] = min(${dp[i] === Infinity ? '∞' : dp[i]}, dp[${i - coin}] + 1 = ${newValue})`,
          variables: {
            'amount': i,
            'coin': coin,
            'dp[i-coin]': dp[i - coin],
            'new value': newValue,
            'current min': dp[i] === Infinity ? '∞' : dp[i]
          },
          operations: { 'dp updates': dpUpdates },
          phase: `Building DP (${i}/${amount})`,
          insight: `If we use coin ${coin}, we need ${newValue} coins total`
        });

        if (newValue < dp[i]) {
          dp[i] = newValue;
          dpUpdates++;

          steps.push({
            coins,
            amount,
            dpArray: [...dp],
            currentAmount: i,
            currentCoin: coin,
            updated: true,
            description: `✓ Update dp[${i}] = ${dp[i]}`,
            variables: {
              'dp[i]': dp[i],
              'used coin': coin
            },
            operations: { 'dp updates': dpUpdates },
            phase: `Update`,
            insight: `Found better solution using coin ${coin}`
          });
        }
      }
    }
  }

  const result = dp[amount] === Infinity ? -1 : dp[amount];

  steps.push({
    coins,
    amount,
    dpArray: [...dp],
    currentAmount: -1,
    result,
    description: result === -1 ? `✗ Impossible to make amount ${amount}` : `✓ Minimum coins needed: ${result}`,
    variables: {
      'result': result === -1 ? 'impossible' : result
    },
    operations: { 'dp updates': dpUpdates },
    phase: result === -1 ? 'Impossible' : 'Complete',
    insight: result === -1 ?
      `Cannot make amount ${amount} with given coins` :
      `Minimum ${result} coins needed. Time: O(amount × coins), Space: O(amount)`
  });

  return steps;
};

export const generateHouseRobberSteps = (houses) => {
  const steps = [{
    array: houses,
    dp: [],
    currentIndex: -1,
    description: `Finding maximum money to rob from ${houses.length} houses`,
    variables: { 'houses': houses.length },
    operations: { 'decisions': 0 },
    phase: 'Initialize',
    insight: 'Cannot rob adjacent houses. At each house, choose max(rob this + dp[i-2], skip this = dp[i-1])'
  }];

  const dp = new Array(houses.length).fill(0);
  let decisions = 0;

  if (houses.length === 0) {
    steps.push({
      array: houses,
      dp,
      currentIndex: -1,
      maxMoney: 0,
      description: `No houses to rob`,
      operations: { decisions },
      phase: 'Complete',
      insight: 'Empty input'
    });
    return steps;
  }

  // Base cases
  dp[0] = houses[0];

  steps.push({
    array: houses,
    dp: [...dp],
    currentIndex: 0,
    description: `Base case: dp[0] = ${houses[0]}`,
    variables: { 'dp[0]': houses[0] },
    operations: { decisions },
    phase: 'Base Case',
    insight: `With only house 0, must rob it for $${houses[0]}`
  });

  if (houses.length === 1) {
    steps.push({
      array: houses,
      dp: [...dp],
      currentIndex: -1,
      maxMoney: dp[0],
      description: `✓ Max money: $${dp[0]}`,
      operations: { decisions },
      phase: 'Complete',
      insight: `Only one house, rob it for $${dp[0]}`
    });
    return steps;
  }

  dp[1] = Math.max(houses[0], houses[1]);
  decisions++;

  steps.push({
    array: houses,
    dp: [...dp],
    currentIndex: 1,
    description: `Base case: dp[1] = max(${houses[0]}, ${houses[1]}) = ${dp[1]}`,
    variables: {
      'house 0': houses[0],
      'house 1': houses[1],
      'dp[1]': dp[1]
    },
    operations: { decisions },
    phase: 'Base Case',
    insight: `With houses 0 and 1, choose the more valuable one`
  });

  // Fill DP array
  for (let i = 2; i < houses.length; i++) {
    const robCurrent = houses[i] + dp[i - 2];
    const skipCurrent = dp[i - 1];
    dp[i] = Math.max(robCurrent, skipCurrent);
    decisions++;

    steps.push({
      array: houses,
      dp: [...dp],
      currentIndex: i,
      robCurrent,
      skipCurrent,
      description: `House ${i}: Rob ($${houses[i]} + $${dp[i - 2]} = $${robCurrent}) vs Skip ($${skipCurrent})`,
      variables: {
        'house value': houses[i],
        'rob this': robCurrent,
        'skip this': skipCurrent,
        'decision': dp[i] === robCurrent ? 'ROB' : 'SKIP',
        'dp[i]': dp[i]
      },
      operations: { decisions },
      phase: `House ${i + 1}/${houses.length}`,
      insight: dp[i] === robCurrent ?
        `Rob house ${i} for $${houses[i]}, total = $${dp[i]}` :
        `Skip house ${i}, keep $${dp[i]} from previous`
    });
  }

  steps.push({
    array: houses,
    dp: [...dp],
    currentIndex: -1,
    maxMoney: dp[houses.length - 1],
    found: true,
    description: `✓ Max money: $${dp[houses.length - 1]}`,
    variables: {
      'max money': dp[houses.length - 1],
      'dp array': dp.join(', ')
    },
    operations: { decisions },
    phase: 'Complete',
    insight: `Maximum money that can be robbed: $${dp[houses.length - 1]}. Time: O(n), Space: O(n)`
  });

  return steps;
};

export const generateLongestIncreasingSubsequenceSteps = (nums) => {
  const steps = [{
    array: nums,
    dp: [],
    currentIndex: -1,
    description: `Finding longest increasing subsequence in [${nums.join(', ')}]`,
    variables: { 'array length': nums.length },
    operations: { 'comparisons': 0 },
    phase: 'Initialize',
    insight: 'For each element, check all previous smaller elements and extend their subsequences'
  }];

  if (nums.length === 0) {
    steps.push({
      array: nums,
      dp: [],
      maxLength: 0,
      description: 'Empty array',
      phase: 'Complete',
      insight: 'No elements'
    });
    return steps;
  }

  const dp = new Array(nums.length).fill(1);
  let comparisons = 0;
  let maxLength = 1;
  let maxIndex = 0;

  steps.push({
    array: nums,
    dp: [...dp],
    currentIndex: -1,
    description: 'Initialize all dp[i] = 1 (each element is a subsequence of length 1)',
    variables: { 'dp': dp.join(', ') },
    operations: { comparisons },
    phase: 'Initialize',
    insight: 'Every single element forms an LIS of length 1'
  });

  for (let i = 1; i < nums.length; i++) {
    for (let j = 0; j < i; j++) {
      comparisons++;

      if (nums[j] < nums[i]) {
        const newLength = dp[j] + 1;

        steps.push({
          array: nums,
          dp: [...dp],
          currentIndex: i,
          comparingWith: j,
          comparing: [i, j],
          description: `${nums[j]} < ${nums[i]}: Can extend subsequence`,
          variables: {
            'i': i,
            'j': j,
            'nums[i]': nums[i],
            'nums[j]': nums[j],
            'dp[j]+1': newLength,
            'current dp[i]': dp[i]
          },
          operations: { comparisons },
          phase: `Building (${i}/${nums.length - 1})`,
          insight: `Since ${nums[j]} < ${nums[i]}, we can extend the subsequence ending at j`
        });

        if (newLength > dp[i]) {
          dp[i] = newLength;

          if (dp[i] > maxLength) {
            maxLength = dp[i];
            maxIndex = i;
          }

          steps.push({
            array: nums,
            dp: [...dp],
            currentIndex: i,
            comparingWith: j,
            comparing: [i, j],
            updated: true,
            description: `✓ Update dp[${i}] = ${dp[i]}`,
            variables: {
              'dp[i]': dp[i],
              'max length': maxLength
            },
            operations: { comparisons },
            phase: 'Updated',
            insight: `Found longer subsequence ending at index ${i}`
          });
        }
      }
    }
  }

  steps.push({
    array: nums,
    dp: [...dp],
    currentIndex: -1,
    maxLength,
    maxIndex,
    found: true,
    description: `✓ Longest increasing subsequence length: ${maxLength}`,
    variables: {
      'max length': maxLength,
      'dp array': dp.join(', ')
    },
    operations: { comparisons },
    phase: 'Complete',
    insight: `LIS length = ${maxLength}. Time: O(n²), Space: O(n)`
  });

  return steps;
};

export const generateUniquePathsSteps = (m, n) => {
  const steps = [{
    m,
    n,
    grid: [],
    currentRow: -1,
    currentCol: -1,
    description: `Finding unique paths in ${m}×${n} grid`,
    variables: { 'rows': m, 'cols': n },
    operations: { 'cells filled': 0 },
    phase: 'Initialize',
    insight: 'Grid DP: each cell = sum of paths from top and left'
  }];

  const dp = Array(m).fill(0).map(() => Array(n).fill(0));
  let cellsFilled = 0;

  // Initialize first row and column
  for (let i = 0; i < m; i++) dp[i][0] = 1;
  for (let j = 0; j < n; j++) dp[0][j] = 1;
  cellsFilled = m + n - 1;

  steps.push({
    m,
    n,
    grid: dp.map(row => [...row]),
    currentRow: -1,
    currentCol: -1,
    description: 'Initialize first row and column to 1',
    variables: { 'cells filled': cellsFilled },
    operations: { 'cells filled': cellsFilled },
    phase: 'Base Cases',
    insight: 'Only one way to reach cells in first row/column (all right or all down)'
  });

  for (let i = 1; i < m; i++) {
    for (let j = 1; j < n; j++) {
      dp[i][j] = dp[i - 1][j] + dp[i][j - 1];
      cellsFilled++;

      steps.push({
        m,
        n,
        grid: dp.map(row => [...row]),
        currentRow: i,
        currentCol: j,
        description: `dp[${i}][${j}] = dp[${i-1}][${j}] + dp[${i}][${j-1}] = ${dp[i-1][j]} + ${dp[i][j-1]} = ${dp[i][j]}`,
        variables: {
          'from top': dp[i-1][j],
          'from left': dp[i][j-1],
          'total': dp[i][j]
        },
        operations: { 'cells filled': cellsFilled },
        phase: `Row ${i+1}/${m}`,
        insight: `Paths to (${i},${j}) = paths from top + paths from left`
      });
    }
  }

  steps.push({
    m,
    n,
    grid: dp.map(row => [...row]),
    currentRow: -1,
    currentCol: -1,
    totalPaths: dp[m-1][n-1],
    found: true,
    description: `✓ Total unique paths: ${dp[m-1][n-1]}`,
    variables: { 'unique paths': dp[m-1][n-1] },
    operations: { 'cells filled': cellsFilled },
    phase: 'Complete',
    insight: `${dp[m-1][n-1]} unique paths from (0,0) to (${m-1},${n-1}). Time: O(m×n), Space: O(m×n)`
  });

  return steps;
};

export const generateJumpGameSteps = (nums) => {
  const steps = [{
    array: nums,
    currentIndex: -1,
    farthest: 0,
    description: `Can we jump from index 0 to ${nums.length - 1}?`,
    variables: { 'target': nums.length - 1 },
    operations: { 'jumps checked': 0 },
    phase: 'Initialize',
    insight: 'Track farthest position reachable. Greedy: always jump to maximize reach.'
  }];

  let farthest = 0;
  let jumpsChecked = 0;

  for (let i = 0; i <= farthest && i < nums.length; i++) {
    const reach = i + nums[i];
    jumpsChecked++;

    steps.push({
      array: nums,
      currentIndex: i,
      comparing: [i],
      farthest,
      newReach: reach,
      description: `From index ${i}, can reach index ${reach}`,
      variables: {
        'position': i,
        'jump length': nums[i],
        'can reach': reach,
        'farthest': farthest
      },
      operations: { 'jumps checked': jumpsChecked },
      phase: `Checking (${i+1}/${nums.length})`,
      insight: `From position ${i}, we can jump ${nums[i]} steps forward`
    });

    if (reach > farthest) {
      farthest = reach;

      steps.push({
        array: nums,
        currentIndex: i,
        comparing: [i],
        farthest,
        updated: true,
        description: `✓ Update farthest to ${farthest}`,
        variables: { 'new farthest': farthest },
        operations: { 'jumps checked': jumpsChecked },
        phase: 'Extended Reach',
        insight: `Can now reach up to index ${farthest}`
      });
    }

    if (farthest >= nums.length - 1) {
      steps.push({
        array: nums,
        currentIndex: i,
        farthest,
        canReach: true,
        found: true,
        description: `✓ Can reach the end!`,
        variables: { 'farthest': farthest, 'target': nums.length - 1 },
        operations: { 'jumps checked': jumpsChecked },
        phase: 'Success',
        insight: `Farthest (${farthest}) >= target (${nums.length - 1}). Can reach the end!`
      });
      return steps;
    }
  }

  steps.push({
    array: nums,
    currentIndex: -1,
    farthest,
    canReach: false,
    description: `✗ Cannot reach the end`,
    variables: { 'farthest': farthest, 'target': nums.length - 1 },
    operations: { 'jumps checked': jumpsChecked },
    phase: 'Failed',
    insight: `Stuck at position ${farthest}. Cannot reach ${nums.length - 1}. Time: O(n), Space: O(1)`
  });

  return steps;
};

export const generateDecodeWaysSteps = (s) => {
  const steps = [{
    string: s,
    dp: [],
    currentIndex: -1,
    description: `How many ways to decode "${s}"?`,
    variables: { 'string length': s.length },
    operations: { 'decodings': 0 },
    phase: 'Initialize',
    insight: 'DP: dp[i] = ways to decode s[0...i]. Consider 1-digit and 2-digit decodings.'
  }];

  if (s.length === 0 || s[0] === '0') {
    steps.push({
      string: s,
      dp: [],
      ways: 0,
      description: s.length === 0 ? 'Empty string' : 'Cannot start with 0',
      phase: 'Invalid',
      insight: 'Invalid input'
    });
    return steps;
  }

  const dp = new Array(s.length + 1).fill(0);
  dp[0] = 1; // Empty string
  dp[1] = s[0] !== '0' ? 1 : 0;

  steps.push({
    string: s,
    dp: [...dp],
    currentIndex: 0,
    description: `Base cases: dp[0]=1, dp[1]=${dp[1]}`,
    variables: { 'dp[0]': 1, 'dp[1]': dp[1] },
    operations: { 'decodings': 0 },
    phase: 'Base Case',
    insight: 'Empty string has 1 way, first character has 1 way if not 0'
  });

  for (let i = 2; i <= s.length; i++) {
    const oneDigit = parseInt(s[i - 1]);
    const twoDigits = parseInt(s.substring(i - 2, i));

    steps.push({
      string: s,
      dp: [...dp],
      currentIndex: i - 1,
      oneDigit,
      twoDigits,
      description: `Position ${i}: checking "${s[i-1]}" and "${s.substring(i-2, i)}"`,
      variables: {
        'position': i,
        'one digit': oneDigit,
        'two digits': twoDigits,
        'one valid?': oneDigit >= 1 && oneDigit <= 9,
        'two valid?': twoDigits >= 10 && twoDigits <= 26
      },
      operations: { 'decodings': i - 1 },
      phase: `Decoding (${i}/${s.length})`,
      insight: `Check if we can decode as single digit (1-9) or two digits (10-26)`
    });

    // One digit decoding
    if (oneDigit >= 1 && oneDigit <= 9) {
      dp[i] += dp[i - 1];
    }

    // Two digit decoding
    if (twoDigits >= 10 && twoDigits <= 26) {
      dp[i] += dp[i - 2];
    }

    steps.push({
      string: s,
      dp: [...dp],
      currentIndex: i - 1,
      oneDigit,
      twoDigits,
      updated: true,
      description: `dp[${i}] = ${dp[i]} ways`,
      variables: {
        'dp[i]': dp[i],
        'from single': oneDigit >= 1 && oneDigit <= 9 ? dp[i-1] : 0,
        'from double': twoDigits >= 10 && twoDigits <= 26 ? dp[i-2] : 0
      },
      operations: { 'decodings': i - 1 },
      phase: 'Updated',
      insight: `Total ways to decode up to position ${i}: ${dp[i]}`
    });
  }

  steps.push({
    string: s,
    dp: [...dp],
    currentIndex: -1,
    ways: dp[s.length],
    found: true,
    description: `✓ Total ways to decode: ${dp[s.length]}`,
    variables: { 'total ways': dp[s.length] },
    operations: { 'decodings': s.length },
    phase: 'Complete',
    insight: `"${s}" can be decoded ${dp[s.length]} different ways. Time: O(n), Space: O(n)`
  });

  return steps;
};

export const generateWordBreakSteps = (s, wordDict) => {
  const steps = [{
    string: s,
    dictionary: wordDict,
    dp: [],
    currentIndex: -1,
    description: `Can "${s}" be segmented using dictionary [${wordDict.join(', ')}]?`,
    variables: { 'string length': s.length, 'dict size': wordDict.length },
    operations: { 'checks': 0 },
    phase: 'Initialize',
    insight: 'DP: dp[i]=true if s[0...i] can be segmented. Check all words ending at each position.'
  }];

  const wordSet = new Set(wordDict);
  const dp = new Array(s.length + 1).fill(false);
  dp[0] = true; // Empty string
  let checks = 0;

  steps.push({
    string: s,
    dictionary: wordDict,
    dp: [...dp],
    currentIndex: -1,
    description: 'Base case: dp[0] = true (empty string)',
    variables: { 'dp[0]': true },
    operations: { checks },
    phase: 'Base Case',
    insight: 'Empty string can always be segmented'
  });

  for (let i = 1; i <= s.length; i++) {
    for (let j = 0; j < i; j++) {
      const word = s.substring(j, i);
      const inDict = wordSet.has(word);
      checks++;

      if (dp[j] && inDict) {
        dp[i] = true;

        steps.push({
          string: s,
          dictionary: wordDict,
          dp: [...dp],
          currentIndex: i - 1,
          word,
          wordStart: j,
          wordEnd: i - 1,
          found: true,
          description: `✓ Found "${word}" in dictionary, dp[${i}] = true`,
          variables: {
            'word': word,
            'positions': `[${j}...${i-1}]`,
            'dp[j]': dp[j],
            'in dict?': 'YES'
          },
          operations: { checks },
          phase: `Position ${i}/${s.length}`,
          insight: `s[0...${j}] can be segmented AND "${word}" is in dictionary`
        });
        break; // Found valid segmentation up to i
      }
    }

    if (!dp[i]) {
      steps.push({
        string: s,
        dictionary: wordDict,
        dp: [...dp],
        currentIndex: i - 1,
        description: `No valid word ending at position ${i}`,
        variables: { 'dp[i]': false },
        operations: { checks },
        phase: `Position ${i}/${s.length}`,
        insight: `Cannot segment s[0...${i-1}] with dictionary words`
      });
    }
  }

  steps.push({
    string: s,
    dictionary: wordDict,
    dp: [...dp],
    currentIndex: -1,
    canSegment: dp[s.length],
    found: dp[s.length],
    description: dp[s.length] ? `✓ "${s}" can be segmented` : `✗ "${s}" cannot be segmented`,
    variables: { 'can segment?': dp[s.length] ? 'YES' : 'NO' },
    operations: { checks },
    phase: dp[s.length] ? 'Success' : 'Failed',
    insight: dp[s.length] ?
      `String can be broken into dictionary words` :
      `String cannot be fully segmented. Time: O(n² × m), Space: O(n)`
  });

  return steps;
};

// ─── Longest Common Subsequence ───────────────────────────────────────────
export const generateLCSSteps = (text1, text2) => {
  const m = text1.length, n = text2.length;
  const dp = Array.from({ length: m + 1 }, () => Array(n + 1).fill(0));
  const steps = [];
  steps.push({
    text1, text2, dp: dp.map(r => [...r]), row: -1, col: -1,
    description: `Find LCS of "${text1}" and "${text2}". Build ${m+1}×${n+1} DP table.`,
    variables: { 'm (text1)': m, 'n (text2)': n },
    operations: { cells: 0 },
    phase: 'Initialize',
    insight: 'dp[i][j] = LCS length of text1[0..i-1] and text2[0..j-1]. Base case: row/col 0 = 0.'
  });
  let cells = 0;
  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      cells++;
      const match = text1[i - 1] === text2[j - 1];
      dp[i][j] = match ? dp[i-1][j-1] + 1 : Math.max(dp[i-1][j], dp[i][j-1]);
      steps.push({
        text1, text2, dp: dp.map(r => [...r]), row: i, col: j,
        match,
        description: match
          ? `"${text1[i-1]}" === "${text2[j-1]}" → dp[${i}][${j}] = dp[${i-1}][${j-1}]+1 = ${dp[i][j]}`
          : `"${text1[i-1]}" ≠ "${text2[j-1]}" → dp[${i}][${j}] = max(dp[${i-1}][${j}], dp[${i}][${j-1}]) = ${dp[i][j]}`,
        variables: { 'text1[i-1]': text1[i-1], 'text2[j-1]': text2[j-1], [`dp[${i}][${j}]`]: dp[i][j] },
        operations: { cells },
        phase: match ? 'Match!' : 'No Match',
        insight: match ? `Characters match — extend LCS by 1.` : `No match — take the best of skipping one character from either string.`
      });
    }
  }
  steps.push({
    text1, text2, dp: dp.map(r => [...r]), row: m, col: n, found: true,
    description: `✓ LCS length = ${dp[m][n]}`,
    variables: { 'LCS length': dp[m][n] },
    operations: { cells },
    phase: 'Complete',
    insight: `dp[${m}][${n}] = ${dp[m][n]} is the length of the longest common subsequence.`
  });
  return steps;
};

export const generateFibonacciDPSteps = (n) => {
  const dp = new Array(n + 1).fill(-1);
  let calculations = 0;

  const steps = [{
    dp: [...dp],
    current: 0,
    description: `Starting Fibonacci with Dynamic Programming for fib(${n})`,
    variables: { n, 'array size': n + 1 },
    operations: { calculations: 0 },
    phase: 'Initialize',
    insight: `Dynamic Programming avoids redundant calculations by storing results. Build solution bottom-up from fib(0) to fib(${n}).`
  }];

  dp[0] = 0;
  dp[1] = 1;

  steps.push({
    dp: [...dp],
    current: 1,
    description: `Set base cases: fib(0) = 0, fib(1) = 1`,
    variables: { 'fib(0)': 0, 'fib(1)': 1 },
    operations: { calculations: 0 },
    phase: 'Base Cases',
    insight: `Base cases are the foundation. Every Fibonacci number builds on these two values.`
  });

  for (let i = 2; i <= n; i++) {
    steps.push({
      dp: [...dp],
      current: i,
      description: `Computing fib(${i}) from stored values`,
      variables: { i, 'fib(i-1)': dp[i-1], 'fib(i-2)': dp[i-2], 'computing': `fib(${i})` },
      operations: { calculations },
      phase: `Computing (${i}/${n})`,
      insight: `Look up fib(${i-1})=${dp[i-1]} and fib(${i-2})=${dp[i-2]} from array. No recursion needed - values already computed!`
    });

    calculations++;
    dp[i] = dp[i - 1] + dp[i - 2];

    steps.push({
      dp: [...dp],
      current: i,
      description: `fib(${i}) = ${dp[i-1]} + ${dp[i-2]} = ${dp[i]}`,
      variables: { i, 'fib(i-1)': dp[i-1], 'fib(i-2)': dp[i-2], result: dp[i] },
      operations: { calculations },
      phase: `Computing (${i}/${n})`,
      insight: `Calculated fib(${i}) = ${dp[i]} in constant time using stored values. Store it for future use.`
    });
  }

  steps.push({
    dp: [...dp],
    current: n,
    description: `Fibonacci DP complete: fib(${n}) = ${dp[n]}`,
    variables: { n, result: dp[n] },
    operations: { calculations },
    phase: 'Complete',
    insight: `Computed fib(${n}) = ${dp[n]} with only ${calculations} calculations (vs O(2^n) for naive recursion). Time: O(n), Space: O(n). Much better!`
  });

  return steps;
};

export const generateCombinationSum4Steps = (nums, target) => {
  const steps = [];
  const dp = new Array(target + 1).fill(0);
  dp[0] = 1;
  steps.push({
    dpArray: [...dp], targetAmt: target, nums, currentTarget: 0, currentNum: -1,
    description: `Count combinations summing to ${target} using nums [${nums.join(', ')}].`,
    variables: { target, 'dp[0]': 1, 'nums': nums.join(', ') },
    operations: { comparisons: 0 },
    phase: 'Init',
    insight: 'dp[i] = number of ways to reach sum i. dp[0]=1 (empty combination). Order matters!'
  });
  for (let t = 1; t <= target; t++) {
    for (const num of nums) {
      if (t >= num) {
        dp[t] += dp[t - num];
        steps.push({
          dpArray: [...dp], targetAmt: target, nums, currentTarget: t, currentNum: num,
          description: `dp[${t}] += dp[${t}-${num}=dp[${t-num}]=${dp[t-num]}] → dp[${t}]=${dp[t]}`,
          variables: { [`dp[${t}]`]: dp[t], [`dp[${t-num}]`]: dp[t - num], num },
          operations: { comparisons: t * nums.length },
          phase: 'Fill',
          insight: `If we use ${num} last, remaining sum is ${t-num} with dp[${t-num}]=${dp[t-num]} ways.`
        });
      }
    }
  }
  steps.push({
    dpArray: [...dp], targetAmt: target, nums, currentTarget: target, currentNum: -1, found: true,
    description: `✓ Combinations summing to ${target}: ${dp[target]}`,
    variables: { 'answer': dp[target] },
    operations: { comparisons: target * nums.length },
    phase: 'Complete',
    insight: `dp[${target}]=${dp[target]}. Time: O(target × n).`
  });
  return steps;
};

export const generateHouseRobber2Steps = (houses) => {
  const steps = [];
  const n = houses.length;
  if (n === 0) return steps;
  if (n === 1) {
    steps.push({ houses, dp1: [houses[0]], dp2: [houses[0]], currentPass: 1, currentIndex: 0, result: houses[0],
      description: `Only one house. Rob it: ${houses[0]}`, variables: { result: houses[0] }, operations: { comparisons: 0 }, phase: 'Complete', found: true, insight: 'Single house — just take it.' });
    return steps;
  }
  steps.push({
    houses, dp1: [], dp2: [], currentPass: 0, currentIndex: -1, result: null,
    description: `Houses arranged in circle. Run House Robber twice: [0..${n-2}] and [1..${n-1}].`,
    variables: { 'house count': n, strategy: 'two passes' },
    operations: { comparisons: 0 },
    phase: 'Start',
    insight: 'Since houses form a circle, first and last are adjacent. Run DP twice excluding one end each time.'
  });
  // Pass 1: houses[0..n-2]
  const dp1 = new Array(n - 1).fill(0);
  const slice1 = houses.slice(0, n - 1);
  dp1[0] = slice1[0];
  steps.push({
    houses, dp1: [...dp1], dp2: [], currentPass: 1, currentIndex: 0, result: null,
    description: `Pass 1: house 0 only → dp[0] = ${slice1[0]}`,
    variables: { 'dp[0]': slice1[0], 'pass': '1 (skip last house)' },
    operations: { comparisons: 0 },
    phase: 'Pass 1',
    insight: 'Start DP on houses 0 to n-2.'
  });
  if (slice1.length > 1) dp1[1] = Math.max(slice1[0], slice1[1]);
  for (let i = 1; i < slice1.length; i++) {
    if (i === 1) dp1[1] = Math.max(slice1[0], slice1[1]);
    else dp1[i] = Math.max(dp1[i - 1], dp1[i - 2] + slice1[i]);
    steps.push({
      houses, dp1: [...dp1], dp2: [], currentPass: 1, currentIndex: i, result: null,
      description: `Pass 1, house ${i}: max(rob=${i >= 2 ? dp1[i-2] + '+'+ slice1[i] : slice1[i]}, skip=${dp1[i-1]}) = ${dp1[i]}`,
      variables: { [`dp[${i}]`]: dp1[i], 'rob this': i >= 2 ? dp1[i - 2] + slice1[i] : slice1[i], 'skip this': dp1[i - 1] },
      operations: { comparisons: i + 1 },
      phase: 'Pass 1',
      insight: `Best rob up to house ${i} = ${dp1[i]}`
    });
  }
  // Pass 2: houses[1..n-1]
  const slice2 = houses.slice(1);
  const dp2 = new Array(n - 1).fill(0);
  dp2[0] = slice2[0];
  steps.push({
    houses, dp1: [...dp1], dp2: [...dp2], currentPass: 2, currentIndex: 1, result: null,
    description: `Pass 2: house 1 only → dp[0] = ${slice2[0]}`,
    variables: { 'dp[0]': slice2[0], 'pass': '2 (skip first house)' },
    operations: { comparisons: slice1.length },
    phase: 'Pass 2',
    insight: 'Now run DP on houses 1 to n-1 (skipping house 0).'
  });
  for (let i = 1; i < slice2.length; i++) {
    if (i === 1) dp2[1] = Math.max(slice2[0], slice2[1]);
    else dp2[i] = Math.max(dp2[i - 1], dp2[i - 2] + slice2[i]);
    steps.push({
      houses, dp1: [...dp1], dp2: [...dp2], currentPass: 2, currentIndex: i + 1, result: null,
      description: `Pass 2, house ${i+1}: max(rob, skip) = ${dp2[i]}`,
      variables: { [`dp[${i}]`]: dp2[i] },
      operations: { comparisons: slice1.length + i + 1 },
      phase: 'Pass 2',
      insight: `Best rob up to house ${i+1} = ${dp2[i]}`
    });
  }
  const res = Math.max(dp1[dp1.length - 1], dp2[dp2.length - 1]);
  steps.push({
    houses, dp1, dp2, currentPass: 3, currentIndex: -1, result: res, found: true,
    description: `✓ max(Pass1=${dp1[dp1.length-1]}, Pass2=${dp2[dp2.length-1]}) = ${res}`,
    variables: { 'pass 1 result': dp1[dp1.length - 1], 'pass 2 result': dp2[dp2.length - 1], 'answer': res },
    operations: { comparisons: slice1.length + slice2.length },
    phase: 'Complete',
    insight: `Answer: ${res}. Time: O(n), Space: O(n).`
  });
  return steps;
};
