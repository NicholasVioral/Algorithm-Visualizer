// Stress-test corpus for the algorithm detectors.
// Each entry: id, name, category, fns (function names to anonymize), lang, code,
// and the acceptable keys for each detector:
//   A = src/codeAnalyzer.js      (Code Explainer)
//   D = src/algorithmDetector.jsx (Visualizer)
// null means "not in that detector's catalog" (correct answer is no match).
// An array means any of those keys is accepted.

const E = (id, name, category, fns, A, D, code, lang = 'py') => ({
  id, name, category, fns: [].concat(fns || []), A, D, code, lang,
});

export const CORPUS = [
  // ================= SORTING =================
  E('bubble', 'Bubble Sort', 'Sorting', 'bubble_sort', 'bubble', 'bubble', `def bubble_sort(arr):
    n = len(arr)
    for i in range(n):
        swapped = False
        for j in range(0, n - i - 1):
            if arr[j] > arr[j + 1]:
                arr[j], arr[j + 1] = arr[j + 1], arr[j]
                swapped = True
        if not swapped:
            break
    return arr`),
  E('insertion', 'Insertion Sort', 'Sorting', 'insertion_sort', 'insertion', 'insertion', `def insertion_sort(arr):
    for i in range(1, len(arr)):
        key = arr[i]
        j = i - 1
        while j >= 0 and arr[j] > key:
            arr[j + 1] = arr[j]
            j -= 1
        arr[j + 1] = key
    return arr`),
  E('selection', 'Selection Sort', 'Sorting', 'selection_sort', 'selection', 'selection', `def selection_sort(arr):
    n = len(arr)
    for i in range(n):
        min_idx = i
        for j in range(i + 1, n):
            if arr[j] < arr[min_idx]:
                min_idx = j
        arr[i], arr[min_idx] = arr[min_idx], arr[i]
    return arr`),
  E('merge', 'Merge Sort', 'Sorting', 'merge_sort', 'merge', 'merge', `def merge_sort(arr):
    if len(arr) <= 1:
        return arr
    mid = len(arr) // 2
    left = merge_sort(arr[:mid])
    right = merge_sort(arr[mid:])
    out = []
    i = j = 0
    while i < len(left) and j < len(right):
        if left[i] <= right[j]:
            out.append(left[i]); i += 1
        else:
            out.append(right[j]); j += 1
    out.extend(left[i:])
    out.extend(right[j:])
    return out`),
  E('quick', 'Quick Sort (Lomuto)', 'Sorting', ['quick_sort', 'partition'], 'quick', 'quick', `def quick_sort(a, lo, hi):
    if lo < hi:
        p = partition(a, lo, hi)
        quick_sort(a, lo, p - 1)
        quick_sort(a, p + 1, hi)

def partition(a, lo, hi):
    pivot = a[hi]
    i = lo - 1
    for j in range(lo, hi):
        if a[j] <= pivot:
            i += 1
            a[i], a[j] = a[j], a[i]
    a[i + 1], a[hi] = a[hi], a[i + 1]
    return i + 1`),
  E('quick-functional', 'Quick Sort (list comprehension)', 'Sorting', 'qsort', 'quick', 'quick', `def qsort(xs):
    if len(xs) <= 1:
        return xs
    p = xs[len(xs) // 2]
    less = [x for x in xs if x < p]
    equal = [x for x in xs if x == p]
    more = [x for x in xs if x > p]
    return qsort(less) + equal + qsort(more)`),
  E('heap', 'Heap Sort', 'Sorting', ['heap_sort', 'heapify'], 'heap', 'heap', `def heapify(arr, n, i):
    largest = i
    l = 2 * i + 1
    r = 2 * i + 2
    if l < n and arr[l] > arr[largest]:
        largest = l
    if r < n and arr[r] > arr[largest]:
        largest = r
    if largest != i:
        arr[i], arr[largest] = arr[largest], arr[i]
        heapify(arr, n, largest)

def heap_sort(arr):
    n = len(arr)
    for i in range(n // 2 - 1, -1, -1):
        heapify(arr, n, i)
    for i in range(n - 1, 0, -1):
        arr[0], arr[i] = arr[i], arr[0]
        heapify(arr, i, 0)
    return arr`),
  E('counting', 'Counting Sort', 'Sorting', 'counting_sort', null, null, `def counting_sort(arr):
    if not arr:
        return arr
    hi = max(arr)
    count = [0] * (hi + 1)
    for x in arr:
        count[x] += 1
    out = []
    for v, c in enumerate(count):
        out.extend([v] * c)
    return out`),
  E('radix', 'Radix Sort (LSD)', 'Sorting', 'radix_sort', null, null, `def radix_sort(arr):
    exp = 1
    m = max(arr)
    while m // exp > 0:
        buckets = [[] for _ in range(10)]
        for x in arr:
            buckets[(x // exp) % 10].append(x)
        arr = [x for b in buckets for x in b]
        exp *= 10
    return arr`),
  E('bucket', 'Bucket Sort', 'Sorting', 'bucket_sort', null, null, `def bucket_sort(arr, k=10):
    buckets = [[] for _ in range(k)]
    for x in arr:
        buckets[min(int(x * k), k - 1)].append(x)
    for b in buckets:
        b.sort()
    return [x for b in buckets for x in b]`),
  E('shell', 'Shell Sort', 'Sorting', 'shell_sort', null, null, `def shell_sort(arr):
    gap = len(arr) // 2
    while gap > 0:
        for i in range(gap, len(arr)):
            tmp = arr[i]
            j = i
            while j >= gap and arr[j - gap] > tmp:
                arr[j] = arr[j - gap]
                j -= gap
            arr[j] = tmp
        gap //= 2
    return arr`),
  E('cocktail', 'Cocktail Shaker Sort', 'Sorting', 'cocktail_sort', null, null, `def cocktail_sort(a):
    start, end = 0, len(a) - 1
    swapped = True
    while swapped:
        swapped = False
        for i in range(start, end):
            if a[i] > a[i + 1]:
                a[i], a[i + 1] = a[i + 1], a[i]
                swapped = True
        end -= 1
        for i in range(end, start, -1):
            if a[i - 1] > a[i]:
                a[i - 1], a[i] = a[i], a[i - 1]
                swapped = True
        start += 1
    return a`),
  E('gnome', 'Gnome Sort', 'Sorting', 'gnome_sort', null, null, `def gnome_sort(a):
    i = 0
    while i < len(a):
        if i == 0 or a[i - 1] <= a[i]:
            i += 1
        else:
            a[i], a[i - 1] = a[i - 1], a[i]
            i -= 1
    return a`),
  E('comb', 'Comb Sort', 'Sorting', 'comb_sort', null, null, `def comb_sort(a):
    gap = len(a)
    done = False
    while not done:
        gap = max(1, int(gap / 1.3))
        done = gap == 1
        for i in range(len(a) - gap):
            if a[i] > a[i + gap]:
                a[i], a[i + gap] = a[i + gap], a[i]
                done = False
    return a`),
  E('cycle-sort', 'Cycle Sort', 'Sorting', 'cycle_sort', null, null, `def cycle_sort(a):
    for start in range(len(a) - 1):
        item = a[start]
        pos = start
        for i in range(start + 1, len(a)):
            if a[i] < item:
                pos += 1
        if pos == start:
            continue
        while item == a[pos]:
            pos += 1
        a[pos], item = item, a[pos]
        while pos != start:
            pos = start
            for i in range(start + 1, len(a)):
                if a[i] < item:
                    pos += 1
            while item == a[pos]:
                pos += 1
            a[pos], item = item, a[pos]
    return a`),
  E('pancake', 'Pancake Sort', 'Sorting', 'pancake_sort', null, null, `def pancake_sort(a):
    for size in range(len(a), 1, -1):
        mi = a.index(max(a[:size]))
        a[:mi + 1] = reversed(a[:mi + 1])
        a[:size] = reversed(a[:size])
    return a`),
  E('bogo', 'Bogo Sort', 'Sorting', 'bogo_sort', null, null, `import random
def bogo_sort(a):
    while any(a[i] > a[i + 1] for i in range(len(a) - 1)):
        random.shuffle(a)
    return a`),
  E('odd-even', 'Odd-Even (Brick) Sort', 'Sorting', 'odd_even_sort', null, null, `def odd_even_sort(a):
    done = False
    while not done:
        done = True
        for start in (1, 0):
            for i in range(start, len(a) - 1, 2):
                if a[i] > a[i + 1]:
                    a[i], a[i + 1] = a[i + 1], a[i]
                    done = False
    return a`),
  E('stooge', 'Stooge Sort', 'Sorting', 'stooge_sort', null, null, `def stooge_sort(a, l, h):
    if a[l] > a[h]:
        a[l], a[h] = a[h], a[l]
    if h - l + 1 > 2:
        t = (h - l + 1) // 3
        stooge_sort(a, l, h - t)
        stooge_sort(a, l + t, h)
        stooge_sort(a, l, h - t)
    return a`),
  E('quickselect', 'Quickselect (k-th smallest)', 'Sorting', 'quickselect', null, null, `import random
def quickselect(nums, k):
    pivot = random.choice(nums)
    lows = [x for x in nums if x < pivot]
    highs = [x for x in nums if x > pivot]
    pivots = [x for x in nums if x == pivot]
    if k < len(lows):
        return quickselect(lows, k)
    if k < len(lows) + len(pivots):
        return pivot
    return quickselect(highs, k - len(lows) - len(pivots))`),

  // ================= SEARCHING =================
  E('binary', 'Binary Search', 'Searching', 'binary_search', 'binary', 'binary', `def binary_search(nums, target):
    lo, hi = 0, len(nums) - 1
    while lo <= hi:
        mid = (lo + hi) // 2
        if nums[mid] == target:
            return mid
        elif nums[mid] < target:
            lo = mid + 1
        else:
            hi = mid - 1
    return -1`),
  E('binary-recursive', 'Binary Search (recursive)', 'Searching', 'bsearch', 'binary', 'binary', `def bsearch(a, x, l, r):
    if l > r:
        return -1
    m = l + (r - l) // 2
    if a[m] == x:
        return m
    if a[m] < x:
        return bsearch(a, x, m + 1, r)
    return bsearch(a, x, l, m - 1)`),
  E('linear', 'Linear Search', 'Searching', 'linear_search', 'linear', 'linear', `def linear_search(arr, target):
    for i in range(len(arr)):
        if arr[i] == target:
            return i
    return -1`),
  E('jump-search', 'Jump Search', 'Searching', 'jump_search', null, null, `import math
def jump_search(arr, x):
    n = len(arr)
    step = int(math.sqrt(n))
    prev = 0
    while arr[min(step, n) - 1] < x:
        prev = step
        step += int(math.sqrt(n))
        if prev >= n:
            return -1
    for i in range(prev, min(step, n)):
        if arr[i] == x:
            return i
    return -1`),
  E('interpolation', 'Interpolation Search', 'Searching', 'interpolation_search', null, null, `def interpolation_search(a, x):
    lo, hi = 0, len(a) - 1
    while lo <= hi and a[lo] <= x <= a[hi]:
        if a[hi] == a[lo]:
            return lo if a[lo] == x else -1
        pos = lo + (x - a[lo]) * (hi - lo) // (a[hi] - a[lo])
        if a[pos] == x:
            return pos
        if a[pos] < x:
            lo = pos + 1
        else:
            hi = pos - 1
    return -1`),
  E('exponential-search', 'Exponential Search', 'Searching', 'exponential_search', ['binary'], ['binary'], `def exponential_search(a, x):
    if a[0] == x:
        return 0
    i = 1
    while i < len(a) and a[i] <= x:
        i *= 2
    lo, hi = i // 2, min(i, len(a) - 1)
    while lo <= hi:
        mid = (lo + hi) // 2
        if a[mid] == x:
            return mid
        if a[mid] < x:
            lo = mid + 1
        else:
            hi = mid - 1
    return -1`),
  E('ternary-search', 'Ternary Search', 'Searching', 'ternary_search', null, null, `def ternary_search(a, x):
    l, r = 0, len(a) - 1
    while l <= r:
        m1 = l + (r - l) // 3
        m2 = r - (r - l) // 3
        if a[m1] == x:
            return m1
        if a[m2] == x:
            return m2
        if x < a[m1]:
            r = m1 - 1
        elif x > a[m2]:
            l = m2 + 1
        else:
            l, r = m1 + 1, m2 - 1
    return -1`),
  E('lower-bound', 'Lower Bound (bisect_left)', 'Searching', 'lower_bound', 'binary', 'binary', `def lower_bound(a, x):
    lo, hi = 0, len(a)
    while lo < hi:
        mid = (lo + hi) // 2
        if a[mid] < x:
            lo = mid + 1
        else:
            hi = mid
    return lo`),
  E('search-rotated', 'Search in Rotated Sorted Array', 'Searching', 'search', 'binary', 'binary', `def search(nums, target):
    l, r = 0, len(nums) - 1
    while l <= r:
        mid = (l + r) // 2
        if nums[mid] == target:
            return mid
        if nums[l] <= nums[mid]:
            if nums[l] <= target < nums[mid]:
                r = mid - 1
            else:
                l = mid + 1
        else:
            if nums[mid] < target <= nums[r]:
                l = mid + 1
            else:
                r = mid - 1
    return -1`),
  E('find-min-rotated', 'Find Minimum in Rotated Sorted Array', 'Searching', 'findMin', 'binary', 'binary', `def findMin(nums):
    l, r = 0, len(nums) - 1
    while l < r:
        m = (l + r) // 2
        if nums[m] > nums[r]:
            l = m + 1
        else:
            r = m
    return nums[l]`),
  E('peak-element', 'Find Peak Element', 'Searching', 'findPeakElement', 'binary', 'binary', `def findPeakElement(nums):
    lo, hi = 0, len(nums) - 1
    while lo < hi:
        mid = (lo + hi) // 2
        if nums[mid] < nums[mid + 1]:
            lo = mid + 1
        else:
            hi = mid
    return lo`),
  E('int-sqrt', 'Integer Square Root (binary search)', 'Searching', 'mySqrt', 'binary', 'binary', `def mySqrt(x):
    lo, hi = 0, x
    ans = 0
    while lo <= hi:
        mid = (lo + hi) // 2
        if mid * mid <= x:
            ans = mid
            lo = mid + 1
        else:
            hi = mid - 1
    return ans`),

  // ================= GRAPHS =================
  E('bfs', 'Breadth-First Search', 'Graphs', 'bfs', 'bfs', 'bfs', `from collections import deque
def bfs(graph, start):
    visited = {start}
    queue = deque([start])
    order = []
    while queue:
        node = queue.popleft()
        order.append(node)
        for nb in graph[node]:
            if nb not in visited:
                visited.add(nb)
                queue.append(nb)
    return order`),
  E('dfs', 'Depth-First Search (recursive)', 'Graphs', 'dfs', 'dfs', 'dfs', `def dfs(graph, node, visited=None):
    if visited is None:
        visited = set()
    visited.add(node)
    for nb in graph[node]:
        if nb not in visited:
            dfs(graph, nb, visited)
    return visited`),
  E('dfs-iterative', 'Depth-First Search (iterative)', 'Graphs', 'traverse', 'dfs', 'dfs', `def traverse(graph, start):
    seen = set()
    stack = [start]
    while stack:
        node = stack.pop()
        if node in seen:
            continue
        seen.add(node)
        for nb in graph[node]:
            stack.append(nb)
    return seen`),
  E('dijkstra', "Dijkstra's Shortest Path", 'Graphs', 'dijkstra', 'dijkstra', 'dijkstra', `import heapq
def dijkstra(graph, src):
    dist = {src: 0}
    pq = [(0, src)]
    while pq:
        d, u = heapq.heappop(pq)
        if d > dist.get(u, float('inf')):
            continue
        for v, w in graph[u]:
            nd = d + w
            if nd < dist.get(v, float('inf')):
                dist[v] = nd
                heapq.heappush(pq, (nd, v))
    return dist`),
  E('bellman-ford', 'Bellman-Ford', 'Graphs', 'bellman_ford', null, 'bellmanford', `def bellman_ford(n, edges, src):
    dist = [float('inf')] * n
    dist[src] = 0
    for _ in range(n - 1):
        for u, v, w in edges:
            if dist[u] + w < dist[v]:
                dist[v] = dist[u] + w
    for u, v, w in edges:
        if dist[u] + w < dist[v]:
            raise ValueError("negative cycle")
    return dist`),
  E('floyd-warshall', 'Floyd-Warshall', 'Graphs', 'floyd_warshall', null, null, `def floyd_warshall(dist):
    n = len(dist)
    for k in range(n):
        for i in range(n):
            for j in range(n):
                if dist[i][k] + dist[k][j] < dist[i][j]:
                    dist[i][j] = dist[i][k] + dist[k][j]
    return dist`),
  E('prim', "Prim's MST", 'Graphs', 'prim', null, null, `import heapq
def prim(graph, start):
    visited = set()
    heap = [(0, start)]
    total = 0
    while heap:
        w, u = heapq.heappop(heap)
        if u in visited:
            continue
        visited.add(u)
        total += w
        for v, wt in graph[u]:
            if v not in visited:
                heapq.heappush(heap, (wt, v))
    return total`),
  E('kruskal', "Kruskal's MST", 'Graphs', ['kruskal', 'find'], null, ['union-find'], `def kruskal(n, edges):
    parent = list(range(n))
    def find(x):
        while parent[x] != x:
            parent[x] = parent[parent[x]]
            x = parent[x]
        return x
    total = 0
    for w, u, v in sorted(edges):
        ru, rv = find(u), find(v)
        if ru != rv:
            parent[ru] = rv
            total += w
    return total`),
  E('union-find', 'Union-Find (Disjoint Set)', 'Graphs', [], null, 'union-find', `class DSU:
    def __init__(self, n):
        self.parent = list(range(n))
        self.rank = [0] * n
    def find(self, x):
        if self.parent[x] != x:
            self.parent[x] = self.find(self.parent[x])
        return self.parent[x]
    def union(self, a, b):
        ra, rb = self.find(a), self.find(b)
        if ra == rb:
            return False
        if self.rank[ra] < self.rank[rb]:
            ra, rb = rb, ra
        self.parent[rb] = ra
        if self.rank[ra] == self.rank[rb]:
            self.rank[ra] += 1
        return True`),
  E('topo-kahn', "Topological Sort (Kahn's)", 'Graphs', 'topo_sort', ['course-schedule'], 'topological-sort', `from collections import deque
def topo_sort(n, edges):
    adj = [[] for _ in range(n)]
    indeg = [0] * n
    for u, v in edges:
        adj[u].append(v)
        indeg[v] += 1
    q = deque(i for i in range(n) if indeg[i] == 0)
    order = []
    while q:
        u = q.popleft()
        order.append(u)
        for v in adj[u]:
            indeg[v] -= 1
            if indeg[v] == 0:
                q.append(v)
    return order`),
  E('topo-dfs', 'Topological Sort (DFS)', 'Graphs', ['topo_order', 'visit'], ['course-schedule', 'dfs'], ['topological-sort', 'dfs'], `def topo_order(graph):
    seen = set()
    out = []
    def visit(u):
        seen.add(u)
        for v in graph[u]:
            if v not in seen:
                visit(v)
        out.append(u)
    for u in graph:
        if u not in seen:
            visit(u)
    return out[::-1]`),
  E('course-schedule', 'Course Schedule', 'Graphs', 'canFinish', 'course-schedule', ['topological-sort'], `from collections import defaultdict, deque
def canFinish(numCourses, prerequisites):
    graph = defaultdict(list)
    indegree = [0] * numCourses
    for a, b in prerequisites:
        graph[b].append(a)
        indegree[a] += 1
    q = deque([i for i in range(numCourses) if indegree[i] == 0])
    taken = 0
    while q:
        c = q.popleft()
        taken += 1
        for nxt in graph[c]:
            indegree[nxt] -= 1
            if indegree[nxt] == 0:
                q.append(nxt)
    return taken == numCourses`),
  E('number-of-islands', 'Number of Islands', 'Graphs', ['numIslands', 'sink'], 'number-of-islands', ['dfs', 'bfs'], `def numIslands(grid):
    rows, cols = len(grid), len(grid[0])
    def sink(r, c):
        if r < 0 or c < 0 or r >= rows or c >= cols or grid[r][c] != '1':
            return
        grid[r][c] = '0'
        sink(r + 1, c); sink(r - 1, c); sink(r, c + 1); sink(r, c - 1)
    count = 0
    for r in range(rows):
        for c in range(cols):
            if grid[r][c] == '1':
                count += 1
                sink(r, c)
    return count`),
  E('clone-graph', 'Clone Graph', 'Graphs', 'cloneGraph', 'clone-graph', ['dfs', 'bfs'], `def cloneGraph(node):
    if not node:
        return None
    copies = {}
    def copy(n):
        if n in copies:
            return copies[n]
        c = Node(n.val)
        copies[n] = c
        for nb in n.neighbors:
            c.neighbors.append(copy(nb))
        return c
    return copy(node)`),
  E('flood-fill', 'Flood Fill', 'Graphs', ['floodFill', 'fill'], ['dfs', 'number-of-islands'], 'dfs', `def floodFill(image, sr, sc, color):
    old = image[sr][sc]
    if old == color:
        return image
    def fill(r, c):
        if r < 0 or c < 0 or r >= len(image) or c >= len(image[0]):
            return
        if image[r][c] != old:
            return
        image[r][c] = color
        fill(r + 1, c); fill(r - 1, c); fill(r, c + 1); fill(r, c - 1)
    fill(sr, sc)
    return image`),
  E('rotting-oranges', 'Rotting Oranges (multi-source BFS)', 'Graphs', 'orangesRotting', 'bfs', 'bfs', `from collections import deque
def orangesRotting(grid):
    q = deque()
    fresh = 0
    for r in range(len(grid)):
        for c in range(len(grid[0])):
            if grid[r][c] == 2:
                q.append((r, c))
            elif grid[r][c] == 1:
                fresh += 1
    minutes = 0
    while q and fresh:
        for _ in range(len(q)):
            r, c = q.popleft()
            for dr, dc in ((1,0),(-1,0),(0,1),(0,-1)):
                nr, nc = r + dr, c + dc
                if 0 <= nr < len(grid) and 0 <= nc < len(grid[0]) and grid[nr][nc] == 1:
                    grid[nr][nc] = 2
                    fresh -= 1
                    q.append((nr, nc))
        minutes += 1
    return minutes if fresh == 0 else -1`),
  E('word-ladder', 'Word Ladder', 'Graphs', 'ladderLength', 'bfs', 'bfs', `from collections import deque
def ladderLength(beginWord, endWord, wordList):
    words = set(wordList)
    q = deque([(beginWord, 1)])
    while q:
        w, steps = q.popleft()
        if w == endWord:
            return steps
        for i in range(len(w)):
            for ch in 'abcdefghijklmnopqrstuvwxyz':
                nw = w[:i] + ch + w[i + 1:]
                if nw in words:
                    words.remove(nw)
                    q.append((nw, steps + 1))
    return 0`),
  E('a-star', 'A* Search (grid)', 'Graphs', 'astar', null, null, `import heapq
def astar(grid, start, goal):
    h = lambda p: abs(p[0] - goal[0]) + abs(p[1] - goal[1])
    open_set = [(h(start), 0, start)]
    g = {start: 0}
    while open_set:
        f, cost, cur = heapq.heappop(open_set)
        if cur == goal:
            return cost
        for dr, dc in ((1,0),(-1,0),(0,1),(0,-1)):
            nxt = (cur[0] + dr, cur[1] + dc)
            if 0 <= nxt[0] < len(grid) and 0 <= nxt[1] < len(grid[0]) and grid[nxt[0]][nxt[1]] == 0:
                ng = cost + 1
                if ng < g.get(nxt, float('inf')):
                    g[nxt] = ng
                    heapq.heappush(open_set, (ng + h(nxt), ng, nxt))
    return -1`),
  E('tarjan-scc', "Tarjan's SCC", 'Graphs', ['tarjan', 'strong'], null, null, `def tarjan(graph):
    index = {}
    low = {}
    on_stack = set()
    stack = []
    sccs = []
    counter = [0]
    def strong(v):
        index[v] = low[v] = counter[0]
        counter[0] += 1
        stack.append(v)
        on_stack.add(v)
        for w in graph[v]:
            if w not in index:
                strong(w)
                low[v] = min(low[v], low[w])
            elif w in on_stack:
                low[v] = min(low[v], index[w])
        if low[v] == index[v]:
            comp = []
            while True:
                w = stack.pop()
                on_stack.discard(w)
                comp.append(w)
                if w == v:
                    break
            sccs.append(comp)
    for v in graph:
        if v not in index:
            strong(v)
    return sccs`),
  E('bipartite', 'Bipartite Check (2-coloring)', 'Graphs', 'isBipartite', ['bfs'], ['bfs'], `from collections import deque
def isBipartite(graph):
    color = {}
    for s in range(len(graph)):
        if s in color:
            continue
        color[s] = 0
        q = deque([s])
        while q:
            u = q.popleft()
            for v in graph[u]:
                if v not in color:
                    color[v] = 1 - color[u]
                    q.append(v)
                elif color[v] == color[u]:
                    return False
    return True`),
  E('cycle-directed', 'Cycle Detection in Directed Graph', 'Graphs', ['has_cycle', 'walk'], ['dfs', 'course-schedule'], ['dfs'], `def has_cycle(graph):
    WHITE, GRAY, BLACK = 0, 1, 2
    state = {u: WHITE for u in graph}
    def walk(u):
        state[u] = GRAY
        for v in graph[u]:
            if state[v] == GRAY:
                return True
            if state[v] == WHITE and walk(v):
                return True
        state[u] = BLACK
        return False
    return any(state[u] == WHITE and walk(u) for u in graph)`),
  E('network-delay', 'Network Delay Time', 'Graphs', 'networkDelayTime', 'dijkstra', 'dijkstra', `import heapq
from collections import defaultdict
def networkDelayTime(times, n, k):
    adj = defaultdict(list)
    for u, v, w in times:
        adj[u].append((v, w))
    best = {}
    heap = [(0, k)]
    while heap:
        t, node = heapq.heappop(heap)
        if node in best:
            continue
        best[node] = t
        for nxt, w in adj[node]:
            if nxt not in best:
                heapq.heappush(heap, (t + w, nxt))
    return max(best.values()) if len(best) == n else -1`),

  // ================= TREES =================
  E('invert-tree', 'Invert Binary Tree', 'Trees', 'invertTree', 'invert-tree', ['recursion', 'dfs'], `def invertTree(root):
    if not root:
        return None
    root.left, root.right = invertTree(root.right), invertTree(root.left)
    return root`),
  E('max-depth', 'Maximum Depth of Binary Tree', 'Trees', 'maxDepth', 'max-depth-tree', ['recursion', 'dfs'], `def maxDepth(root):
    if not root:
        return 0
    return 1 + max(maxDepth(root.left), maxDepth(root.right))`),
  E('level-order', 'Level Order Traversal', 'Trees', 'levelOrder', 'level-order', 'bfs', `from collections import deque
def levelOrder(root):
    if not root:
        return []
    res = []
    q = deque([root])
    while q:
        level = []
        for _ in range(len(q)):
            node = q.popleft()
            level.append(node.val)
            if node.left:
                q.append(node.left)
            if node.right:
                q.append(node.right)
        res.append(level)
    return res`),
  E('validate-bst', 'Validate BST', 'Trees', ['isValidBST', 'check'], 'validate-bst', null, `def isValidBST(root):
    def check(node, lo, hi):
        if not node:
            return True
        if not (lo < node.val < hi):
            return False
        return check(node.left, lo, node.val) and check(node.right, node.val, hi)
    return check(root, float('-inf'), float('inf'))`),
  E('same-tree', 'Same Tree', 'Trees', 'isSameTree', 'same-tree', ['recursion'], `def isSameTree(p, q):
    if not p and not q:
        return True
    if not p or not q or p.val != q.val:
        return False
    return isSameTree(p.left, q.left) and isSameTree(p.right, q.right)`),
  E('bst-insert', 'BST Insert', 'Trees', 'insert', null, 'bst-insert', `def insert(root, val):
    if root is None:
        return TreeNode(val)
    if val < root.val:
        root.left = insert(root.left, val)
    else:
        root.right = insert(root.right, val)
    return root`),
  E('bst-search', 'BST Search', 'Trees', 'searchBST', null, 'bst-search', `def searchBST(root, val):
    while root and root.val != val:
        root = root.left if val < root.val else root.right
    return root`),
  E('inorder-iterative', 'Inorder Traversal (iterative)', 'Trees', 'inorderTraversal', null, null, `def inorderTraversal(root):
    res, stack = [], []
    cur = root
    while cur or stack:
        while cur:
            stack.append(cur)
            cur = cur.left
        cur = stack.pop()
        res.append(cur.val)
        cur = cur.right
    return res`),
  E('lca', 'Lowest Common Ancestor', 'Trees', 'lowestCommonAncestor', null, null, `def lowestCommonAncestor(root, p, q):
    if not root or root == p or root == q:
        return root
    left = lowestCommonAncestor(root.left, p, q)
    right = lowestCommonAncestor(root.right, p, q)
    if left and right:
        return root
    return left or right`),
  E('diameter', 'Diameter of Binary Tree', 'Trees', ['diameterOfBinaryTree', 'height'], null, null, `def diameterOfBinaryTree(root):
    best = 0
    def height(node):
        nonlocal best
        if not node:
            return 0
        l = height(node.left)
        r = height(node.right)
        best = max(best, l + r)
        return 1 + max(l, r)
    height(root)
    return best`),
  E('kth-smallest-bst', 'Kth Smallest in BST', 'Trees', 'kthSmallest', null, null, `def kthSmallest(root, k):
    stack = []
    while True:
        while root:
            stack.append(root)
            root = root.left
        root = stack.pop()
        k -= 1
        if k == 0:
            return root.val
        root = root.right`),
  E('max-path-sum', 'Binary Tree Maximum Path Sum', 'Trees', ['maxPathSum', 'gain'], null, null, `def maxPathSum(root):
    best = float('-inf')
    def gain(node):
        nonlocal best
        if not node:
            return 0
        l = max(gain(node.left), 0)
        r = max(gain(node.right), 0)
        best = max(best, node.val + l + r)
        return node.val + max(l, r)
    gain(root)
    return best`),
  E('serialize-tree', 'Serialize / Deserialize Binary Tree', 'Trees', [], null, null, `class Codec:
    def serialize(self, root):
        out = []
        def pre(n):
            if not n:
                out.append('#')
                return
            out.append(str(n.val))
            pre(n.left)
            pre(n.right)
        pre(root)
        return ','.join(out)
    def deserialize(self, data):
        vals = iter(data.split(','))
        def build():
            v = next(vals)
            if v == '#':
                return None
            n = TreeNode(int(v))
            n.left = build()
            n.right = build()
            return n
        return build()`),
  E('build-tree', 'Build Tree from Preorder + Inorder', 'Trees', 'buildTree', null, null, `def buildTree(preorder, inorder):
    if not preorder:
        return None
    root = TreeNode(preorder[0])
    i = inorder.index(preorder[0])
    root.left = buildTree(preorder[1:i + 1], inorder[:i])
    root.right = buildTree(preorder[i + 1:], inorder[i + 1:])
    return root`),
  E('trie', 'Trie (Prefix Tree)', 'Trees', [], null, null, `class Trie:
    def __init__(self):
        self.children = {}
        self.end = False
    def insert(self, word):
        node = self
        for ch in word:
            node = node.children.setdefault(ch, Trie())
        node.end = True
    def search(self, word):
        node = self
        for ch in word:
            if ch not in node.children:
                return False
            node = node.children[ch]
        return node.end
    def startsWith(self, prefix):
        node = self
        for ch in prefix:
            if ch not in node.children:
                return False
            node = node.children[ch]
        return True`),
  E('segment-tree', 'Segment Tree (range sum)', 'Trees', [], null, null, `class SegTree:
    def __init__(self, nums):
        self.n = len(nums)
        self.tree = [0] * (2 * self.n)
        for i, v in enumerate(nums):
            self.tree[self.n + i] = v
        for i in range(self.n - 1, 0, -1):
            self.tree[i] = self.tree[2 * i] + self.tree[2 * i + 1]
    def update(self, i, v):
        i += self.n
        self.tree[i] = v
        while i > 1:
            i //= 2
            self.tree[i] = self.tree[2 * i] + self.tree[2 * i + 1]
    def query(self, l, r):
        res = 0
        l += self.n
        r += self.n + 1
        while l < r:
            if l & 1:
                res += self.tree[l]; l += 1
            if r & 1:
                r -= 1; res += self.tree[r]
            l //= 2; r //= 2
        return res`),
  E('fenwick', 'Fenwick Tree (BIT)', 'Trees', [], null, ['prefix-sum'], `class BIT:
    def __init__(self, n):
        self.n = n
        self.t = [0] * (n + 1)
    def add(self, i, delta):
        while i <= self.n:
            self.t[i] += delta
            i += i & -i
    def prefix(self, i):
        s = 0
        while i > 0:
            s += self.t[i]
            i -= i & -i
        return s`),

  // ================= DYNAMIC PROGRAMMING =================
  E('fib-recursive', 'Fibonacci (naive recursion)', 'Dynamic Programming', 'fib', 'fibonacci', 'fibonacci', `def fib(n):
    if n <= 1:
        return n
    return fib(n - 1) + fib(n - 2)`),
  E('fib-memo', 'Fibonacci (memoized)', 'Dynamic Programming', 'fib', 'fibonacci-dp', 'fibonacci-dp', `def fib(n, memo={}):
    if n <= 1:
        return n
    if n in memo:
        return memo[n]
    memo[n] = fib(n - 1, memo) + fib(n - 2, memo)
    return memo[n]`),
  E('fib-tab', 'Fibonacci (tabulation)', 'Dynamic Programming', 'fib', 'fibonacci-dp', 'fibonacci-dp', `def fib(n):
    if n < 2:
        return n
    dp = [0] * (n + 1)
    dp[1] = 1
    for i in range(2, n + 1):
        dp[i] = dp[i - 1] + dp[i - 2]
    return dp[n]`),
  E('climbing-stairs', 'Climbing Stairs', 'Dynamic Programming', 'climbStairs', 'climbing-stairs', ['fibonacci-dp'], `def climbStairs(n):
    one, two = 1, 1
    for _ in range(n - 1):
        one, two = one + two, one
    return one`),
  E('coin-change', 'Coin Change (min coins)', 'Dynamic Programming', 'coinChange', 'coin-change', ['knapsack'], `def coinChange(coins, amount):
    dp = [float('inf')] * (amount + 1)
    dp[0] = 0
    for a in range(1, amount + 1):
        for c in coins:
            if c <= a:
                dp[a] = min(dp[a], dp[a - c] + 1)
    return dp[amount] if dp[amount] != float('inf') else -1`),
  E('house-robber', 'House Robber', 'Dynamic Programming', 'rob', 'house-robber', null, `def rob(nums):
    prev, cur = 0, 0
    for n in nums:
        prev, cur = cur, max(cur, prev + n)
    return cur`),
  E('house-robber-2', 'House Robber II (circular)', 'Dynamic Programming', ['rob', 'line'], ['house-robber'], null, `def rob(nums):
    def line(houses):
        a, b = 0, 0
        for h in houses:
            a, b = b, max(b, a + h)
        return b
    if len(nums) == 1:
        return nums[0]
    return max(line(nums[1:]), line(nums[:-1]))`),
  E('lcs', 'Longest Common Subsequence', 'Dynamic Programming', 'longestCommonSubsequence', 'longest-common-subsequence', null, `def longestCommonSubsequence(text1, text2):
    m, n = len(text1), len(text2)
    dp = [[0] * (n + 1) for _ in range(m + 1)]
    for i in range(1, m + 1):
        for j in range(1, n + 1):
            if text1[i - 1] == text2[j - 1]:
                dp[i][j] = dp[i - 1][j - 1] + 1
            else:
                dp[i][j] = max(dp[i - 1][j], dp[i][j - 1])
    return dp[m][n]`),
  E('lis', 'Longest Increasing Subsequence (O(n^2))', 'Dynamic Programming', 'lengthOfLIS', 'longest-increasing-subsequence', 'lis', `def lengthOfLIS(nums):
    dp = [1] * len(nums)
    for i in range(len(nums)):
        for j in range(i):
            if nums[j] < nums[i]:
                dp[i] = max(dp[i], dp[j] + 1)
    return max(dp)`),
  E('lis-patience', 'Longest Increasing Subsequence (patience / bisect)', 'Dynamic Programming', 'lengthOfLIS', 'longest-increasing-subsequence', 'lis', `import bisect
def lengthOfLIS(nums):
    tails = []
    for x in nums:
        i = bisect.bisect_left(tails, x)
        if i == len(tails):
            tails.append(x)
        else:
            tails[i] = x
    return len(tails)`),
  E('word-break', 'Word Break', 'Dynamic Programming', 'wordBreak', 'word-break', null, `def wordBreak(s, wordDict):
    words = set(wordDict)
    dp = [False] * (len(s) + 1)
    dp[0] = True
    for i in range(1, len(s) + 1):
        for j in range(i):
            if dp[j] and s[j:i] in words:
                dp[i] = True
                break
    return dp[len(s)]`),
  E('unique-paths', 'Unique Paths', 'Dynamic Programming', 'uniquePaths', 'unique-paths', null, `def uniquePaths(m, n):
    row = [1] * n
    for _ in range(1, m):
        for j in range(1, n):
            row[j] += row[j - 1]
    return row[-1]`),
  E('jump-game', 'Jump Game', 'Dynamic Programming', 'canJump', 'jump-game', null, `def canJump(nums):
    reach = 0
    for i, n in enumerate(nums):
        if i > reach:
            return False
        reach = max(reach, i + n)
    return True`),
  E('knapsack', '0/1 Knapsack', 'Dynamic Programming', 'knapsack', null, 'knapsack', `def knapsack(weights, values, capacity):
    n = len(weights)
    dp = [[0] * (capacity + 1) for _ in range(n + 1)]
    for i in range(1, n + 1):
        for w in range(capacity + 1):
            dp[i][w] = dp[i - 1][w]
            if weights[i - 1] <= w:
                dp[i][w] = max(dp[i][w], dp[i - 1][w - weights[i - 1]] + values[i - 1])
    return dp[n][capacity]`),
  E('edit-distance', 'Edit Distance (Levenshtein)', 'Dynamic Programming', 'minDistance', null, null, `def minDistance(word1, word2):
    m, n = len(word1), len(word2)
    dp = [[0] * (n + 1) for _ in range(m + 1)]
    for i in range(m + 1):
        dp[i][0] = i
    for j in range(n + 1):
        dp[0][j] = j
    for i in range(1, m + 1):
        for j in range(1, n + 1):
            if word1[i - 1] == word2[j - 1]:
                dp[i][j] = dp[i - 1][j - 1]
            else:
                dp[i][j] = 1 + min(dp[i - 1][j], dp[i][j - 1], dp[i - 1][j - 1])
    return dp[m][n]`),
  E('longest-palindrome', 'Longest Palindromic Substring', 'Dynamic Programming', ['longestPalindrome', 'expand'], null, null, `def longestPalindrome(s):
    best = ''
    def expand(l, r):
        while l >= 0 and r < len(s) and s[l] == s[r]:
            l -= 1
            r += 1
        return s[l + 1:r]
    for i in range(len(s)):
        for cand in (expand(i, i), expand(i, i + 1)):
            if len(cand) > len(best):
                best = cand
    return best`),
  E('decode-ways', 'Decode Ways', 'Dynamic Programming', 'numDecodings', null, null, `def numDecodings(s):
    if not s or s[0] == '0':
        return 0
    prev2, prev1 = 1, 1
    for i in range(1, len(s)):
        cur = 0
        if s[i] != '0':
            cur += prev1
        if 10 <= int(s[i - 1:i + 1]) <= 26:
            cur += prev2
        prev2, prev1 = prev1, cur
    return prev1`),
  E('partition-equal', 'Partition Equal Subset Sum', 'Dynamic Programming', 'canPartition', null, 'knapsack', `def canPartition(nums):
    total = sum(nums)
    if total % 2:
        return False
    target = total // 2
    dp = [False] * (target + 1)
    dp[0] = True
    for n in nums:
        for t in range(target, n - 1, -1):
            dp[t] = dp[t] or dp[t - n]
    return dp[target]`),
  E('combination-sum-iv', 'Combination Sum IV', 'Dynamic Programming', 'combinationSum4', null, null, `def combinationSum4(nums, target):
    dp = [0] * (target + 1)
    dp[0] = 1
    for t in range(1, target + 1):
        for n in nums:
            if n <= t:
                dp[t] += dp[t - n]
    return dp[target]`),
  E('min-path-sum', 'Minimum Path Sum (grid)', 'Dynamic Programming', 'minPathSum', null, null, `def minPathSum(grid):
    m, n = len(grid), len(grid[0])
    for i in range(m):
        for j in range(n):
            if i == 0 and j == 0:
                continue
            up = grid[i - 1][j] if i > 0 else float('inf')
            left = grid[i][j - 1] if j > 0 else float('inf')
            grid[i][j] += min(up, left)
    return grid[-1][-1]`),
  E('rod-cutting', 'Rod Cutting', 'Dynamic Programming', 'cut_rod', null, ['knapsack'], `def cut_rod(prices, n):
    best = [0] * (n + 1)
    for length in range(1, n + 1):
        for cut in range(1, length + 1):
            best[length] = max(best[length], prices[cut - 1] + best[length - cut])
    return best[n]`),

  // ================= ARRAYS & HASHING =================
  E('two-sum', 'Two Sum (hash map)', 'Arrays & Hashing', 'twoSum', 'two-sum', null, `def twoSum(nums, target):
    seen = {}
    for i, n in enumerate(nums):
        complement = target - n
        if complement in seen:
            return [seen[complement], i]
        seen[n] = i`),
  E('two-sum-sorted', 'Two Sum II (sorted, two pointers)', 'Arrays & Hashing', 'twoSum', ['two-sum'], 'two-pointers', `def twoSum(numbers, target):
    l, r = 0, len(numbers) - 1
    while l < r:
        s = numbers[l] + numbers[r]
        if s == target:
            return [l + 1, r + 1]
        if s < target:
            l += 1
        else:
            r -= 1`),
  E('3sum', '3Sum', 'Arrays & Hashing', 'threeSum', '3sum', 'two-pointers', `def threeSum(nums):
    nums.sort()
    res = []
    for i in range(len(nums) - 2):
        if i > 0 and nums[i] == nums[i - 1]:
            continue
        l, r = i + 1, len(nums) - 1
        while l < r:
            s = nums[i] + nums[l] + nums[r]
            if s < 0:
                l += 1
            elif s > 0:
                r -= 1
            else:
                res.append([nums[i], nums[l], nums[r]])
                while l < r and nums[l] == nums[l + 1]:
                    l += 1
                l += 1
                r -= 1
    return res`),
  E('container', 'Container With Most Water', 'Arrays & Hashing', 'maxArea', 'container-most-water', 'two-pointers', `def maxArea(height):
    l, r = 0, len(height) - 1
    best = 0
    while l < r:
        best = max(best, (r - l) * min(height[l], height[r]))
        if height[l] < height[r]:
            l += 1
        else:
            r -= 1
    return best`),
  E('kadane', "Maximum Subarray (Kadane's)", 'Arrays & Hashing', 'maxSubArray', 'maximum-subarray', 'kadane', `def maxSubArray(nums):
    cur = best = nums[0]
    for x in nums[1:]:
        cur = max(x, cur + x)
        best = max(best, cur)
    return best`),
  E('max-product', 'Maximum Product Subarray', 'Arrays & Hashing', 'maxProduct', 'maximum-product-subarray', ['kadane'], `def maxProduct(nums):
    res = hi = lo = nums[0]
    for x in nums[1:]:
        cands = (x, hi * x, lo * x)
        hi, lo = max(cands), min(cands)
        res = max(res, hi)
    return res`),
  E('product-except-self', 'Product of Array Except Self', 'Arrays & Hashing', 'productExceptSelf', 'product-except-self', ['prefix-sum'], `def productExceptSelf(nums):
    n = len(nums)
    res = [1] * n
    prefix = 1
    for i in range(n):
        res[i] = prefix
        prefix *= nums[i]
    suffix = 1
    for i in range(n - 1, -1, -1):
        res[i] *= suffix
        suffix *= nums[i]
    return res`),
  E('contains-duplicate', 'Contains Duplicate', 'Arrays & Hashing', 'containsDuplicate', 'contains-duplicate', null, `def containsDuplicate(nums):
    seen = set()
    for n in nums:
        if n in seen:
            return True
        seen.add(n)
    return False`),
  E('group-anagrams', 'Group Anagrams', 'Arrays & Hashing', 'groupAnagrams', 'group-anagrams', null, `from collections import defaultdict
def groupAnagrams(strs):
    groups = defaultdict(list)
    for s in strs:
        groups[''.join(sorted(s))].append(s)
    return list(groups.values())`),
  E('valid-anagram', 'Valid Anagram', 'Arrays & Hashing', 'isAnagram', 'valid-anagram', null, `def isAnagram(s, t):
    if len(s) != len(t):
        return False
    count = {}
    for a, b in zip(s, t):
        count[a] = count.get(a, 0) + 1
        count[b] = count.get(b, 0) - 1
    return all(v == 0 for v in count.values())`),
  E('top-k-frequent', 'Top K Frequent Elements (bucket)', 'Arrays & Hashing', 'topKFrequent', null, null, `from collections import Counter
def topKFrequent(nums, k):
    freq = [[] for _ in range(len(nums) + 1)]
    for n, c in Counter(nums).items():
        freq[c].append(n)
    res = []
    for bucket in reversed(freq):
        for n in bucket:
            res.append(n)
            if len(res) == k:
                return res`),
  E('longest-consecutive', 'Longest Consecutive Sequence', 'Arrays & Hashing', 'longestConsecutive', null, null, `def longestConsecutive(nums):
    s = set(nums)
    best = 0
    for n in s:
        if n - 1 not in s:
            length = 1
            while n + length in s:
                length += 1
            best = max(best, length)
    return best`),
  E('stock', 'Best Time to Buy and Sell Stock', 'Arrays & Hashing', 'maxProfit', null, ['kadane', 'sliding-window'], `def maxProfit(prices):
    lowest = float('inf')
    profit = 0
    for p in prices:
        lowest = min(lowest, p)
        profit = max(profit, p - lowest)
    return profit`),
  E('prefix-sum', 'Range Sum Query (prefix sums)', 'Arrays & Hashing', [], null, 'prefix-sum', `class NumArray:
    def __init__(self, nums):
        self.prefix = [0]
        for n in nums:
            self.prefix.append(self.prefix[-1] + n)
    def sumRange(self, left, right):
        return self.prefix[right + 1] - self.prefix[left]`),
  E('subarray-sum-k', 'Subarray Sum Equals K', 'Arrays & Hashing', 'subarraySum', null, 'prefix-sum', `def subarraySum(nums, k):
    counts = {0: 1}
    running = 0
    total = 0
    for n in nums:
        running += n
        total += counts.get(running - k, 0)
        counts[running] = counts.get(running, 0) + 1
    return total`),
  E('dutch-flag', 'Dutch National Flag (Sort Colors)', 'Arrays & Hashing', 'sortColors', null, ['two-pointers'], `def sortColors(nums):
    lo, mid, hi = 0, 0, len(nums) - 1
    while mid <= hi:
        if nums[mid] == 0:
            nums[lo], nums[mid] = nums[mid], nums[lo]
            lo += 1; mid += 1
        elif nums[mid] == 1:
            mid += 1
        else:
            nums[mid], nums[hi] = nums[hi], nums[mid]
            hi -= 1`),
  E('boyer-moore-vote', 'Boyer-Moore Majority Vote', 'Arrays & Hashing', 'majorityElement', null, null, `def majorityElement(nums):
    candidate, count = None, 0
    for n in nums:
        if count == 0:
            candidate = n
        count += 1 if n == candidate else -1
    return candidate`),
  E('fisher-yates', 'Fisher-Yates Shuffle', 'Arrays & Hashing', 'shuffle', null, null, `import random
def shuffle(a):
    for i in range(len(a) - 1, 0, -1):
        j = random.randint(0, i)
        a[i], a[j] = a[j], a[i]
    return a`),
  E('reservoir', 'Reservoir Sampling', 'Arrays & Hashing', 'sample', null, null, `import random
def sample(stream, k):
    res = []
    for i, x in enumerate(stream):
        if i < k:
            res.append(x)
        else:
            j = random.randint(0, i)
            if j < k:
                res[j] = x
    return res`),
  E('rotate-array', 'Rotate Array (reverse trick)', 'Arrays & Hashing', ['rotate', 'rev'], null, ['two-pointers'], `def rotate(nums, k):
    n = len(nums)
    k %= n
    def rev(l, r):
        while l < r:
            nums[l], nums[r] = nums[r], nums[l]
            l += 1; r -= 1
    rev(0, n - 1)
    rev(0, k - 1)
    rev(k, n - 1)`),
  E('move-zeroes', 'Move Zeroes', 'Arrays & Hashing', 'moveZeroes', null, ['two-pointers'], `def moveZeroes(nums):
    write = 0
    for read in range(len(nums)):
        if nums[read] != 0:
            nums[write], nums[read] = nums[read], nums[write]
            write += 1`),
  E('trapping-rain', 'Trapping Rain Water', 'Arrays & Hashing', 'trap', null, ['two-pointers'], `def trap(height):
    l, r = 0, len(height) - 1
    lmax = rmax = water = 0
    while l < r:
        if height[l] < height[r]:
            lmax = max(lmax, height[l])
            water += lmax - height[l]
            l += 1
        else:
            rmax = max(rmax, height[r])
            water += rmax - height[r]
            r -= 1
    return water`),

  // ================= STRINGS =================
  E('valid-parentheses', 'Valid Parentheses', 'Strings', 'isValid', 'valid-parentheses', ['monotonic-stack'], `def isValid(s):
    stack = []
    pairs = {')': '(', ']': '[', '}': '{'}
    for c in s:
        if c in pairs:
            if not stack or stack.pop() != pairs[c]:
                return False
        else:
            stack.append(c)
    return not stack`),
  E('valid-palindrome', 'Valid Palindrome', 'Strings', 'isPalindrome', 'valid-palindrome', 'two-pointers', `def isPalindrome(s):
    l, r = 0, len(s) - 1
    while l < r:
        while l < r and not s[l].isalnum():
            l += 1
        while l < r and not s[r].isalnum():
            r -= 1
        if s[l].lower() != s[r].lower():
            return False
        l += 1
        r -= 1
    return True`),
  E('longest-substring', 'Longest Substring Without Repeating Characters', 'Strings', 'lengthOfLongestSubstring', 'longest-substring', 'sliding-window', `def lengthOfLongestSubstring(s):
    last = {}
    left = 0
    best = 0
    for right, ch in enumerate(s):
        if ch in last and last[ch] >= left:
            left = last[ch] + 1
        last[ch] = right
        best = max(best, right - left + 1)
    return best`),
  E('min-window', 'Minimum Window Substring', 'Strings', 'minWindow', null, 'sliding-window', `from collections import Counter
def minWindow(s, t):
    need = Counter(t)
    missing = len(t)
    left = start = end = 0
    for right, ch in enumerate(s, 1):
        if need[ch] > 0:
            missing -= 1
        need[ch] -= 1
        if missing == 0:
            while need[s[left]] < 0:
                need[s[left]] += 1
                left += 1
            if end == 0 or right - left < end - start:
                start, end = left, right
            need[s[left]] += 1
            missing += 1
            left += 1
    return s[start:end]`),
  E('char-replacement', 'Longest Repeating Character Replacement', 'Strings', 'characterReplacement', null, 'sliding-window', `def characterReplacement(s, k):
    count = {}
    left = 0
    top = 0
    best = 0
    for right in range(len(s)):
        count[s[right]] = count.get(s[right], 0) + 1
        top = max(top, count[s[right]])
        while (right - left + 1) - top > k:
            count[s[left]] -= 1
            left += 1
        best = max(best, right - left + 1)
    return best`),
  E('kmp', 'KMP String Matching', 'Strings', 'kmp_search', null, null, `def kmp_search(text, pattern):
    lps = [0] * len(pattern)
    length = 0
    for i in range(1, len(pattern)):
        while length and pattern[i] != pattern[length]:
            length = lps[length - 1]
        if pattern[i] == pattern[length]:
            length += 1
        lps[i] = length
    res = []
    j = 0
    for i, ch in enumerate(text):
        while j and ch != pattern[j]:
            j = lps[j - 1]
        if ch == pattern[j]:
            j += 1
        if j == len(pattern):
            res.append(i - j + 1)
            j = lps[j - 1]
    return res`),
  E('rabin-karp', 'Rabin-Karp', 'Strings', 'rabin_karp', null, null, `def rabin_karp(text, pat, base=256, mod=101):
    m, n = len(pat), len(text)
    h = pow(base, m - 1, mod)
    ph = th = 0
    for i in range(m):
        ph = (base * ph + ord(pat[i])) % mod
        th = (base * th + ord(text[i])) % mod
    res = []
    for i in range(n - m + 1):
        if ph == th and text[i:i + m] == pat:
            res.append(i)
        if i < n - m:
            th = (base * (th - ord(text[i]) * h) + ord(text[i + m])) % mod
    return res`),
  E('count-palindromes', 'Palindromic Substrings (count)', 'Strings', 'countSubstrings', null, null, `def countSubstrings(s):
    total = 0
    for center in range(2 * len(s) - 1):
        l = center // 2
        r = l + center % 2
        while l >= 0 and r < len(s) and s[l] == s[r]:
            total += 1
            l -= 1
            r += 1
    return total`),
  E('reverse-words', 'Reverse Words in a String', 'Strings', 'reverseWords', null, null, `def reverseWords(s):
    return ' '.join(reversed(s.split()))`),

  // ================= INTERVALS =================
  E('merge-intervals', 'Merge Intervals', 'Intervals', 'merge', 'merge-intervals', null, `def merge(intervals):
    intervals.sort(key=lambda x: x[0])
    res = []
    for iv in intervals:
        if not res or res[-1][1] < iv[0]:
            res.append(iv)
        else:
            res[-1][1] = max(res[-1][1], iv[1])
    return res`),
  E('insert-interval', 'Insert Interval', 'Intervals', 'insert', 'insert-interval', null, `def insert(intervals, newInterval):
    res = []
    for i, iv in enumerate(intervals):
        if newInterval[1] < iv[0]:
            res.append(newInterval)
            return res + intervals[i:]
        elif newInterval[0] > iv[1]:
            res.append(iv)
        else:
            newInterval = [min(newInterval[0], iv[0]), max(newInterval[1], iv[1])]
    res.append(newInterval)
    return res`),
  E('meeting-rooms', 'Meeting Rooms', 'Intervals', 'canAttendMeetings', 'meeting-rooms', null, `def canAttendMeetings(intervals):
    intervals.sort()
    for i in range(1, len(intervals)):
        if intervals[i][0] < intervals[i - 1][1]:
            return False
    return True`),
  E('meeting-rooms-2', 'Meeting Rooms II (min rooms)', 'Intervals', 'minMeetingRooms', ['meeting-rooms'], null, `import heapq
def minMeetingRooms(intervals):
    intervals.sort()
    ends = []
    for s, e in intervals:
        if ends and ends[0] <= s:
            heapq.heapreplace(ends, e)
        else:
            heapq.heappush(ends, e)
    return len(ends)`),
  E('non-overlapping', 'Non-overlapping Intervals', 'Intervals', 'eraseOverlapIntervals', null, null, `def eraseOverlapIntervals(intervals):
    intervals.sort(key=lambda x: x[1])
    removed = 0
    end = float('-inf')
    for s, e in intervals:
        if s >= end:
            end = e
        else:
            removed += 1
    return removed`),

  // ================= LINKED LISTS =================
  E('reverse-list', 'Reverse Linked List', 'Linked Lists', 'reverseList', 'reverse-list', null, `def reverseList(head):
    prev = None
    cur = head
    while cur:
        nxt = cur.next
        cur.next = prev
        prev = cur
        cur = nxt
    return prev`),
  E('merge-two-lists', 'Merge Two Sorted Lists', 'Linked Lists', 'mergeTwoLists', 'merge-two-lists', null, `def mergeTwoLists(l1, l2):
    dummy = tail = ListNode()
    while l1 and l2:
        if l1.val < l2.val:
            tail.next, l1 = l1, l1.next
        else:
            tail.next, l2 = l2, l2.next
        tail = tail.next
    tail.next = l1 or l2
    return dummy.next`),
  E('detect-cycle', 'Linked List Cycle (Floyd)', 'Linked Lists', 'hasCycle', 'detect-cycle', 'fast-slow-pointers', `def hasCycle(head):
    slow = fast = head
    while fast and fast.next:
        slow = slow.next
        fast = fast.next.next
        if slow is fast:
            return True
    return False`),
  E('middle-node', 'Middle of Linked List', 'Linked Lists', 'middleNode', null, 'fast-slow-pointers', `def middleNode(head):
    slow = fast = head
    while fast and fast.next:
        slow = slow.next
        fast = fast.next.next
    return slow`),
  E('remove-nth', 'Remove Nth Node From End', 'Linked Lists', 'removeNthFromEnd', 'remove-nth', ['two-pointers', 'fast-slow-pointers'], `def removeNthFromEnd(head, n):
    dummy = ListNode(0, head)
    lead = trail = dummy
    for _ in range(n + 1):
        lead = lead.next
    while lead:
        lead = lead.next
        trail = trail.next
    trail.next = trail.next.next
    return dummy.next`),
  E('reorder-list', 'Reorder List', 'Linked Lists', 'reorderList', 'reorder-list', ['fast-slow-pointers'], `def reorderList(head):
    slow, fast = head, head.next
    while fast and fast.next:
        slow = slow.next
        fast = fast.next.next
    second = slow.next
    slow.next = None
    prev = None
    while second:
        nxt = second.next
        second.next = prev
        prev = second
        second = nxt
    first, second = head, prev
    while second:
        t1, t2 = first.next, second.next
        first.next = second
        second.next = t1
        first, second = t1, t2`),
  E('merge-k-lists', 'Merge K Sorted Lists', 'Linked Lists', 'mergeKLists', 'merge-k-lists', null, `import heapq
def mergeKLists(lists):
    heap = []
    for i, node in enumerate(lists):
        if node:
            heapq.heappush(heap, (node.val, i, node))
    dummy = tail = ListNode()
    while heap:
        val, i, node = heapq.heappop(heap)
        tail.next = node
        tail = node
        if node.next:
            heapq.heappush(heap, (node.next.val, i, node.next))
    return dummy.next`),
  E('lru-cache', 'LRU Cache', 'Linked Lists', [], null, null, `from collections import OrderedDict
class LRUCache:
    def __init__(self, capacity):
        self.cap = capacity
        self.data = OrderedDict()
    def get(self, key):
        if key not in self.data:
            return -1
        self.data.move_to_end(key)
        return self.data[key]
    def put(self, key, value):
        self.data[key] = value
        self.data.move_to_end(key)
        if len(self.data) > self.cap:
            self.data.popitem(last=False)`),

  // ================= BACKTRACKING =================
  E('subsets', 'Subsets (power set)', 'Backtracking', ['subsets', 'go'], null, 'backtracking', `def subsets(nums):
    res = []
    path = []
    def go(i):
        if i == len(nums):
            res.append(path[:])
            return
        path.append(nums[i])
        go(i + 1)
        path.pop()
        go(i + 1)
    go(0)
    return res`),
  E('permutations', 'Permutations', 'Backtracking', ['permute', 'go'], null, 'backtracking', `def permute(nums):
    res = []
    used = [False] * len(nums)
    path = []
    def go():
        if len(path) == len(nums):
            res.append(path[:])
            return
        for i in range(len(nums)):
            if used[i]:
                continue
            used[i] = True
            path.append(nums[i])
            go()
            path.pop()
            used[i] = False
    go()
    return res`),
  E('combination-sum', 'Combination Sum', 'Backtracking', ['combinationSum', 'go'], null, 'backtracking', `def combinationSum(candidates, target):
    res = []
    def go(start, remaining, path):
        if remaining == 0:
            res.append(list(path))
            return
        for i in range(start, len(candidates)):
            if candidates[i] <= remaining:
                path.append(candidates[i])
                go(i, remaining - candidates[i], path)
                path.pop()
    go(0, target, [])
    return res`),
  E('n-queens', 'N-Queens', 'Backtracking', ['solveNQueens', 'place'], null, 'backtracking', `def solveNQueens(n):
    cols, d1, d2 = set(), set(), set()
    board = [['.'] * n for _ in range(n)]
    res = []
    def place(r):
        if r == n:
            res.append([''.join(row) for row in board])
            return
        for c in range(n):
            if c in cols or r - c in d1 or r + c in d2:
                continue
            cols.add(c); d1.add(r - c); d2.add(r + c)
            board[r][c] = 'Q'
            place(r + 1)
            board[r][c] = '.'
            cols.remove(c); d1.remove(r - c); d2.remove(r + c)
    place(0)
    return res`),
  E('sudoku', 'Sudoku Solver', 'Backtracking', ['solveSudoku', 'ok', 'fill'], null, 'backtracking', `def solveSudoku(board):
    def ok(r, c, ch):
        for i in range(9):
            if board[r][i] == ch or board[i][c] == ch:
                return False
            if board[3 * (r // 3) + i // 3][3 * (c // 3) + i % 3] == ch:
                return False
        return True
    def fill():
        for r in range(9):
            for c in range(9):
                if board[r][c] == '.':
                    for ch in '123456789':
                        if ok(r, c, ch):
                            board[r][c] = ch
                            if fill():
                                return True
                            board[r][c] = '.'
                    return False
        return True
    fill()`),
  E('word-search', 'Word Search (grid)', 'Backtracking', ['exist', 'walk'], null, ['backtracking', 'dfs'], `def exist(board, word):
    R, C = len(board), len(board[0])
    def walk(r, c, k):
        if k == len(word):
            return True
        if r < 0 or c < 0 or r >= R or c >= C or board[r][c] != word[k]:
            return False
        tmp = board[r][c]
        board[r][c] = '#'
        found = walk(r + 1, c, k + 1) or walk(r - 1, c, k + 1) or walk(r, c + 1, k + 1) or walk(r, c - 1, k + 1)
        board[r][c] = tmp
        return found
    return any(walk(r, c, 0) for r in range(R) for c in range(C))`),
  E('generate-parens', 'Generate Parentheses', 'Backtracking', ['generateParenthesis', 'go'], null, 'backtracking', `def generateParenthesis(n):
    res = []
    def go(s, opened, closed):
        if len(s) == 2 * n:
            res.append(s)
            return
        if opened < n:
            go(s + '(', opened + 1, closed)
        if closed < opened:
            go(s + ')', opened, closed + 1)
    go('', 0, 0)
    return res`),

  // ================= STACK / MONOTONIC / HEAP =================
  E('daily-temps', 'Daily Temperatures', 'Stacks & Heaps', 'dailyTemperatures', null, 'monotonic-stack', `def dailyTemperatures(temperatures):
    res = [0] * len(temperatures)
    stack = []
    for i, t in enumerate(temperatures):
        while stack and temperatures[stack[-1]] < t:
            j = stack.pop()
            res[j] = i - j
        stack.append(i)
    return res`),
  E('next-greater', 'Next Greater Element', 'Stacks & Heaps', 'nextGreater', null, 'monotonic-stack', `def nextGreater(nums):
    res = [-1] * len(nums)
    stack = []
    for i in range(len(nums)):
        while stack and nums[stack[-1]] < nums[i]:
            res[stack.pop()] = nums[i]
        stack.append(i)
    return res`),
  E('largest-rectangle', 'Largest Rectangle in Histogram', 'Stacks & Heaps', 'largestRectangleArea', null, 'monotonic-stack', `def largestRectangleArea(heights):
    stack = []
    best = 0
    for i, h in enumerate(heights + [0]):
        start = i
        while stack and stack[-1][1] > h:
            idx, height = stack.pop()
            best = max(best, height * (i - idx))
            start = idx
        stack.append((start, h))
    return best`),
  E('min-stack', 'Min Stack', 'Stacks & Heaps', [], null, null, `class MinStack:
    def __init__(self):
        self.stack = []
        self.mins = []
    def push(self, val):
        self.stack.append(val)
        self.mins.append(min(val, self.mins[-1] if self.mins else val))
    def pop(self):
        self.stack.pop()
        self.mins.pop()
    def top(self):
        return self.stack[-1]
    def getMin(self):
        return self.mins[-1]`),
  E('eval-rpn', 'Evaluate Reverse Polish Notation', 'Stacks & Heaps', 'evalRPN', null, null, `def evalRPN(tokens):
    stack = []
    for t in tokens:
        if t in '+-*/':
            b, a = stack.pop(), stack.pop()
            if t == '+': stack.append(a + b)
            elif t == '-': stack.append(a - b)
            elif t == '*': stack.append(a * b)
            else: stack.append(int(a / b))
        else:
            stack.append(int(t))
    return stack[0]`),
  E('kth-largest', 'Kth Largest Element (min-heap)', 'Stacks & Heaps', 'findKthLargest', null, null, `import heapq
def findKthLargest(nums, k):
    heap = []
    for n in nums:
        heapq.heappush(heap, n)
        if len(heap) > k:
            heapq.heappop(heap)
    return heap[0]`),
  E('median-stream', 'Find Median from Data Stream', 'Stacks & Heaps', [], null, null, `import heapq
class MedianFinder:
    def __init__(self):
        self.lo = []
        self.hi = []
    def addNum(self, num):
        heapq.heappush(self.lo, -num)
        heapq.heappush(self.hi, -heapq.heappop(self.lo))
        if len(self.hi) > len(self.lo):
            heapq.heappush(self.lo, -heapq.heappop(self.hi))
    def findMedian(self):
        if len(self.lo) > len(self.hi):
            return -self.lo[0]
        return (-self.lo[0] + self.hi[0]) / 2`),

  // ================= MATH / BITS / MATRIX / RECURSION =================
  E('gcd', 'Euclidean GCD', 'Math & Bits', 'gcd', null, null, `def gcd(a, b):
    while b:
        a, b = b, a % b
    return a`),
  E('sieve', 'Sieve of Eratosthenes', 'Math & Bits', 'sieve', null, null, `def sieve(n):
    is_prime = [True] * (n + 1)
    is_prime[0] = is_prime[1] = False
    p = 2
    while p * p <= n:
        if is_prime[p]:
            for m in range(p * p, n + 1, p):
                is_prime[m] = False
        p += 1
    return [i for i, v in enumerate(is_prime) if v]`),
  E('fast-pow', 'Fast Exponentiation (binary pow)', 'Math & Bits', 'power', null, null, `def power(base, exp, mod):
    result = 1
    base %= mod
    while exp > 0:
        if exp & 1:
            result = result * base % mod
        base = base * base % mod
        exp >>= 1
    return result`),
  E('is-prime', 'Primality Test (trial division)', 'Math & Bits', 'is_prime', null, null, `def is_prime(n):
    if n < 2:
        return False
    i = 2
    while i * i <= n:
        if n % i == 0:
            return False
        i += 1
    return True`),
  E('factorial', 'Factorial (recursive)', 'Math & Bits', 'factorial', 'recursion', 'recursion', `def factorial(n):
    if n <= 1:
        return 1
    return n * factorial(n - 1)`),
  E('hanoi', 'Tower of Hanoi', 'Math & Bits', 'hanoi', 'tower-hanoi', 'tower-hanoi', `def hanoi(n, src, aux, dst, moves):
    if n == 0:
        return
    hanoi(n - 1, src, dst, aux, moves)
    moves.append((src, dst))
    hanoi(n - 1, aux, src, dst, moves)`),
  E('count-bits', 'Counting Bits', 'Math & Bits', 'countBits', null, null, `def countBits(n):
    res = [0] * (n + 1)
    for i in range(1, n + 1):
        res[i] = res[i >> 1] + (i & 1)
    return res`),
  E('single-number', 'Single Number (XOR)', 'Math & Bits', 'singleNumber', null, null, `def singleNumber(nums):
    x = 0
    for n in nums:
        x ^= n
    return x`),
  E('reverse-bits', 'Reverse Bits', 'Math & Bits', 'reverseBits', null, null, `def reverseBits(n):
    res = 0
    for _ in range(32):
        res = (res << 1) | (n & 1)
        n >>= 1
    return res`),
  E('pascal', "Pascal's Triangle", 'Math & Bits', 'generate', null, null, `def generate(numRows):
    rows = [[1]]
    for _ in range(1, numRows):
        prev = rows[-1]
        rows.append([1] + [prev[i] + prev[i + 1] for i in range(len(prev) - 1)] + [1])
    return rows[:numRows]`),
  E('rotate-matrix', 'Rotate Image (matrix 90 deg)', 'Math & Bits', 'rotate', null, null, `def rotate(matrix):
    n = len(matrix)
    for i in range(n):
        for j in range(i + 1, n):
            matrix[i][j], matrix[j][i] = matrix[j][i], matrix[i][j]
    for row in matrix:
        row.reverse()`),
  E('spiral', 'Spiral Matrix', 'Math & Bits', 'spiralOrder', null, null, `def spiralOrder(matrix):
    res = []
    top, bottom = 0, len(matrix) - 1
    left, right = 0, len(matrix[0]) - 1
    while top <= bottom and left <= right:
        for c in range(left, right + 1):
            res.append(matrix[top][c])
        top += 1
        for r in range(top, bottom + 1):
            res.append(matrix[r][right])
        right -= 1
        if top <= bottom:
            for c in range(right, left - 1, -1):
                res.append(matrix[bottom][c])
            bottom -= 1
        if left <= right:
            for r in range(bottom, top - 1, -1):
                res.append(matrix[r][left])
            left += 1
    return res`),
  E('set-matrix-zeroes', 'Set Matrix Zeroes', 'Math & Bits', 'setZeroes', null, null, `def setZeroes(matrix):
    rows, cols = set(), set()
    for r in range(len(matrix)):
        for c in range(len(matrix[0])):
            if matrix[r][c] == 0:
                rows.add(r); cols.add(c)
    for r in range(len(matrix)):
        for c in range(len(matrix[0])):
            if r in rows or c in cols:
                matrix[r][c] = 0`),

  // ================= OTHER LANGUAGES =================
  E('bubble-java', 'Bubble Sort (Java)', 'Other Languages', 'bubbleSort', 'bubble', 'bubble', `public static void bubbleSort(int[] arr) {
    int n = arr.length;
    for (int i = 0; i < n - 1; i++) {
        for (int j = 0; j < n - i - 1; j++) {
            if (arr[j] > arr[j + 1]) {
                int temp = arr[j];
                arr[j] = arr[j + 1];
                arr[j + 1] = temp;
            }
        }
    }
}`, 'java'),
  E('insertion-js', 'Insertion Sort (JavaScript)', 'Other Languages', 'insertionSort', 'insertion', 'insertion', `function insertionSort(arr) {
  for (let i = 1; i < arr.length; i++) {
    const key = arr[i];
    let j = i - 1;
    while (j >= 0 && arr[j] > key) {
      arr[j + 1] = arr[j];
      j--;
    }
    arr[j + 1] = key;
  }
  return arr;
}`, 'js'),
  E('binary-js', 'Binary Search (JavaScript)', 'Other Languages', 'binarySearch', 'binary', 'binary', `function binarySearch(nums, target) {
  let lo = 0, hi = nums.length - 1;
  while (lo <= hi) {
    const mid = Math.floor((lo + hi) / 2);
    if (nums[mid] === target) return mid;
    if (nums[mid] < target) lo = mid + 1;
    else hi = mid - 1;
  }
  return -1;
}`, 'js'),
  E('bfs-js', 'BFS (JavaScript)', 'Other Languages', 'bfs', 'bfs', 'bfs', `function bfs(graph, start) {
  const visited = new Set([start]);
  const queue = [start];
  const order = [];
  while (queue.length) {
    const node = queue.shift();
    order.push(node);
    for (const nb of graph[node]) {
      if (!visited.has(nb)) {
        visited.add(nb);
        queue.push(nb);
      }
    }
  }
  return order;
}`, 'js'),
  E('quick-cpp', 'Quick Sort (C++)', 'Other Languages', ['quickSort', 'partition'], 'quick', 'quick', `int partition(vector<int>& a, int lo, int hi) {
    int pivot = a[hi];
    int i = lo - 1;
    for (int j = lo; j < hi; j++) {
        if (a[j] <= pivot) {
            i++;
            swap(a[i], a[j]);
        }
    }
    swap(a[i + 1], a[hi]);
    return i + 1;
}
void quickSort(vector<int>& a, int lo, int hi) {
    if (lo < hi) {
        int p = partition(a, lo, hi);
        quickSort(a, lo, p - 1);
        quickSort(a, p + 1, hi);
    }
}`, 'cpp'),
  E('merge-java', 'Merge Sort (Java)', 'Other Languages', ['mergeSort', 'merge'], 'merge', 'merge', `void mergeSort(int[] a, int l, int r) {
    if (l >= r) return;
    int m = (l + r) / 2;
    mergeSort(a, l, m);
    mergeSort(a, m + 1, r);
    merge(a, l, m, r);
}
void merge(int[] a, int l, int m, int r) {
    int[] tmp = new int[r - l + 1];
    int i = l, j = m + 1, k = 0;
    while (i <= m && j <= r) tmp[k++] = a[i] <= a[j] ? a[i++] : a[j++];
    while (i <= m) tmp[k++] = a[i++];
    while (j <= r) tmp[k++] = a[j++];
    System.arraycopy(tmp, 0, a, l, tmp.length);
}`, 'java'),
  E('dijkstra-java', "Dijkstra (Java)", 'Other Languages', 'shortestPaths', 'dijkstra', 'dijkstra', `int[] shortestPaths(List<List<int[]>> adj, int src) {
    int[] dist = new int[adj.size()];
    Arrays.fill(dist, Integer.MAX_VALUE);
    dist[src] = 0;
    PriorityQueue<int[]> pq = new PriorityQueue<>((x, y) -> x[1] - y[1]);
    pq.offer(new int[]{src, 0});
    while (!pq.isEmpty()) {
        int[] cur = pq.poll();
        int u = cur[0];
        if (cur[1] > dist[u]) continue;
        for (int[] e : adj.get(u)) {
            if (dist[u] + e[1] < dist[e[0]]) {
                dist[e[0]] = dist[u] + e[1];
                pq.offer(new int[]{e[0], dist[e[0]]});
            }
        }
    }
    return dist;
}`, 'java'),
  E('two-sum-js', 'Two Sum (JavaScript)', 'Other Languages', 'twoSum', 'two-sum', null, `function twoSum(nums, target) {
  const seen = new Map();
  for (let i = 0; i < nums.length; i++) {
    const need = target - nums[i];
    if (seen.has(need)) return [seen.get(need), i];
    seen.set(nums[i], i);
  }
  return [];
}`, 'js'),
  E('kadane-js', "Kadane's (JavaScript)", 'Other Languages', 'maxSubArray', 'maximum-subarray', 'kadane', `function maxSubArray(nums) {
  let cur = nums[0], best = nums[0];
  for (let i = 1; i < nums.length; i++) {
    cur = Math.max(nums[i], cur + nums[i]);
    best = Math.max(best, cur);
  }
  return best;
}`, 'js'),
  E('reverse-list-java', 'Reverse Linked List (Java)', 'Other Languages', 'reverseList', 'reverse-list', null, `public ListNode reverseList(ListNode head) {
    ListNode prev = null, cur = head;
    while (cur != null) {
        ListNode next = cur.next;
        cur.next = prev;
        prev = cur;
        cur = next;
    }
    return prev;
}`, 'java'),

  // ================= NEGATIVE CONTROLS (should be no match) =================
  E('ctrl-hello', 'Control: print statements', 'Negative Controls', [], null, null, `x = 5
y = x + 2
print(y)`),
  E('ctrl-class', 'Control: plain data class', 'Negative Controls', [], null, null, `class User:
    def __init__(self, name, email):
        self.name = name
        self.email = email
    def greet(self):
        return "Hi " + self.name`),
  E('ctrl-api', 'Control: Flask route', 'Negative Controls', 'get_user', null, null, `from flask import Flask, jsonify
app = Flask(__name__)
@app.route('/users/<int:uid>')
def get_user(uid):
    return jsonify({'id': uid, 'name': 'test'})`),
  E('ctrl-file', 'Control: read a CSV', 'Negative Controls', 'load_rows', null, null, `import csv
def load_rows(path):
    with open(path) as f:
        return [row for row in csv.DictReader(f)]`),
  E('ctrl-sum', 'Control: sum a list', 'Negative Controls', 'total', null, null, `def total(items):
    s = 0
    for x in items:
        s += x
    return s`),
];

const ANON = ['solve', 'helper', 'helper2', 'helper3'];

// Strip the author's function names so the detector has to rely on structure.
export function anonymize(entry) {
  let code = entry.code;
  entry.fns.forEach((fn, i) => {
    code = code.replace(new RegExp('\\b' + fn + '\\b', 'g'), ANON[i] || 'helper' + i);
  });
  return code;
}
