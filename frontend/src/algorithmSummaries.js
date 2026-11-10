// Title, description and complexity for every algorithm the setup screen can visualize.
// Keys must match the keys the step generators in AlgorithmVisualizer.jsx use.
export const algorithmSummaries = {
  bubble: {
    title: "Bubble Sort",
    description: "Bubble Sort repeatedly steps through the array, compares adjacent elements, and swaps them if they're in the wrong order. The algorithm continues passing through the array until no more swaps are needed. Larger elements 'bubble' to the end with each pass.",
    complexity: "Time: O(n²) | Space: O(1)",
  },
  merge: {
    title: "Merge Sort",
    description: "Merge Sort uses a divide-and-conquer approach. It recursively divides the array into halves until each subarray has one element, then merges these subarrays back together in sorted order. The merging process compares elements from each subarray and places them in the correct order.",
    complexity: "Time: O(n log n) | Space: O(n)",
  },
  quick: {
    title: "Quick Sort",
    description: "Quick Sort selects a 'pivot' element and partitions the array so that elements smaller than the pivot come before it and larger elements come after. It then recursively applies this process to the subarrays on either side of the pivot until the entire array is sorted.",
    complexity: "Time: O(n log n) avg, O(n²) worst | Space: O(log n)",
  },
  insertion: {
    title: "Insertion Sort",
    description: "Insertion Sort builds the sorted array one element at a time. It takes each element from the unsorted portion and inserts it into its correct position in the sorted portion by shifting larger elements to the right. This process continues until all elements are sorted.",
    complexity: "Time: O(n²) | Space: O(1)",
  },
  selection: {
    title: "Selection Sort",
    description: "Selection Sort divides the array into sorted and unsorted portions. It repeatedly finds the minimum element from the unsorted portion and swaps it with the first unsorted element, growing the sorted portion by one element each iteration.",
    complexity: "Time: O(n²) | Space: O(1)",
  },
  heap: {
    title: "Heap Sort",
    description: "Heap Sort first builds a max heap from the array, then repeatedly extracts the maximum element (root) and places it at the end of the array. After each extraction, it maintains the heap property by 'heapifying' the remaining elements.",
    complexity: "Time: O(n log n) | Space: O(1)",
  },
  binary: {
    title: "Binary Search",
    description: "Binary Search efficiently finds a target value in a sorted array by repeatedly dividing the search interval in half. It uses two pointers (left and right) to track the search space, calculates the middle position, and compares the middle element with the target. Based on the comparison, it eliminates half of the remaining elements.",
    complexity: "Time: O(log n) | Space: O(1)",
  },
  linear: {
    title: "Linear Search",
    description: "Linear Search sequentially checks each element in the array from start to finish until it finds the target value or reaches the end. It's simple but inefficient for large datasets, as it may need to check every element.",
    complexity: "Time: O(n) | Space: O(1)",
  },
  twosum: {
    title: "Two Sum",
    description: "Two Sum finds two numbers in an array that add up to a target value. It uses a hash map to store previously seen numbers and their indices. For each number, it calculates the complement (target - current) and checks if it exists in the map. This allows finding the pair in a single pass through the array.",
    complexity: "Time: O(n) | Space: O(n)",
  },
  maxsubarray: {
    title: "Maximum Subarray (Kadane's)",
    description: "Kadane's Algorithm finds the contiguous subarray with the maximum sum. At each position, it decides whether to extend the current subarray or start a new one by comparing the current element with the sum of current element plus previous sum. It tracks both the current sum and the global maximum.",
    complexity: "Time: O(n) | Space: O(1)",
  },
  validparentheses: {
    title: "Valid Parentheses",
    description: "Valid Parentheses checks if brackets are properly matched using a stack. When encountering an opening bracket, push it onto the stack. For closing brackets, check if the stack's top has the matching opening bracket and pop it. The string is valid if the stack is empty at the end.",
    complexity: "Time: O(n) | Space: O(n)",
  },
  longestsubstring: {
    title: "Longest Substring Without Repeating Characters",
    description: "This problem uses the sliding window technique with a hash set. Expand the window by moving the right pointer and add characters to the set. When a duplicate is found, shrink the window from the left until the duplicate is removed. Track the maximum window size throughout.",
    complexity: "Time: O(n) | Space: O(min(n, m)) where m is charset size",
  },
  coinchange: {
    title: "Coin Change",
    description: "Coin Change finds the minimum number of coins needed to make a target amount using dynamic programming. Build a DP array where dp[i] represents the minimum coins for amount i. For each amount, try all coin denominations and take the minimum of (dp[amount - coin] + 1).",
    complexity: "Time: O(amount × coins) | Space: O(amount)",
  },
  reverselist: {
    title: "Reverse Linked List",
    description: "Reverse Linked List iteratively reverses the direction of pointers in a singly linked list. Use three pointers: previous (initially null), current (head), and next. For each node, save the next node, reverse the current node's pointer to previous, then advance all three pointers.",
    complexity: "Time: O(n) | Space: O(1)",
  },
  mergeintervals: {
    title: "Merge Intervals",
    description: "Merge Intervals combines overlapping intervals by first sorting them by start time. Then iterate through sorted intervals: if the current interval overlaps with the last merged interval (current start ≤ last end), merge them by updating the end. Otherwise, add the current interval to the result.",
    complexity: "Time: O(n log n) | Space: O(n)",
  },
  productexceptself: {
    title: "Product of Array Except Self",
    description: "Product of Array Except Self calculates products without division using prefix and suffix products. First pass: build prefix products (product of all elements to the left). Second pass: build suffix products (product of all elements to the right) and multiply with prefix to get the final result.",
    complexity: "Time: O(n) | Space: O(1) excluding output array",
  },
  containsduplicate: {
    title: "Contains Duplicate",
    description: "Contains Duplicate checks if any value appears at least twice in the array using a hash set. Iterate through the array and check if each element exists in the set. If found, return true. Otherwise, add it to the set and continue. Return false if no duplicates found.",
    complexity: "Time: O(n) | Space: O(n)",
  },
  validanagram: {
    title: "Valid Anagram",
    description: "Valid Anagram checks if two strings are anagrams (contain same characters with same frequencies). Use a hash map to count character frequencies in the first string, then decrement for the second string. If all counts end at zero, they're anagrams.",
    complexity: "Time: O(n) | Space: O(1) - max 26 letters",
  },
  validpalindrome: {
    title: "Valid Palindrome",
    description: "Valid Palindrome uses two pointers starting from both ends of the string, moving inward. Skip non-alphanumeric characters and compare characters case-insensitively. If all characters match, it's a palindrome.",
    complexity: "Time: O(n) | Space: O(1)",
  },
  containermostwater: {
    title: "Container With Most Water",
    description: "Container With Most Water uses two pointers at both ends to find maximum area. Area = min(height[left], height[right]) × (right - left). Move the pointer with smaller height inward, as moving the taller one can't increase area. Track maximum area throughout.",
    complexity: "Time: O(n) | Space: O(1)",
  },
  threesum: {
    title: "3Sum",
    description: "3Sum finds all unique triplets that sum to zero. Sort the array first, then for each element, use two pointers to find pairs that sum to -element. Skip duplicates to ensure unique triplets. This combines sorting with two-pointer technique.",
    complexity: "Time: O(n²) | Space: O(1) excluding output",
  },
  houserobber: {
    title: "House Robber",
    description: "House Robber finds maximum money you can rob without robbing adjacent houses using dynamic programming. At each house, decide to rob it (add to previous non-adjacent) or skip it (keep previous max). The recurrence is: dp[i] = max(dp[i-1], dp[i-2] + nums[i]).",
    complexity: "Time: O(n) | Space: O(1) with optimization",
  },
  longestincreasing: {
    title: "Longest Increasing Subsequence",
    description: "Longest Increasing Subsequence (LIS) finds the length of the longest strictly increasing subsequence using dynamic programming. For each position, check all previous elements: if smaller, extend that subsequence. dp[i] = max(dp[j] + 1) for all j < i where arr[j] < arr[i].",
    complexity: "Time: O(n²) or O(n log n) | Space: O(n)",
  },
  uniquepaths: {
    title: "Unique Paths",
    description: "Unique Paths counts paths in a grid from top-left to bottom-right (only right/down moves) using dynamic programming. Each cell dp[i][j] = dp[i-1][j] + dp[i][j-1] (sum of paths from top and left). First row and column are all 1s (only one path to reach them).",
    complexity: "Time: O(m × n) | Space: O(m × n)",
  },
  jumpgame: {
    title: "Jump Game",
    description: "Jump Game determines if you can reach the last index using a greedy approach. Track the farthest position reachable. At each position, if reachable, update farthest with max(farthest, i + nums[i]). Return true if farthest reaches or exceeds the last index.",
    complexity: "Time: O(n) | Space: O(1)",
  },
  decodeways: {
    title: "Decode Ways",
    description: "Decode Ways counts ways to decode a string where 1='A', 2='B'...26='Z' using DP. dp[i] counts ways to decode up to position i. Add dp[i-1] if single digit valid (1-9), add dp[i-2] if two digits valid (10-26). Handle edge cases for '0'.",
    complexity: "Time: O(n) | Space: O(n) or O(1)",
  },
  wordbreak: {
    title: "Word Break",
    description: "Word Break determines if a string can be segmented into dictionary words using DP. dp[i] = true if string[0...i] can be segmented. For each position, check all possible words ending at that position. dp[i] = true if dp[i-len] is true and string[i-len...i] is in dictionary.",
    complexity: "Time: O(n² × m) | Space: O(n)",
  },
  maxproductsubarray: {
    title: "Maximum Product Subarray",
    description: "Maximum Product Subarray finds the contiguous subarray with the largest product. Track both max and min products (negative × negative = positive). At each element, consider: element alone, element × maxProduct, element × minProduct. Swap max/min if element is negative.",
    complexity: "Time: O(n) | Space: O(1)",
  },
  findminrotated: {
    title: "Find Minimum in Rotated Sorted Array",
    description: "Find Minimum in Rotated Sorted Array uses modified binary search. Compare mid with right: if mid > right, minimum is in right half; otherwise, minimum is in left half (including mid). The minimum is at the rotation point where arr[i] < arr[i-1].",
    complexity: "Time: O(log n) | Space: O(1)",
  },
  missingnumber: {
    title: "Missing Number",
    description: "Missing Number finds the missing number from 0 to n using mathematical formula or XOR. Math approach: sum(0 to n) - sum(array) = missing number. XOR approach: XOR all indices with all values; result is the missing number (a⊕a=0, order doesn't matter).",
    complexity: "Time: O(n) | Space: O(1)",
  },
  topkfrequent: {
    title: "Top K Frequent Elements",
    description: "Top K Frequent Elements finds the k most frequent elements using a hash map and bucket sort. Count frequencies with hash map, then use bucket sort where bucket[freq] contains all elements with that frequency. Traverse buckets from high to low frequency to get top k elements.",
    complexity: "Time: O(n) | Space: O(n)",
  },
  longestpalindrome: {
    title: "Longest Palindromic Substring",
    description: "Longest Palindromic Substring finds the longest palindrome by expanding around each center. For each position, expand outward while characters match. Check both odd-length palindromes (single center) and even-length palindromes (two centers). Track the longest palindrome found.",
    complexity: "Time: O(n²) | Space: O(1)",
  },
  detectcycle: {
    title: "Detect Cycle in Linked List",
    description: "Floyd's cycle detection uses two pointers — slow (moves 1 step) and fast (moves 2 steps). If there's a cycle, fast will eventually lap slow and they'll meet. If fast reaches null, there is no cycle. This is O(1) space and O(n) time.",
    complexity: "Time: O(n) | Space: O(1)",
  },
  mergetwolists: {
    title: "Merge Two Sorted Lists",
    description: "Merge two sorted linked lists by comparing the heads of each list and always picking the smaller value. Advance the pointer of whichever list provided the smaller value. When one list is exhausted, append the remainder of the other list.",
    complexity: "Time: O(m + n) | Space: O(1)",
  },
  lcs: {
    title: "Longest Common Subsequence",
    description: "LCS finds the longest subsequence common to two strings using a 2D DP table. dp[i][j] = length of LCS of first i characters of text1 and first j characters of text2. If characters match, dp[i][j] = dp[i-1][j-1] + 1. Otherwise, dp[i][j] = max(dp[i-1][j], dp[i][j-1]).",
    complexity: "Time: O(m × n) | Space: O(m × n)",
  },
  groupanagrams: {
    title: "Group Anagrams",
    description: "Group Anagrams clusters strings that are anagrams of each other by using a sorted version of each string as a hash map key. All strings that sort to the same key are anagrams and belong in the same group.",
    complexity: "Time: O(n × k log k) | Space: O(n × k)",
  },
  nonoverlapping: {
    title: "Non-overlapping Intervals",
    description: "Find the minimum number of intervals to remove so the rest don't overlap. Sort by end time (greedy). Greedily keep intervals that end earliest — when overlap is found, remove the interval with the later end (keep the one ending sooner to leave more room).",
    complexity: "Time: O(n log n) | Space: O(1)",
  },
  bfs: {
    title: "Breadth-First Search (BFS)",
    description: "BFS explores a graph level by level, visiting all neighbors of a node before moving to the next level. It uses a queue to track which nodes to visit next. Starting from the initial node, it marks nodes as visited, adds their unvisited neighbors to the queue, and continues until all reachable nodes are explored.",
    complexity: "Time: O(V + E) | Space: O(V)",
  },
  dfs: {
    title: "Depth-First Search (DFS)",
    description: "DFS explores a graph by going as deep as possible along each branch before backtracking. It uses a stack (or recursion) to track the path. Starting from the initial node, it marks nodes as visited, pushes unvisited neighbors onto the stack, and continues exploring until all reachable nodes are visited.",
    complexity: "Time: O(V + E) | Space: O(V)",
  },
  dijkstra: {
    title: "Dijkstra's Algorithm",
    description: "Dijkstra's algorithm finds the shortest path from a starting node to all other nodes in a weighted graph. It maintains a set of unvisited nodes and their tentative distances, always selecting the node with the smallest distance to visit next. It updates distances to neighbors and repeats until all nodes are visited.",
    complexity: "Time: O((V + E) log V) | Space: O(V)",
  },
  'bst-insert': {
    title: "Binary Search Tree - Insert",
    description: "BST Insert adds a new value to a binary search tree while maintaining the BST property: left children are smaller, right children are larger. Starting at the root, it compares the value with each node and traverses left or right accordingly until finding an empty spot to insert the new node.",
    complexity: "Time: O(log n) avg, O(n) worst | Space: O(1)",
  },
  'bst-search': {
    title: "Binary Search Tree - Search",
    description: "BST Search finds a value in a binary search tree by leveraging the BST property. Starting at the root, it compares the target with the current node. If the target is smaller, it searches the left subtree; if larger, the right subtree. This continues until the value is found or a null node is reached.",
    complexity: "Time: O(log n) avg, O(n) worst | Space: O(1)",
  },
  recursion: {
    title: "Recursion - Factorial",
    description: "This visualization shows how recursive function calls work using factorial as an example. Each function call is placed on the call stack, and when a base case is reached (n ≤ 1), the functions begin returning values. Each return pops a frame off the stack and passes the result back to the caller, demonstrating the unwinding of recursive calls.",
    complexity: "Time: O(n) | Space: O(n) for call stack",
  },
  fibonacci: {
    title: "Fibonacci - Recursion",
    description: "The recursive Fibonacci shows how fib(n) = fib(n-1) + fib(n-2) creates a tree of function calls. Each call branches into two more calls until reaching base cases (n=0 or n=1). This visualization demonstrates the exponential growth of recursive calls and why simple recursion is inefficient for Fibonacci.",
    complexity: "Time: O(2ⁿ) | Space: O(n) for call stack",
  },
  'fibonacci-dp': {
    title: "Fibonacci - Dynamic Programming",
    description: "Dynamic Programming Fibonacci builds up the solution from the bottom up, storing previously calculated values in a table (memoization). Instead of recalculating fib(n-1) and fib(n-2) multiple times, it stores each result once and reuses it, reducing exponential time to linear time.",
    complexity: "Time: O(n) | Space: O(n)",
  },
  'tower-hanoi': {
    title: "Tower of Hanoi",
    description: "Tower of Hanoi is a classic recursion problem with three pegs and n disks. The goal is to move all disks from the source peg to the destination peg, using the auxiliary peg, while never placing a larger disk on a smaller one. The recursive solution moves n-1 disks to auxiliary, moves the largest disk to destination, then moves n-1 disks from auxiliary to destination.",
    complexity: "Time: O(2ⁿ) | Space: O(n) for call stack",
  },
  besttimestock: {
    title: "Best Time to Buy and Sell Stock",
    description: "Find the maximum profit from buying and selling stock once. Track the minimum price seen so far and calculate profit at each price. The maximum profit is the largest difference between current price and minimum price seen before it.",
    complexity: "Time: O(n) | Space: O(1)",
  },
  combinationsumiv: {
    title: "Combination Sum IV",
    description: "Combination Sum IV counts the ordered ways to pick numbers (with reuse) that add up to a target. Build a DP array where dp[t] is the number of ways to reach total t: dp[0] = 1, and for each total, add dp[t - num] for every num that fits.",
    complexity: "Time: O(target × n) | Space: O(target)",
  },
  houserobber2: {
    title: "House Robber II",
    description: "House Robber II arranges the houses in a circle, so the first and last house are neighbors. Run the regular House Robber DP twice, once skipping the first house and once skipping the last, and take the better result.",
    complexity: "Time: O(n) | Space: O(1)",
  },
  insertinterval: {
    title: "Insert Interval",
    description: "Insert Interval adds a new interval into a sorted list of non-overlapping intervals. Copy intervals that end before the new one, merge every interval that overlaps it into a single combined interval, then copy the intervals that start after it.",
    complexity: "Time: O(n) | Space: O(n)",
  },
  longestconsecutive: {
    title: "Longest Consecutive Sequence",
    description: "Longest Consecutive Sequence puts every number in a hash set, then only starts counting from numbers that have no left neighbor (num - 1 is missing). From each start, count upward while the next number exists. Each number is visited at most twice.",
    complexity: "Time: O(n) | Space: O(n)",
  },
  longrepeating: {
    title: "Longest Repeating Character Replacement",
    description: "This problem uses a sliding window that tracks the most frequent character inside it. The window is valid while (window length - top frequency) ≤ k, meaning at most k replacements turn it into one repeated letter. Expand right; shrink from the left when it becomes invalid.",
    complexity: "Time: O(n) | Space: O(1) for a fixed alphabet",
  },
  meetingrooms: {
    title: "Meeting Rooms",
    description: "Meeting Rooms checks whether one person can attend every meeting. Sort the meetings by start time and look at each neighboring pair: if a meeting starts before the previous one ends, there is a conflict.",
    complexity: "Time: O(n log n) | Space: O(1)",
  },
  meetingroomsii: {
    title: "Meeting Rooms II",
    description: "Meeting Rooms II finds the minimum number of rooms needed. Sort meetings by start time and keep the end times of meetings in progress. When a meeting starts after the earliest end time, reuse that room; otherwise open a new one. The peak count is the answer.",
    complexity: "Time: O(n log n) | Space: O(n)",
  },
  mergeklists: {
    title: "Merge K Sorted Lists",
    description: "Merge K Sorted Lists repeatedly takes the smallest head among all lists and appends it to the result, then advances that list. A min-heap of list heads makes picking the smallest head O(log k).",
    complexity: "Time: O(N log k) | Space: O(k)",
  },
  palindromicsubstrings: {
    title: "Palindromic Substrings",
    description: "Palindromic Substrings counts every substring that reads the same both ways. Expand around each possible center (each character for odd lengths, each gap for even lengths) and count one palindrome for every successful expansion.",
    complexity: "Time: O(n²) | Space: O(1)",
  },
  removenth: {
    title: "Remove Nth Node From End",
    description: "Remove Nth Node From End uses two pointers. Move the fast pointer n steps ahead, then move both pointers together until fast reaches the end. The slow pointer is now just before the node to remove, so skip over it.",
    complexity: "Time: O(n) | Space: O(1)",
  },
  reorderlist: {
    title: "Reorder List",
    description: "Reorder List rearranges L0 → L1 → … → Ln into L0 → Ln → L1 → Ln-1 → …. Find the middle with slow/fast pointers, reverse the second half, then weave the two halves together one node at a time.",
    complexity: "Time: O(n) | Space: O(1)",
  },
};
