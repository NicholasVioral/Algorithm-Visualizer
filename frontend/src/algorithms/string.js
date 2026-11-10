// Step generators: String.
// Each takes the parsed input and returns the list of steps the player shows.

export const generateValidParenthesesSteps = (str) => {
  const steps = [{
    string: str,
    stack: [],
    currentIndex: -1,
    description: `Checking if "${str}" has valid parentheses`,
    variables: { 'string length': str.length, 'stack size': 0 },
    operations: { 'pushes': 0, 'pops': 0 },
    phase: 'Initialize',
    insight: 'Use a stack to match opening brackets with closing brackets. Push opening brackets, pop and match closing brackets.'
  }];

  const stack = [];
  const brackets = { '(': ')', '[': ']', '{': '}' };
  const closingBrackets = { ')': '(', ']': '[', '}': '{' };
  let pushes = 0, pops = 0;

  for (let i = 0; i < str.length; i++) {
    const char = str[i];

    if (char in brackets) {
      // Opening bracket
      stack.push(char);
      pushes++;

      steps.push({
        string: str,
        stack: [...stack],
        currentIndex: i,
        currentChar: char,
        action: 'push',
        description: `Push '${char}' onto stack`,
        variables: { 'current': char, 'stack size': stack.length },
        operations: { pushes, pops },
        phase: `Processing (${i + 1}/${str.length})`,
        insight: `Opening bracket '${char}' pushed. Waiting for matching '${brackets[char]}'`
      });
    } else if (char in closingBrackets) {
      // Closing bracket
      const expected = closingBrackets[char];

      if (stack.length === 0 || stack[stack.length - 1] !== expected) {
        // Invalid!
        steps.push({
          string: str,
          stack: [...stack],
          currentIndex: i,
          currentChar: char,
          action: 'invalid',
          valid: false,
          description: `✗ Invalid! '${char}' has no matching opening bracket`,
          variables: { 'current': char, 'expected': expected, 'stack top': stack.length > 0 ? stack[stack.length - 1] : 'empty' },
          operations: { pushes, pops },
          phase: 'Invalid',
          insight: `Cannot match '${char}'. Stack is ${stack.length === 0 ? 'empty' : `missing '${expected}'`}`
        });

        return steps;
      }

      const popped = stack.pop();
      pops++;

      steps.push({
        string: str,
        stack: [...stack],
        currentIndex: i,
        currentChar: char,
        action: 'pop',
        matched: popped,
        description: `Pop '${popped}' to match '${char}'`,
        variables: { 'current': char, 'matched': popped, 'stack size': stack.length },
        operations: { pushes, pops },
        phase: `Processing (${i + 1}/${str.length})`,
        insight: `Closing bracket '${char}' matched with opening bracket '${popped}'`
      });
    }
  }

  // Check if stack is empty
  const isValid = stack.length === 0;

  steps.push({
    string: str,
    stack: [...stack],
    currentIndex: -1,
    valid: isValid,
    description: isValid ? `✓ Valid! All brackets matched` : `✗ Invalid! ${stack.length} unmatched opening bracket(s)`,
    variables: { 'stack size': stack.length, 'valid': isValid ? 'YES' : 'NO' },
    operations: { pushes, pops },
    phase: isValid ? 'Valid' : 'Invalid',
    insight: isValid ?
      `All brackets properly matched. Time: O(n), Space: O(n)` :
      `Unmatched opening brackets remain: ${stack.join(', ')}`
  });

  return steps;
};

export const generateLongestSubstringSteps = (str) => {
  const steps = [{
    string: str,
    windowStart: 0,
    windowEnd: -1,
    charSet: new Set(),
    maxLength: 0,
    description: `Finding longest substring without repeating characters in "${str}"`,
    variables: { 'string length': str.length, 'max length': 0 },
    operations: { 'expansions': 0, 'contractions': 0 },
    phase: 'Initialize',
    insight: 'Use sliding window: expand right to include characters, contract left when duplicate found.'
  }];

  let left = 0;
  let maxLength = 0;
  let maxStart = 0;
  let maxEnd = -1;
  const charSet = new Set();
  let expansions = 0, contractions = 0;

  for (let right = 0; right < str.length; right++) {
    const char = str[right];
    expansions++;

    // Shrink window while duplicate exists
    while (charSet.has(char)) {
      const leftChar = str[left];
      charSet.delete(leftChar);
      contractions++;

      steps.push({
        string: str,
        windowStart: left,
        windowEnd: right - 1,
        currentIndex: right,
        charSet: new Set(charSet),
        maxLength,
        duplicate: char,
        action: 'contract',
        description: `Remove '${leftChar}' from window (duplicate '${char}' found)`,
        variables: {
          'window': `[${left}..${right - 1}]`,
          'removing': leftChar,
          'duplicate': char,
          'window size': right - left
        },
        operations: { expansions, contractions },
        phase: `Contracting`,
        insight: `Shrinking window from left to remove duplicate '${char}'`
      });

      left++;
    }

    // Add current character
    charSet.add(char);

    steps.push({
      string: str,
      windowStart: left,
      windowEnd: right,
      currentIndex: right,
      charSet: new Set(charSet),
      maxLength,
      action: 'expand',
      description: `Add '${char}' to window`,
      variables: {
        'window': `[${left}..${right}]`,
        'added': char,
        'window size': right - left + 1,
        'chars in window': Array.from(charSet).join(', ')
      },
      operations: { expansions, contractions },
      phase: `Expanding (${right + 1}/${str.length})`,
      insight: `Window now contains: ${str.substring(left, right + 1)}`
    });

    // Update max if current window is longer
    if (right - left + 1 > maxLength) {
      maxLength = right - left + 1;
      maxStart = left;
      maxEnd = right;

      steps.push({
        string: str,
        windowStart: left,
        windowEnd: right,
        currentIndex: right,
        charSet: new Set(charSet),
        maxLength,
        found: true,
        description: `✓ New max length: ${maxLength}`,
        variables: {
          'max length': maxLength,
          'substring': str.substring(left, right + 1)
        },
        operations: { expansions, contractions },
        phase: 'New Max',
        insight: `Longest substring so far: "${str.substring(left, right + 1)}"`
      });
    }
  }

  steps.push({
    string: str,
    windowStart: maxStart,
    windowEnd: maxEnd,
    currentIndex: -1,
    charSet: new Set(),
    maxLength,
    found: true,
    description: `Complete! Longest substring length = ${maxLength}`,
    variables: {
      'max length': maxLength,
      'substring': maxLength > 0 ? str.substring(maxStart, maxEnd + 1) : ''
    },
    operations: { expansions, contractions },
    phase: 'Complete',
    insight: `Longest substring: "${maxLength > 0 ? str.substring(maxStart, maxEnd + 1) : ''}". Time: O(n), Space: O(min(n,m))`
  });

  return steps;
};

export const generateValidAnagramSteps = (str1, str2) => {
  const steps = [{
    string1: str1,
    string2: str2,
    charCount: {},
    currentIndex: -1,
    description: `Checking if "${str1}" and "${str2}" are anagrams`,
    variables: { 'length 1': str1.length, 'length 2': str2.length },
    operations: { 'operations': 0 },
    phase: 'Initialize',
    insight: 'Anagrams have the same characters with the same frequencies. Use hash map to count.'
  }];

  if (str1.length !== str2.length) {
    steps.push({
      string1: str1,
      string2: str2,
      charCount: {},
      currentIndex: -1,
      valid: false,
      description: `✗ Different lengths! Not anagrams`,
      variables: { 'length 1': str1.length, 'length 2': str2.length },
      operations: { 'operations': 0 },
      phase: 'Invalid',
      insight: `Strings of different lengths cannot be anagrams`
    });
    return steps;
  }

  const charCount = {};
  let operations = 0;

  // Count characters in first string
  for (let i = 0; i < str1.length; i++) {
    const char = str1[i];
    charCount[char] = (charCount[char] || 0) + 1;
    operations++;

    steps.push({
      string1: str1,
      string2: str2,
      charCount: { ...charCount },
      currentIndex: i,
      phase1: true,
      description: `Count '${char}' in first string`,
      variables: {
        'character': char,
        'count': charCount[char]
      },
      operations: { operations },
      phase: `Counting String 1 (${i + 1}/${str1.length})`,
      insight: `Character '${char}' appears ${charCount[char]} time(s) so far`
    });
  }

  steps.push({
    string1: str1,
    string2: str2,
    charCount: { ...charCount },
    currentIndex: -1,
    description: `Character counts: ${JSON.stringify(charCount)}`,
    variables: { 'unique chars': Object.keys(charCount).length },
    operations: { operations },
    phase: 'Counted String 1',
    insight: `Finished counting first string`
  });

  // Decrement for second string
  for (let i = 0; i < str2.length; i++) {
    const char = str2[i];

    if (!charCount[char]) {
      steps.push({
        string1: str1,
        string2: str2,
        charCount: { ...charCount },
        currentIndex: i,
        phase2: true,
        valid: false,
        description: `✗ Character '${char}' not in first string`,
        variables: { 'character': char },
        operations: { operations },
        phase: 'Not Anagram',
        insight: `'${char}' appears in string2 but not in string1`
      });
      return steps;
    }

    charCount[char]--;
    operations++;

    if (charCount[char] === 0) {
      delete charCount[char];
    }

    steps.push({
      string1: str1,
      string2: str2,
      charCount: { ...charCount },
      currentIndex: i,
      phase2: true,
      description: `Decrement '${char}' count`,
      variables: {
        'character': char,
        'remaining': Object.keys(charCount).length
      },
      operations: { operations },
      phase: `Checking String 2 (${i + 1}/${str2.length})`,
      insight: `Matching '${char}' from string2 with string1`
    });

    if (charCount[char] < 0) {
      steps.push({
        string1: str1,
        string2: str2,
        charCount: { ...charCount },
        currentIndex: i,
        phase2: true,
        valid: false,
        description: `✗ Extra '${char}' in second string`,
        variables: { 'character': char },
        operations: { operations },
        phase: 'Not Anagram',
        insight: `'${char}' appears more in string2 than in string1`
      });
      return steps;
    }
  }

  const isValid = Object.keys(charCount).length === 0;

  steps.push({
    string1: str1,
    string2: str2,
    charCount: { ...charCount },
    currentIndex: -1,
    valid: isValid,
    description: isValid ? `✓ Valid anagram!` : `✗ Not an anagram`,
    variables: {
      'remaining chars': Object.keys(charCount).length,
      'is anagram': isValid ? 'YES' : 'NO'
    },
    operations: { operations },
    phase: isValid ? 'Valid Anagram' : 'Not Anagram',
    insight: isValid ?
      `All characters matched perfectly. Strings are anagrams.` :
      `Character counts don't match. Not anagrams.`
  });

  return steps;
};

export const generateValidPalindromeSteps = (str) => {
  // Clean string: remove non-alphanumeric and lowercase
  const cleaned = str.toLowerCase().replace(/[^a-z0-9]/g, '');

  const steps = [{
    original: str,
    cleaned,
    left: -1,
    right: -1,
    description: `Checking if "${str}" is a valid palindrome`,
    variables: { 'original length': str.length, 'cleaned length': cleaned.length },
    operations: { 'comparisons': 0 },
    phase: 'Initialize',
    insight: 'Remove non-alphanumeric characters, convert to lowercase, use two pointers'
  }];

  steps.push({
    original: str,
    cleaned,
    left: -1,
    right: -1,
    description: `Cleaned string: "${cleaned}"`,
    variables: { 'cleaned': cleaned },
    operations: { 'comparisons': 0 },
    phase: 'Cleaned',
    insight: `After removing special characters: "${cleaned}"`
  });

  let left = 0;
  let right = cleaned.length - 1;
  let comparisons = 0;

  while (left < right) {
    comparisons++;

    steps.push({
      original: str,
      cleaned,
      left,
      right,
      leftChar: cleaned[left],
      rightChar: cleaned[right],
      description: `Compare '${cleaned[left]}' vs '${cleaned[right]}'`,
      variables: {
        'left': left,
        'right': right,
        'left char': cleaned[left],
        'right char': cleaned[right],
        'match?': cleaned[left] === cleaned[right] ? 'YES' : 'NO'
      },
      operations: { comparisons },
      phase: `Comparing`,
      insight: `Pointers at positions ${left} and ${right}`
    });

    if (cleaned[left] !== cleaned[right]) {
      steps.push({
        original: str,
        cleaned,
        left,
        right,
        leftChar: cleaned[left],
        rightChar: cleaned[right],
        valid: false,
        description: `✗ Not a palindrome! '${cleaned[left]}' ≠ '${cleaned[right]}'`,
        variables: {
          'left char': cleaned[left],
          'right char': cleaned[right]
        },
        operations: { comparisons },
        phase: 'Not Palindrome',
        insight: `Characters don't match at positions ${left} and ${right}`
      });
      return steps;
    }

    steps.push({
      original: str,
      cleaned,
      left,
      right,
      leftChar: cleaned[left],
      rightChar: cleaned[right],
      matched: true,
      description: `✓ Match! Moving pointers inward`,
      variables: {
        'matched': `${cleaned[left]} = ${cleaned[right]}`
      },
      operations: { comparisons },
      phase: 'Matched',
      insight: `Characters match, move both pointers`
    });

    left++;
    right--;
  }

  steps.push({
    original: str,
    cleaned,
    left,
    right,
    valid: true,
    description: `✓ Valid palindrome!`,
    variables: {
      'comparisons': comparisons,
      'is palindrome': 'YES'
    },
    operations: { comparisons },
    phase: 'Valid Palindrome',
    insight: `All characters matched. "${str}" is a valid palindrome. Time: O(n), Space: O(1)`
  });

  return steps;
};

export const generateLongestPalindromeSteps = (str) => {
  const steps = [{
    string: str,
    center: -1,
    left: -1,
    right: -1,
    longestStart: -1,
    longestEnd: -1,
    longestLength: 0,
    description: `Finding longest palindromic substring in "${str}"`,
    variables: { 'string length': str.length },
    operations: { 'expansions': 0 },
    phase: 'Initialize',
    insight: 'Expand around each possible center. Check both odd-length (single center) and even-length (two centers) palindromes.'
  }];

  if (str.length === 0) {
    steps.push({
      string: '',
      center: -1,
      left: -1,
      right: -1,
      longestStart: -1,
      longestEnd: -1,
      longestLength: 0,
      description: 'Empty string',
      variables: {},
      operations: { 'expansions': 0 },
      phase: 'Complete',
      insight: 'Empty string has no palindromes'
    });
    return steps;
  }

  let longestStart = 0;
  let longestEnd = 0;
  let longestLength = 1;
  let expansions = 0;

  const expandAroundCenter = (left, right, isEven) => {
    const startLeft = left;

    steps.push({
      string: str,
      center: isEven ? -1 : left,
      left,
      right,
      longestStart,
      longestEnd,
      longestLength,
      description: isEven ?
        `Try even-length palindrome centered between '${str[left]}' and '${str[right]}'` :
        `Try odd-length palindrome centered at '${str[left]}'`,
      variables: {
        'center type': isEven ? 'even (two chars)' : 'odd (single char)',
        'left': left,
        'right': right
      },
      operations: { expansions },
      phase: 'New Center',
      insight: isEven ?
        `Check if characters at ${left} and ${right} match` :
        `Expand outward from center character '${str[left]}'`
    });

    while (left >= 0 && right < str.length && str[left] === str[right]) {
      expansions++;

      steps.push({
        string: str,
        center: isEven ? -1 : startLeft,
        left,
        right,
        longestStart,
        longestEnd,
        longestLength,
        expanding: true,
        match: true,
        description: `✓ Match! '${str[left]}' === '${str[right]}', expand outward`,
        variables: {
          'left char': str[left],
          'right char': str[right],
          'palindrome': str.substring(left, right + 1),
          'length': right - left + 1
        },
        operations: { expansions },
        phase: 'Expanding',
        insight: `Found palindrome "${str.substring(left, right + 1)}" of length ${right - left + 1}`
      });

      left--;
      right++;
    }

    // Revert to last valid palindrome
    left++;
    right--;

    if (left <= right) {
      const length = right - left + 1;

      if (length > longestLength) {
        longestLength = length;
        longestStart = left;
        longestEnd = right;

        steps.push({
          string: str,
          center: isEven ? -1 : startLeft,
          left,
          right,
          longestStart,
          longestEnd,
          longestLength,
          found: true,
          description: `✓ New longest! "${str.substring(left, right + 1)}" (length ${length})`,
          variables: {
            'palindrome': str.substring(left, right + 1),
            'length': length,
            'start': left,
            'end': right
          },
          operations: { expansions },
          phase: 'New Longest',
          insight: `Found longer palindrome: "${str.substring(left, right + 1)}"`
        });
      } else {
        steps.push({
          string: str,
          center: isEven ? -1 : startLeft,
          left,
          right,
          longestStart,
          longestEnd,
          longestLength,
          description: `Palindrome "${str.substring(left, right + 1)}" (length ${length}) not longer than current max`,
          variables: {
            'palindrome': str.substring(left, right + 1),
            'length': length,
            'current max': longestLength
          },
          operations: { expansions },
          phase: 'Not Longest',
          insight: `${length} ≤ ${longestLength}, current longest remains`
        });
      }
    }
  };

  // Try each possible center
  for (let i = 0; i < str.length; i++) {
    // Odd length palindromes (single character center)
    expandAroundCenter(i, i, false);

    // Even length palindromes (two character center)
    if (i < str.length - 1) {
      expandAroundCenter(i, i + 1, true);
    }
  }

  steps.push({
    string: str,
    center: -1,
    left: longestStart,
    right: longestEnd,
    longestStart,
    longestEnd,
    longestLength,
    found: true,
    description: `✓ Longest palindrome: "${str.substring(longestStart, longestEnd + 1)}"`,
    variables: {
      'result': str.substring(longestStart, longestEnd + 1),
      'length': longestLength,
      'start': longestStart,
      'end': longestEnd
    },
    operations: { expansions },
    phase: 'Complete',
    insight: `Found longest palindrome "${str.substring(longestStart, longestEnd + 1)}" with ${expansions} expansions. Time: O(n²), Space: O(1)`
  });

  return steps;
};

// ─── Group Anagrams ───────────────────────────────────────────────────────
export const generateGroupAnagramsSteps = (words) => {
  const steps = [];
  const map = {};
  steps.push({
    words, map: {}, currentIndex: -1,
    description: `Group anagrams from: [${words.join(', ')}]`,
    variables: { 'words count': words.length },
    operations: { processed: 0 },
    phase: 'Initialize',
    insight: 'Sort each word alphabetically to get its canonical key. Words with the same key are anagrams.'
  });
  for (let i = 0; i < words.length; i++) {
    const word = words[i];
    const key = word.split('').sort().join('');
    if (!map[key]) map[key] = [];
    map[key].push(word);
    steps.push({
      words, map: JSON.parse(JSON.stringify(map)), currentIndex: i, currentKey: key,
      description: `"${word}" sorts to "${key}" → group ["${map[key].join('", "')}"]`,
      variables: { word, 'sorted key': key, 'group size': map[key].length },
      operations: { processed: i + 1 },
      phase: `Processing (${i + 1}/${words.length})`,
      insight: `All words that sort to "${key}" are anagrams of each other.`
    });
  }
  const groups = Object.values(map);
  steps.push({
    words, map: JSON.parse(JSON.stringify(map)), currentIndex: -1, found: true,
    description: `✓ ${groups.length} group(s): ${groups.map(g => '[' + g.join(', ') + ']').join(' | ')}`,
    variables: { groups: groups.length },
    operations: { processed: words.length },
    phase: 'Complete',
    insight: `Grouped ${words.length} words into ${groups.length} anagram groups. Time: O(n·k·log k).`
  });
  return steps;
};

export const generateLongRepeatingSteps = (str, k) => {
  const steps = [];
  let left = 0, maxCount = 0, result = 0;
  const counts = {};
  steps.push({
    string: str, left: 0, right: -1, maxCount: 0, charCounts: {}, result: 0,
    description: `Find longest substring with at most ${k} replacements in "${str}".`,
    variables: { k, 'string length': str.length },
    operations: { comparisons: 0 },
    phase: 'Start',
    insight: 'Sliding window: window size - max char freq ≤ k means we can make it uniform with ≤ k replacements.'
  });
  for (let right = 0; right < str.length; right++) {
    const ch = str[right];
    counts[ch] = (counts[ch] || 0) + 1;
    maxCount = Math.max(maxCount, counts[ch]);
    const windowSize = right - left + 1;
    if (windowSize - maxCount > k) {
      counts[str[left]]--;
      left++;
    }
    result = Math.max(result, right - left + 1);
    steps.push({
      string: str, left, right, maxCount, charCounts: { ...counts }, result,
      description: `Window "${str.slice(left, right + 1)}" (size ${right-left+1}): max freq=${maxCount}, replacements needed=${right-left+1-maxCount}`,
      variables: { left, right, 'window': str.slice(left, right + 1), maxCount, k, result },
      operations: { comparisons: right + 1 },
      phase: windowSize - maxCount > k ? 'Shrink' : 'Expand',
      insight: windowSize - maxCount <= k
        ? `${right-left+1} - ${maxCount} = ${right-left+1-maxCount} ≤ ${k} → valid window!`
        : `Window too big: ${windowSize - maxCount} > ${k}. Shrink left.`
    });
  }
  steps.push({
    string: str, left, right: str.length - 1, maxCount, charCounts: counts, result, found: true,
    description: `✓ Longest valid window length: ${result}`,
    variables: { 'answer': result, k },
    operations: { comparisons: str.length },
    phase: 'Complete',
    insight: `Time: O(n). Sliding window with character frequency tracking.`
  });
  return steps;
};

export const generatePalindromicSubstringsSteps = (str) => {
  const steps = [];
  let count = 0;
  const found = [];
  steps.push({
    string: str, center: -1, left: -1, right: -1, count: 0, allPalindromes: [],
    description: `Count palindromic substrings in "${str}" by expanding around each center.`,
    variables: { 'string length': str.length, 'count': 0 },
    operations: { comparisons: 0 },
    insight: 'For each center (n odd centers + n-1 even centers), expand outward while chars match.'
  });
  let comps = 0;
  for (let c = 0; c < 2 * str.length - 1; c++) {
    let left = Math.floor(c / 2);
    let right = left + (c % 2);
    const centerDesc = c % 2 === 0 ? `char '${str[left]}'` : `between '${str[left]}' and '${str[right]}'`;
    while (left >= 0 && right < str.length && str[left] === str[right]) {
      comps++;
      count++;
      found.push(str.slice(left, right + 1));
      steps.push({
        string: str, center: c, left, right, count, allPalindromes: [...found],
        description: `"${str.slice(left, right + 1)}" is palindrome (center ${centerDesc}). Count = ${count}.`,
        variables: { left, right, 'substring': str.slice(left, right + 1), count },
        operations: { comparisons: comps },
        phase: 'Expand',
        insight: `str[${left}]='${str[left]}' === str[${right}]='${str[right]}' → valid palindrome!`
      });
      left--;
      right++;
    }
    if (left !== Math.floor(c / 2) - 1) {
      comps++;
      steps.push({
        string: str, center: c, left: left + 1, right: right - 1, count, allPalindromes: [...found],
        description: left < 0 || right >= str.length
          ? `Expansion stopped (boundary reached).`
          : `str[${left}]='${str[left]}' ≠ str[${right}]='${str[right]}' → stop expanding.`,
        variables: { left: left + 1, right: right - 1, count },
        operations: { comparisons: comps },
        phase: 'Stop',
        insight: 'Mismatch or boundary — move to next center.'
      });
    }
  }
  steps.push({
    string: str, center: -1, left: -1, right: -1, count, allPalindromes: found, found: true,
    description: `✓ Total palindromic substrings: ${count}`,
    variables: { count, 'all found': found.join(', ') },
    operations: { comparisons: comps },
    phase: 'Complete',
    insight: `Time: O(n²). Each expansion is O(n), done for O(n) centers.`
  });
  return steps;
};
