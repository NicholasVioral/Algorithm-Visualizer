// Benchmark corpus for the algorithm detector.
//
// Each case has the key it should be detected as and a variant:
//   named  - written the usual way, with the usual function name
//   blind  - generic names (solve, f, helper), no comments: structure only
//   trap   - names or comments that point at the wrong algorithm
// Languages are mixed on purpose (py, js, java, cpp) so the detector cannot
// lean on one syntax.

export const corpus = [
  // ---------------- Sorting ----------------
  { expect: 'bubble', lang: 'js', variant: 'named', code: `function bubbleSort(arr) {
  for (let i = 0; i < arr.length; i++) {
    for (let j = 0; j < arr.length - i - 1; j++) {
      if (arr[j] > arr[j + 1]) {
        const t = arr[j]; arr[j] = arr[j + 1]; arr[j + 1] = t;
      }
    }
  }
  return arr;
}` },
  { expect: 'bubble', lang: 'java', variant: 'blind', code: `void solve(int[] a) {
    int n = a.length;
    boolean changed = true;
    while (changed) {
        changed = false;
        for (int k = 0; k + 1 < n; k++) {
            if (a[k] > a[k + 1]) {
                int t = a[k]; a[k] = a[k + 1]; a[k + 1] = t;
                changed = true;
            }
        }
        n--;
    }
}` },
  { expect: 'insertion', lang: 'js', variant: 'named', code: `function insertionSort(arr) {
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
}` },
  { expect: 'insertion', lang: 'cpp', variant: 'blind', code: `void solve(vector<int>& a) {
    for (int i = 1; i < a.size(); i++) {
        int cur = a[i];
        int j = i - 1;
        while (j >= 0 && a[j] > cur) {
            a[j + 1] = a[j];
            j--;
        }
        a[j + 1] = cur;
    }
}` },
  { expect: 'selection', lang: 'java', variant: 'named', code: `void selectionSort(int[] arr) {
    for (int i = 0; i < arr.length - 1; i++) {
        int minIdx = i;
        for (int j = i + 1; j < arr.length; j++) {
            if (arr[j] < arr[minIdx]) minIdx = j;
        }
        int t = arr[minIdx]; arr[minIdx] = arr[i]; arr[i] = t;
    }
}` },
  { expect: 'selection', lang: 'py', variant: 'blind', code: `def solve(a):
    for i in range(len(a)):
        m = i
        for j in range(i + 1, len(a)):
            if a[j] < a[m]:
                m = j
        a[i], a[m] = a[m], a[i]
    return a` },
  { expect: 'merge', lang: 'js', variant: 'named', code: `function mergeSort(arr) {
  if (arr.length <= 1) return arr;
  const mid = Math.floor(arr.length / 2);
  const left = mergeSort(arr.slice(0, mid));
  const right = mergeSort(arr.slice(mid));
  const out = [];
  let i = 0, j = 0;
  while (i < left.length && j < right.length) {
    out.push(left[i] <= right[j] ? left[i++] : right[j++]);
  }
  return out.concat(left.slice(i), right.slice(j));
}` },
  { expect: 'merge', lang: 'py', variant: 'blind', code: `def solve(a):
    if len(a) < 2:
        return a
    m = len(a) // 2
    x = solve(a[:m])
    y = solve(a[m:])
    res = []
    i = j = 0
    while i < len(x) and j < len(y):
        if x[i] <= y[j]:
            res.append(x[i]); i += 1
        else:
            res.append(y[j]); j += 1
    return res + x[i:] + y[j:]` },
  { expect: 'quick', lang: 'java', variant: 'named', code: `void quickSort(int[] a, int low, int high) {
    if (low < high) {
        int p = partition(a, low, high);
        quickSort(a, low, p - 1);
        quickSort(a, p + 1, high);
    }
}
int partition(int[] a, int low, int high) {
    int pivot = a[high];
    int i = low - 1;
    for (int j = low; j < high; j++) {
        if (a[j] < pivot) { i++; int t = a[i]; a[i] = a[j]; a[j] = t; }
    }
    int t = a[i + 1]; a[i + 1] = a[high]; a[high] = t;
    return i + 1;
}` },
  { expect: 'quick', lang: 'py', variant: 'blind', code: `def solve(a):
    if len(a) <= 1:
        return a
    p = a[len(a) // 2]
    less = [x for x in a if x < p]
    eq = [x for x in a if x == p]
    more = [x for x in a if x > p]
    return solve(less) + eq + solve(more)` },
  { expect: 'heap', lang: 'cpp', variant: 'named', code: `void heapify(vector<int>& a, int n, int i) {
    int largest = i, l = 2 * i + 1, r = 2 * i + 2;
    if (l < n && a[l] > a[largest]) largest = l;
    if (r < n && a[r] > a[largest]) largest = r;
    if (largest != i) { swap(a[i], a[largest]); heapify(a, n, largest); }
}
void heapSort(vector<int>& a) {
    int n = a.size();
    for (int i = n / 2 - 1; i >= 0; i--) heapify(a, n, i);
    for (int i = n - 1; i > 0; i--) { swap(a[0], a[i]); heapify(a, i, 0); }
}` },
  { expect: 'heap', lang: 'js', variant: 'blind', code: `function down(a, n, i) {
  while (true) {
    let big = i;
    const l = 2 * i + 1, r = 2 * i + 2;
    if (l < n && a[l] > a[big]) big = l;
    if (r < n && a[r] > a[big]) big = r;
    if (big === i) return;
    [a[i], a[big]] = [a[big], a[i]];
    i = big;
  }
}
function solve(a) {
  for (let i = Math.floor(a.length / 2) - 1; i >= 0; i--) down(a, a.length, i);
  for (let end = a.length - 1; end > 0; end--) {
    [a[0], a[end]] = [a[end], a[0]];
    down(a, end, 0);
  }
  return a;
}` },

  // ---------------- Searching ----------------
  { expect: 'binary', lang: 'java', variant: 'named', code: `int binarySearch(int[] nums, int target) {
    int left = 0, right = nums.length - 1;
    while (left <= right) {
        int mid = left + (right - left) / 2;
        if (nums[mid] == target) return mid;
        if (nums[mid] < target) left = mid + 1;
        else right = mid - 1;
    }
    return -1;
}` },
  { expect: 'binary', lang: 'js', variant: 'blind', code: `function solve(a, t) {
  let lo = 0, hi = a.length - 1;
  while (lo <= hi) {
    const m = (lo + hi) >> 1;
    if (a[m] === t) return m;
    if (a[m] < t) lo = m + 1; else hi = m - 1;
  }
  return -1;
}` },
  { expect: 'linear', lang: 'js', variant: 'named', code: `function linearSearch(arr, target) {
  for (let i = 0; i < arr.length; i++) {
    if (arr[i] === target) return i;
  }
  return -1;
}` },
  { expect: 'linear', lang: 'cpp', variant: 'blind', code: `int solve(vector<int>& a, int x) {
    for (int i = 0; i < a.size(); i++) {
        if (a[i] == x) return i;
    }
    return -1;
}` },

  // ---------------- Graph ----------------
  { expect: 'bfs', lang: 'js', variant: 'named', code: `function bfs(graph, start) {
  const visited = new Set([start]);
  const queue = [start];
  while (queue.length) {
    const node = queue.shift();
    for (const nb of graph[node]) {
      if (!visited.has(nb)) { visited.add(nb); queue.push(nb); }
    }
  }
  return visited;
}` },
  { expect: 'bfs', lang: 'java', variant: 'blind', code: `List<Integer> solve(Map<Integer, List<Integer>> g, int s) {
    List<Integer> order = new ArrayList<>();
    Set<Integer> seen = new HashSet<>();
    Deque<Integer> q = new ArrayDeque<>();
    q.offer(s); seen.add(s);
    while (!q.isEmpty()) {
        int u = q.poll();
        order.add(u);
        for (int v : g.get(u)) if (seen.add(v)) q.offer(v);
    }
    return order;
}` },
  { expect: 'dfs', lang: 'js', variant: 'named', code: `function dfs(graph, node, visited = new Set()) {
  visited.add(node);
  for (const nb of graph[node]) {
    if (!visited.has(nb)) dfs(graph, nb, visited);
  }
  return visited;
}` },
  { expect: 'dfs', lang: 'py', variant: 'blind', code: `def solve(g, s):
    seen = set()
    st = [s]
    order = []
    while st:
        u = st.pop()
        if u in seen:
            continue
        seen.add(u)
        order.append(u)
        for v in g[u]:
            st.append(v)
    return order` },
  { expect: 'dijkstra', lang: 'java', variant: 'named', code: `int[] dijkstra(List<int[]>[] graph, int src) {
    int[] dist = new int[graph.length];
    Arrays.fill(dist, Integer.MAX_VALUE);
    dist[src] = 0;
    PriorityQueue<int[]> pq = new PriorityQueue<>((a, b) -> a[1] - b[1]);
    pq.add(new int[]{src, 0});
    while (!pq.isEmpty()) {
        int[] cur = pq.poll();
        for (int[] e : graph[cur[0]]) {
            if (dist[cur[0]] + e[1] < dist[e[0]]) {
                dist[e[0]] = dist[cur[0]] + e[1];
                pq.add(new int[]{e[0], dist[e[0]]});
            }
        }
    }
    return dist;
}` },
  { expect: 'dijkstra', lang: 'py', variant: 'blind', code: `import heapq
def solve(g, s):
    best = {v: float('inf') for v in g}
    best[s] = 0
    h = [(0, s)]
    while h:
        d, u = heapq.heappop(h)
        if d > best[u]:
            continue
        for v, w in g[u]:
            if d + w < best[v]:
                best[v] = d + w
                heapq.heappush(h, (best[v], v))
    return best` },
  { expect: 'number-of-islands', lang: 'js', variant: 'named', code: `function numIslands(grid) {
  let count = 0;
  const sink = (r, c) => {
    if (r < 0 || c < 0 || r >= grid.length || c >= grid[0].length || grid[r][c] !== '1') return;
    grid[r][c] = '0';
    sink(r + 1, c); sink(r - 1, c); sink(r, c + 1); sink(r, c - 1);
  };
  for (let r = 0; r < grid.length; r++)
    for (let c = 0; c < grid[0].length; c++)
      if (grid[r][c] === '1') { count++; sink(r, c); }
  return count;
}` },
  { expect: 'number-of-islands', lang: 'py', variant: 'blind', code: `def solve(g):
    rows, cols = len(g), len(g[0])
    def go(r, c):
        if r < 0 or c < 0 or r >= rows or c >= cols or g[r][c] != '1':
            return
        g[r][c] = '0'
        go(r + 1, c); go(r - 1, c); go(r, c + 1); go(r, c - 1)
    n = 0
    for r in range(rows):
        for c in range(cols):
            if g[r][c] == '1':
                n += 1
                go(r, c)
    return n` },
  { expect: 'course-schedule', lang: 'java', variant: 'named', code: `boolean canFinish(int numCourses, int[][] prerequisites) {
    int[] indegree = new int[numCourses];
    List<List<Integer>> adj = new ArrayList<>();
    for (int i = 0; i < numCourses; i++) adj.add(new ArrayList<>());
    for (int[] p : prerequisites) { adj.get(p[1]).add(p[0]); indegree[p[0]]++; }
    Queue<Integer> q = new LinkedList<>();
    for (int i = 0; i < numCourses; i++) if (indegree[i] == 0) q.add(i);
    int done = 0;
    while (!q.isEmpty()) {
        int c = q.poll(); done++;
        for (int nx : adj.get(c)) if (--indegree[nx] == 0) q.add(nx);
    }
    return done == numCourses;
}` },
  { expect: 'course-schedule', lang: 'py', variant: 'blind', code: `from collections import deque
def solve(n, edges):
    indeg = [0] * n
    adj = [[] for _ in range(n)]
    for a, b in edges:
        adj[b].append(a)
        indeg[a] += 1
    q = deque(i for i in range(n) if indeg[i] == 0)
    seen = 0
    while q:
        u = q.popleft()
        seen += 1
        for v in adj[u]:
            indeg[v] -= 1
            if indeg[v] == 0:
                q.append(v)
    return seen == n` },
  { expect: 'clone-graph', lang: 'js', variant: 'named', code: `function cloneGraph(node) {
  if (!node) return null;
  const copies = new Map();
  const copy = (n) => {
    if (copies.has(n)) return copies.get(n);
    const c = new Node(n.val);
    copies.set(n, c);
    for (const nb of n.neighbors) c.neighbors.push(copy(nb));
    return c;
  };
  return copy(node);
}` },
  { expect: 'clone-graph', lang: 'py', variant: 'blind', code: `def solve(node):
    if not node:
        return None
    old_to_new = {}
    def go(n):
        if n in old_to_new:
            return old_to_new[n]
        c = Node(n.val)
        old_to_new[n] = c
        for nb in n.neighbors:
            c.neighbors.append(go(nb))
        return c
    return go(node)` },

  // ---------------- Trees ----------------
  { expect: 'invert-tree', lang: 'js', variant: 'named', code: `function invertTree(root) {
  if (!root) return null;
  const tmp = root.left;
  root.left = invertTree(root.right);
  root.right = invertTree(tmp);
  return root;
}` },
  { expect: 'invert-tree', lang: 'py', variant: 'blind', code: `def solve(node):
    if node is None:
        return None
    node.left, node.right = solve(node.right), solve(node.left)
    return node` },
  { expect: 'max-depth-tree', lang: 'java', variant: 'named', code: `int maxDepth(TreeNode root) {
    if (root == null) return 0;
    return 1 + Math.max(maxDepth(root.left), maxDepth(root.right));
}` },
  { expect: 'max-depth-tree', lang: 'py', variant: 'blind', code: `def solve(node):
    if not node:
        return 0
    return max(solve(node.left), solve(node.right)) + 1` },
  { expect: 'max-depth-tree', lang: 'cpp', variant: 'blind', code: `int go(TreeNode* t) {
    if (t == nullptr) return 0;
    int a = go(t->left);
    int b = go(t->right);
    return std::max(a, b) + 1;
}` },
  { expect: 'max-depth-tree', lang: 'js', variant: 'blind', code: `const go = (n) => {
  if (!n) return 0;
  const x = go(n.left);
  const y = go(n.right);
  return Math.max(x, y) + 1;
};` },
  // Diameter and Balanced Tree share max-depth's shape but have no visualizer: no match expected.
  { expect: null, lang: 'py', variant: 'trap', code: `def go(root):
    best = 0
    def h(n):
        nonlocal best
        if not n: return 0
        l = h(n.left)
        r = h(n.right)
        best = max(best, l + r)
        return max(l, r) + 1
    h(root)
    return best` },
  { expect: null, lang: 'py', variant: 'trap', code: `def go(root):
    def h(n):
        if not n: return 0
        a, b = h(n.left), h(n.right)
        if a < 0 or b < 0 or abs(a - b) > 1: return -1
        return 1 + max(a, b)
    return h(root) >= 0` },
  { expect: 'invert-tree', lang: 'java', variant: 'blind', code: `TreeNode go(TreeNode t) {
    if (t == null) return null;
    TreeNode l = go(t.left);
    TreeNode r = go(t.right);
    t.left = r;
    t.right = l;
    return t;
}` },
  { expect: 'house-robber', lang: 'cpp', variant: 'blind', code: `int go(vector<int>& a) {
    int take = 0, skip = 0;
    for (int x : a) {
        int t = skip + x;
        skip = max(skip, take);
        take = t;
    }
    return max(take, skip);
}` },
  { expect: 'insert-interval', lang: 'java', variant: 'blind', code: `int[][] go(int[][] iv, int[] add) {
    List<int[]> out = new ArrayList<>();
    int i = 0, n = iv.length;
    while (i < n && iv[i][1] < add[0]) out.add(iv[i++]);
    while (i < n && iv[i][0] <= add[1]) {
        add[0] = Math.min(add[0], iv[i][0]);
        add[1] = Math.max(add[1], iv[i][1]);
        i++;
    }
    out.add(add);
    while (i < n) out.add(iv[i++]);
    return out.toArray(new int[0][]);
}` },
  { expect: 'merge-two-lists', lang: 'py', variant: 'blind', code: `def go(a, b):
    if not a or not b:
        return a or b
    if a.val > b.val:
        a, b = b, a
    a.next = go(a.next, b)
    return a` },
  { expect: 'valid-anagram', lang: 'js', variant: 'blind', code: `const go = (s, t) => {
  if (s.length !== t.length) return false;
  const count = {};
  for (const ch of s) count[ch] = (count[ch] || 0) + 1;
  for (const ch of t) {
    if (!count[ch]) return false;
    count[ch]--;
  }
  return true;
};` },
  { expect: 'reorder-list', lang: 'js', variant: 'blind', code: `function go(head) {
  const nodes = [];
  for (let n = head; n; n = n.next) nodes.push(n);
  let i = 0, j = nodes.length - 1;
  while (i < j) {
    nodes[i].next = nodes[j];
    i++;
    if (i === j) break;
    nodes[j].next = nodes[i];
    j--;
  }
  if (nodes.length) nodes[i].next = null;
}` },
  { expect: 'validate-bst', lang: 'cpp', variant: 'blind', code: `bool go(TreeNode* root) {
    stack<TreeNode*> st;
    TreeNode* prev = nullptr;
    TreeNode* cur = root;
    while (cur || !st.empty()) {
        while (cur) { st.push(cur); cur = cur->left; }
        cur = st.top(); st.pop();
        if (prev && prev->val >= cur->val) return false;
        prev = cur;
        cur = cur->right;
    }
    return true;
}` },
  { expect: 'level-order', lang: 'java', variant: 'named', code: `List<List<Integer>> levelOrder(TreeNode root) {
    List<List<Integer>> res = new ArrayList<>();
    if (root == null) return res;
    Queue<TreeNode> queue = new LinkedList<>();
    queue.add(root);
    while (!queue.isEmpty()) {
        int size = queue.size();
        List<Integer> level = new ArrayList<>();
        for (int i = 0; i < size; i++) {
            TreeNode n = queue.poll();
            level.add(n.val);
            if (n.left != null) queue.add(n.left);
            if (n.right != null) queue.add(n.right);
        }
        res.add(level);
    }
    return res;
}` },
  { expect: 'level-order', lang: 'py', variant: 'blind', code: `from collections import deque
def solve(root):
    out = []
    q = deque([root]) if root else deque()
    while q:
        row = []
        for _ in range(len(q)):
            n = q.popleft()
            row.append(n.val)
            if n.left: q.append(n.left)
            if n.right: q.append(n.right)
        out.append(row)
    return out` },
  { expect: 'level-order', lang: 'js', variant: 'blind', code: `function go(root) {
  const rows = [];
  let layer = root ? [root] : [];
  while (layer.length) {
    rows.push(layer.map((n) => n.val));
    layer = layer.flatMap((n) => [n.left, n.right].filter(Boolean));
  }
  return rows;
}` },
  { expect: 'level-order', lang: 'py', variant: 'blind', code: `def go(node, d=0, acc=None):
    if acc is None:
        acc = []
    if not node:
        return acc
    if d == len(acc):
        acc.append([])
    acc[d].append(node.val)
    go(node.left, d + 1, acc)
    go(node.right, d + 1, acc)
    return acc` },
  { expect: 'level-order', lang: 'js', variant: 'named', code: `function levelOrder(root) {
  const levels = [];
  const visit = (node, depth) => {
    if (!node) return;
    if (levels.length === depth) levels.push([]);
    levels[depth].push(node.val);
    visit(node.left, depth + 1);
    visit(node.right, depth + 1);
  };
  visit(root, 0);
  return levels;
}` },
  { expect: 'level-order', lang: 'cpp', variant: 'blind', code: `vector<vector<int>> go(TreeNode* root) {
    vector<vector<int>> out;
    if (!root) return out;
    queue<TreeNode*> q;
    q.push(root);
    while (!q.empty()) {
        int k = q.size();
        vector<int> row;
        while (k--) {
            TreeNode* t = q.front(); q.pop();
            row.push_back(t->val);
            if (t->left) q.push(t->left);
            if (t->right) q.push(t->right);
        }
        out.push_back(row);
    }
    return out;
}` },
  { expect: 'validate-bst', lang: 'js', variant: 'named', code: `function isValidBST(root, lo = -Infinity, hi = Infinity) {
  if (!root) return true;
  if (root.val <= lo || root.val >= hi) return false;
  return isValidBST(root.left, lo, root.val) && isValidBST(root.right, root.val, hi);
}` },
  { expect: 'validate-bst', lang: 'py', variant: 'blind', code: `def solve(node, lo=float('-inf'), hi=float('inf')):
    if not node:
        return True
    if not (lo < node.val < hi):
        return False
    return solve(node.left, lo, node.val) and solve(node.right, node.val, hi)` },
  { expect: 'same-tree', lang: 'java', variant: 'named', code: `boolean isSameTree(TreeNode p, TreeNode q) {
    if (p == null && q == null) return true;
    if (p == null || q == null || p.val != q.val) return false;
    return isSameTree(p.left, q.left) && isSameTree(p.right, q.right);
}` },
  { expect: 'same-tree', lang: 'py', variant: 'blind', code: `def solve(a, b):
    if not a and not b:
        return True
    if not a or not b or a.val != b.val:
        return False
    return solve(a.left, b.left) and solve(a.right, b.right)` },

  // ---------------- Recursion / DP ----------------
  { expect: 'fibonacci', lang: 'js', variant: 'named', code: `function fib(n) {
  if (n <= 1) return n;
  return fib(n - 1) + fib(n - 2);
}` },
  { expect: 'fibonacci', lang: 'java', variant: 'blind', code: `int solve(int n) {
    if (n < 2) return n;
    return solve(n - 1) + solve(n - 2);
}` },
  { expect: 'fibonacci-dp', lang: 'js', variant: 'named', code: `function fibonacci(n) {
  const dp = [0, 1];
  for (let i = 2; i <= n; i++) dp[i] = dp[i - 1] + dp[i - 2];
  return dp[n];
}` },
  { expect: 'coin-change', lang: 'java', variant: 'named', code: `int coinChange(int[] coins, int amount) {
    int[] dp = new int[amount + 1];
    Arrays.fill(dp, amount + 1);
    dp[0] = 0;
    for (int a = 1; a <= amount; a++)
        for (int c : coins)
            if (c <= a) dp[a] = Math.min(dp[a], dp[a - c] + 1);
    return dp[amount] > amount ? -1 : dp[amount];
}` },
  { expect: 'coin-change', lang: 'py', variant: 'blind', code: `def solve(vals, total):
    best = [float('inf')] * (total + 1)
    best[0] = 0
    for t in range(1, total + 1):
        for v in vals:
            if v <= t:
                best[t] = min(best[t], best[t - v] + 1)
    return -1 if best[total] == float('inf') else best[total]` },
  { expect: 'climbing-stairs', lang: 'js', variant: 'named', code: `function climbStairs(n) {
  let a = 1, b = 1;
  for (let i = 2; i <= n; i++) { const c = a + b; a = b; b = c; }
  return b;
}` },
  { expect: 'house-robber', lang: 'java', variant: 'named', code: `int rob(int[] nums) {
    int prev = 0, curr = 0;
    for (int x : nums) {
        int next = Math.max(curr, prev + x);
        prev = curr;
        curr = next;
    }
    return curr;
}` },
  { expect: 'house-robber', lang: 'py', variant: 'blind', code: `def solve(a):
    dp = [0] * (len(a) + 1)
    if a:
        dp[1] = a[0]
    for i in range(2, len(a) + 1):
        dp[i] = max(dp[i - 1], dp[i - 2] + a[i - 1])
    return dp[len(a)]` },
  { expect: 'longest-common-subsequence', lang: 'js', variant: 'named', code: `function longestCommonSubsequence(text1, text2) {
  const m = text1.length, n = text2.length;
  const dp = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(0));
  for (let i = 1; i <= m; i++)
    for (let j = 1; j <= n; j++)
      dp[i][j] = text1[i - 1] === text2[j - 1] ? dp[i - 1][j - 1] + 1 : Math.max(dp[i - 1][j], dp[i][j - 1]);
  return dp[m][n];
}` },
  { expect: 'longest-common-subsequence', lang: 'py', variant: 'blind', code: `def solve(a, b):
    t = [[0] * (len(b) + 1) for _ in range(len(a) + 1)]
    for i in range(1, len(a) + 1):
        for j in range(1, len(b) + 1):
            if a[i - 1] == b[j - 1]:
                t[i][j] = t[i - 1][j - 1] + 1
            else:
                t[i][j] = max(t[i - 1][j], t[i][j - 1])
    return t[len(a)][len(b)]` },
  { expect: 'longest-increasing-subsequence', lang: 'java', variant: 'named', code: `int lengthOfLIS(int[] nums) {
    int[] dp = new int[nums.length];
    Arrays.fill(dp, 1);
    int best = 1;
    for (int i = 1; i < nums.length; i++)
        for (int j = 0; j < i; j++)
            if (nums[j] < nums[i]) dp[i] = Math.max(dp[i], dp[j] + 1);
    for (int v : dp) best = Math.max(best, v);
    return best;
}` },
  { expect: 'longest-increasing-subsequence', lang: 'py', variant: 'blind', code: `import bisect
def solve(a):
    tails = []
    for x in a:
        i = bisect.bisect_left(tails, x)
        if i == len(tails):
            tails.append(x)
        else:
            tails[i] = x
    return len(tails)` },
  { expect: 'word-break', lang: 'js', variant: 'named', code: `function wordBreak(s, wordDict) {
  const words = new Set(wordDict);
  const dp = new Array(s.length + 1).fill(false);
  dp[0] = true;
  for (let i = 1; i <= s.length; i++)
    for (let j = 0; j < i; j++)
      if (dp[j] && words.has(s.slice(j, i))) { dp[i] = true; break; }
  return dp[s.length];
}` },
  { expect: 'word-break', lang: 'py', variant: 'blind', code: `def solve(s, words):
    ok = [False] * (len(s) + 1)
    ok[0] = True
    for i in range(1, len(s) + 1):
        for w in words:
            if i >= len(w) and ok[i - len(w)] and s[i - len(w):i] == w:
                ok[i] = True
    return ok[len(s)]` },
  { expect: 'unique-paths', lang: 'java', variant: 'named', code: `int uniquePaths(int m, int n) {
    int[][] dp = new int[m][n];
    for (int i = 0; i < m; i++) dp[i][0] = 1;
    for (int j = 0; j < n; j++) dp[0][j] = 1;
    for (int i = 1; i < m; i++)
        for (int j = 1; j < n; j++)
            dp[i][j] = dp[i - 1][j] + dp[i][j - 1];
    return dp[m - 1][n - 1];
}` },
  { expect: 'unique-paths', lang: 'py', variant: 'blind', code: `def solve(rows, cols):
    grid = [[1] * cols for _ in range(rows)]
    for r in range(1, rows):
        for c in range(1, cols):
            grid[r][c] = grid[r - 1][c] + grid[r][c - 1]
    return grid[rows - 1][cols - 1]` },
  { expect: 'jump-game', lang: 'js', variant: 'named', code: `function canJump(nums) {
  let reach = 0;
  for (let i = 0; i < nums.length; i++) {
    if (i > reach) return false;
    reach = Math.max(reach, i + nums[i]);
  }
  return true;
}` },
  { expect: 'jump-game', lang: 'py', variant: 'blind', code: `def solve(a):
    goal = len(a) - 1
    for i in range(len(a) - 1, -1, -1):
        if i + a[i] >= goal:
            goal = i
    return goal == 0` },

  // ---------------- Arrays ----------------
  { expect: 'two-sum', lang: 'js', variant: 'named', code: `function twoSum(nums, target) {
  const seen = new Map();
  for (let i = 0; i < nums.length; i++) {
    const need = target - nums[i];
    if (seen.has(need)) return [seen.get(need), i];
    seen.set(nums[i], i);
  }
  return [];
}` },
  { expect: 'two-sum', lang: 'java', variant: 'blind', code: `int[] solve(int[] a, int t) {
    Map<Integer, Integer> idx = new HashMap<>();
    for (int i = 0; i < a.length; i++) {
        if (idx.containsKey(t - a[i])) return new int[]{idx.get(t - a[i]), i};
        idx.put(a[i], i);
    }
    return new int[0];
}` },
  { expect: '3sum', lang: 'java', variant: 'named', code: `List<List<Integer>> threeSum(int[] nums) {
    Arrays.sort(nums);
    List<List<Integer>> res = new ArrayList<>();
    for (int i = 0; i < nums.length - 2; i++) {
        if (i > 0 && nums[i] == nums[i - 1]) continue;
        int l = i + 1, r = nums.length - 1;
        while (l < r) {
            int s = nums[i] + nums[l] + nums[r];
            if (s == 0) { res.add(Arrays.asList(nums[i], nums[l], nums[r])); l++; r--; }
            else if (s < 0) l++; else r--;
        }
    }
    return res;
}` },
  { expect: '3sum', lang: 'py', variant: 'blind', code: `def solve(a):
    a.sort()
    out = []
    for i in range(len(a) - 2):
        if i and a[i] == a[i - 1]:
            continue
        lo, hi = i + 1, len(a) - 1
        while lo < hi:
            s = a[i] + a[lo] + a[hi]
            if s == 0:
                out.append([a[i], a[lo], a[hi]])
                lo += 1; hi -= 1
            elif s < 0:
                lo += 1
            else:
                hi -= 1
    return out` },
  { expect: 'container-most-water', lang: 'js', variant: 'named', code: `function maxArea(height) {
  let l = 0, r = height.length - 1, best = 0;
  while (l < r) {
    best = Math.max(best, Math.min(height[l], height[r]) * (r - l));
    if (height[l] < height[r]) l++; else r--;
  }
  return best;
}` },
  { expect: 'container-most-water', lang: 'py', variant: 'blind', code: `def solve(h):
    i, j = 0, len(h) - 1
    res = 0
    while i < j:
        res = max(res, (j - i) * min(h[i], h[j]))
        if h[i] < h[j]:
            i += 1
        else:
            j -= 1
    return res` },
  { expect: 'maximum-subarray', lang: 'java', variant: 'named', code: `int maxSubArray(int[] nums) {
    int cur = nums[0], best = nums[0];
    for (int i = 1; i < nums.length; i++) {
        cur = Math.max(nums[i], cur + nums[i]);
        best = Math.max(best, cur);
    }
    return best;
}` },
  { expect: 'maximum-subarray', lang: 'py', variant: 'blind', code: `def solve(a):
    run = best = a[0]
    for x in a[1:]:
        run = max(x, run + x)
        best = max(best, run)
    return best` },
  { expect: 'maximum-product-subarray', lang: 'js', variant: 'named', code: `function maxProduct(nums) {
  let hi = nums[0], lo = nums[0], best = nums[0];
  for (let i = 1; i < nums.length; i++) {
    const x = nums[i];
    const a = hi * x, b = lo * x;
    hi = Math.max(x, a, b);
    lo = Math.min(x, a, b);
    best = Math.max(best, hi);
  }
  return best;
}` },
  { expect: 'maximum-product-subarray', lang: 'py', variant: 'blind', code: `def solve(a):
    big = small = res = a[0]
    for x in a[1:]:
        cands = (x, big * x, small * x)
        big, small = max(cands), min(cands)
        res = max(res, big)
    return res` },
  { expect: 'product-except-self', lang: 'java', variant: 'named', code: `int[] productExceptSelf(int[] nums) {
    int n = nums.length;
    int[] out = new int[n];
    out[0] = 1;
    for (int i = 1; i < n; i++) out[i] = out[i - 1] * nums[i - 1];
    int suffix = 1;
    for (int i = n - 1; i >= 0; i--) { out[i] *= suffix; suffix *= nums[i]; }
    return out;
}` },
  { expect: 'product-except-self', lang: 'py', variant: 'blind', code: `def solve(a):
    n = len(a)
    res = [1] * n
    p = 1
    for i in range(n):
        res[i] = p
        p *= a[i]
    p = 1
    for i in range(n - 1, -1, -1):
        res[i] *= p
        p *= a[i]
    return res` },
  { expect: 'contains-duplicate', lang: 'js', variant: 'named', code: `function containsDuplicate(nums) {
  return new Set(nums).size !== nums.length;
}` },
  { expect: 'contains-duplicate', lang: 'java', variant: 'blind', code: `boolean solve(int[] a) {
    Set<Integer> seen = new HashSet<>();
    for (int x : a) {
        if (seen.contains(x)) return true;
        seen.add(x);
    }
    return false;
}` },

  // ---------------- Strings ----------------
  { expect: 'group-anagrams', lang: 'js', variant: 'named', code: `function groupAnagrams(strs) {
  const groups = new Map();
  for (const s of strs) {
    const key = s.split('').sort().join('');
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(s);
  }
  return [...groups.values()];
}` },
  { expect: 'group-anagrams', lang: 'py', variant: 'blind', code: `from collections import defaultdict
def solve(words):
    buckets = defaultdict(list)
    for w in words:
        buckets[''.join(sorted(w))].append(w)
    return list(buckets.values())` },
  { expect: 'valid-anagram', lang: 'java', variant: 'named', code: `boolean isAnagram(String s, String t) {
    if (s.length() != t.length()) return false;
    int[] count = new int[26];
    for (int i = 0; i < s.length(); i++) {
        count[s.charAt(i) - 'a']++;
        count[t.charAt(i) - 'a']--;
    }
    for (int c : count) if (c != 0) return false;
    return true;
}` },
  { expect: 'valid-anagram', lang: 'py', variant: 'blind', code: `def solve(a, b):
    return sorted(a) == sorted(b)` },
  { expect: 'valid-parentheses', lang: 'js', variant: 'named', code: `function isValid(s) {
  const stack = [];
  const pairs = { ')': '(', ']': '[', '}': '{' };
  for (const ch of s) {
    if (pairs[ch]) {
      if (stack.pop() !== pairs[ch]) return false;
    } else {
      stack.push(ch);
    }
  }
  return stack.length === 0;
}` },
  { expect: 'valid-parentheses', lang: 'java', variant: 'blind', code: `boolean solve(String s) {
    Deque<Character> st = new ArrayDeque<>();
    for (char c : s.toCharArray()) {
        if (c == '(') st.push(')');
        else if (c == '[') st.push(']');
        else if (c == '{') st.push('}');
        else if (st.isEmpty() || st.pop() != c) return false;
    }
    return st.isEmpty();
}` },
  { expect: 'valid-palindrome', lang: 'js', variant: 'named', code: `function isPalindrome(s) {
  const t = s.toLowerCase().replace(/[^a-z0-9]/g, '');
  let l = 0, r = t.length - 1;
  while (l < r) {
    if (t[l] !== t[r]) return false;
    l++; r--;
  }
  return true;
}` },
  { expect: 'valid-palindrome', lang: 'py', variant: 'blind', code: `def solve(s):
    cleaned = [c.lower() for c in s if c.isalnum()]
    return cleaned == cleaned[::-1]` },
  { expect: 'longest-substring', lang: 'java', variant: 'named', code: `int lengthOfLongestSubstring(String s) {
    Set<Character> window = new HashSet<>();
    int left = 0, best = 0;
    for (int right = 0; right < s.length(); right++) {
        while (window.contains(s.charAt(right))) window.remove(s.charAt(left++));
        window.add(s.charAt(right));
        best = Math.max(best, right - left + 1);
    }
    return best;
}` },
  { expect: 'longest-substring', lang: 'py', variant: 'blind', code: `def solve(s):
    last = {}
    start = best = 0
    for i, c in enumerate(s):
        if c in last and last[c] >= start:
            start = last[c] + 1
        last[c] = i
        best = max(best, i - start + 1)
    return best` },

  // ---------------- Intervals ----------------
  { expect: 'merge-intervals', lang: 'java', variant: 'named', code: `int[][] merge(int[][] intervals) {
    Arrays.sort(intervals, (a, b) -> a[0] - b[0]);
    List<int[]> res = new ArrayList<>();
    for (int[] cur : intervals) {
        if (res.isEmpty() || res.get(res.size() - 1)[1] < cur[0]) res.add(cur);
        else res.get(res.size() - 1)[1] = Math.max(res.get(res.size() - 1)[1], cur[1]);
    }
    return res.toArray(new int[0][]);
}` },
  { expect: 'merge-intervals', lang: 'js', variant: 'blind', code: `function solve(xs) {
  xs.sort((a, b) => a[0] - b[0]);
  const out = [];
  for (const [s, e] of xs) {
    if (out.length && out[out.length - 1][1] >= s) {
      out[out.length - 1][1] = Math.max(out[out.length - 1][1], e);
    } else {
      out.push([s, e]);
    }
  }
  return out;
}` },
  { expect: 'insert-interval', lang: 'py', variant: 'named', code: `def insert(intervals, newInterval):
    res = []
    for i, cur in enumerate(intervals):
        if newInterval[1] < cur[0]:
            res.append(newInterval)
            return res + intervals[i:]
        elif newInterval[0] > cur[1]:
            res.append(cur)
        else:
            newInterval = [min(newInterval[0], cur[0]), max(newInterval[1], cur[1])]
    res.append(newInterval)
    return res` },
  { expect: 'meeting-rooms', lang: 'java', variant: 'named', code: `boolean canAttendMeetings(int[][] intervals) {
    Arrays.sort(intervals, (a, b) -> a[0] - b[0]);
    for (int i = 1; i < intervals.length; i++) {
        if (intervals[i][0] < intervals[i - 1][1]) return false;
    }
    return true;
}` },

  // ---------------- Linked lists ----------------
  { expect: 'reverse-list', lang: 'java', variant: 'named', code: `ListNode reverseList(ListNode head) {
    ListNode prev = null, curr = head;
    while (curr != null) {
        ListNode next = curr.next;
        curr.next = prev;
        prev = curr;
        curr = next;
    }
    return prev;
}` },
  { expect: 'reverse-list', lang: 'py', variant: 'blind', code: `def solve(h):
    p = None
    while h:
        h.next, p, h = p, h, h.next
    return p` },
  { expect: 'merge-two-lists', lang: 'js', variant: 'named', code: `function mergeTwoLists(l1, l2) {
  const dummy = new ListNode(0);
  let tail = dummy;
  while (l1 && l2) {
    if (l1.val < l2.val) { tail.next = l1; l1 = l1.next; }
    else { tail.next = l2; l2 = l2.next; }
    tail = tail.next;
  }
  tail.next = l1 || l2;
  return dummy.next;
}` },
  { expect: 'merge-two-lists', lang: 'py', variant: 'blind', code: `def solve(a, b):
    head = tail = ListNode()
    while a and b:
        if a.val <= b.val:
            tail.next, a = a, a.next
        else:
            tail.next, b = b, b.next
        tail = tail.next
    tail.next = a or b
    return head.next` },
  { expect: 'detect-cycle', lang: 'java', variant: 'named', code: `boolean hasCycle(ListNode head) {
    ListNode slow = head, fast = head;
    while (fast != null && fast.next != null) {
        slow = slow.next;
        fast = fast.next.next;
        if (slow == fast) return true;
    }
    return false;
}` },
  { expect: 'detect-cycle', lang: 'js', variant: 'blind', code: `function solve(h) {
  let a = h, b = h;
  while (b && b.next) {
    a = a.next;
    b = b.next.next;
    if (a === b) return true;
  }
  return false;
}` },
  { expect: 'remove-nth', lang: 'js', variant: 'named', code: `function removeNthFromEnd(head, n) {
  const dummy = new ListNode(0, head);
  let fast = dummy, slow = dummy;
  for (let i = 0; i <= n; i++) fast = fast.next;
  while (fast) { fast = fast.next; slow = slow.next; }
  slow.next = slow.next.next;
  return dummy.next;
}` },
  { expect: 'reorder-list', lang: 'py', variant: 'named', code: `def reorderList(head):
    slow, fast = head, head.next
    while fast and fast.next:
        slow, fast = slow.next, fast.next.next
    second = slow.next
    slow.next = None
    prev = None
    while second:
        second.next, prev, second = prev, second, second.next
    first = head
    while prev:
        first.next, prev.next, first, prev = prev, first.next, first.next, prev.next` },
  { expect: 'merge-k-lists', lang: 'py', variant: 'named', code: `import heapq
def mergeKLists(lists):
    heap = [(l.val, i, l) for i, l in enumerate(lists) if l]
    heapq.heapify(heap)
    dummy = tail = ListNode()
    while heap:
        _, i, node = heapq.heappop(heap)
        tail.next = node
        tail = node
        if node.next:
            heapq.heappush(heap, (node.next.val, i, node.next))
    return dummy.next` },

  // ---------------- Recursion ----------------
  { expect: 'recursion', lang: 'js', variant: 'named', code: `function factorial(n) {
  if (n <= 1) return 1;
  return n * factorial(n - 1);
}` },
  { expect: 'recursion', lang: 'cpp', variant: 'blind', code: `long long solve(int n) {
    if (n == 0) return 1;
    return n * solve(n - 1);
}` },
  { expect: 'tower-hanoi', lang: 'java', variant: 'named', code: `void hanoi(int n, char from, char to, char via) {
    if (n == 0) return;
    hanoi(n - 1, from, via, to);
    System.out.println("Move disk " + n + " from " + from + " to " + to);
    hanoi(n - 1, via, to, from);
}` },
  { expect: 'tower-hanoi', lang: 'py', variant: 'blind', code: `def solve(n, a, b, c, moves):
    if n == 0:
        return
    solve(n - 1, a, c, b, moves)
    moves.append((a, c))
    solve(n - 1, b, a, c, moves)` },

  // ---------------- Traps ----------------
  { expect: 'merge', lang: 'py', variant: 'trap', code: `# Much faster than bubble sort or insertion sort for big inputs.
def merge_sort(a):
    if len(a) <= 1:
        return a
    mid = len(a) // 2
    left, right = merge_sort(a[:mid]), merge_sort(a[mid:])
    out = []
    while left and right:
        out.append(left.pop(0) if left[0] <= right[0] else right.pop(0))
    return out + left + right` },
  { expect: 'quick', lang: 'js', variant: 'trap', code: `// My take on sorting -- not a bubble sort, uses a pivot instead.
function sortArray(a, lo = 0, hi = a.length - 1) {
  if (lo >= hi) return a;
  const pivot = a[hi];
  let i = lo;
  for (let j = lo; j < hi; j++) if (a[j] < pivot) { [a[i], a[j]] = [a[j], a[i]]; i++; }
  [a[i], a[hi]] = [a[hi], a[i]];
  sortArray(a, lo, i - 1);
  sortArray(a, i + 1, hi);
  return a;
}` },
  { expect: 'bfs', lang: 'py', variant: 'trap', code: `"""Unlike DFS, which goes deep using a stack, this explores level by level."""
from collections import deque
def traverse(graph, start):
    seen = {start}
    q = deque([start])
    while q:
        node = q.popleft()
        for nb in graph[node]:
            if nb not in seen:
                seen.add(nb)
                q.append(nb)
    return seen` },
  { expect: 'binary', lang: 'java', variant: 'trap', code: `// Linear search would be O(n); this is O(log n).
int find(int[] a, int target) {
    int lo = 0, hi = a.length - 1;
    while (lo <= hi) {
        int mid = lo + (hi - lo) / 2;
        if (a[mid] == target) return mid;
        else if (a[mid] < target) lo = mid + 1;
        else hi = mid - 1;
    }
    return -1;
}` },
  { expect: 'fibonacci-dp', lang: 'py', variant: 'trap', code: `from functools import lru_cache
# Plain recursion would be exponential; caching fixes that.
@lru_cache(None)
def fib(n):
    if n < 2:
        return n
    return fib(n - 1) + fib(n - 2)` },
  { expect: 'house-robber', lang: 'js', variant: 'trap', code: `// Similar to climbing stairs, but we pick non-adjacent houses.
function rob(nums) {
  let skip = 0, take = 0;
  for (const x of nums) {
    const nextTake = skip + x;
    skip = Math.max(skip, take);
    take = nextTake;
  }
  return Math.max(skip, take);
}` },
  { expect: 'detect-cycle', lang: 'py', variant: 'trap', code: `# Not a reverse linked list -- Floyd's tortoise and hare.
def has_cycle(head):
    slow = fast = head
    while fast and fast.next:
        slow = slow.next
        fast = fast.next.next
        if slow is fast:
            return True
    return False` },
  { expect: null, lang: 'js', variant: 'trap', code: `// TODO: implement quick sort and binary search later
function greet(name) {
  return "Hello, " + name;
}` },

  // ---------------- Moved from the held-out set after fixing ----------------
  { expect: 'merge', lang: 'java', variant: 'blind', code: `void go(int[] a, int l, int r) {
    if (l >= r) return;
    int m = (l + r) / 2;
    go(a, l, m);
    go(a, m + 1, r);
    int[] tmp = new int[r - l + 1];
    int i = l, j = m + 1, k = 0;
    while (i <= m && j <= r) tmp[k++] = a[i] <= a[j] ? a[i++] : a[j++];
    while (i <= m) tmp[k++] = a[i++];
    while (j <= r) tmp[k++] = a[j++];
    for (k = 0; k < tmp.length; k++) a[l + k] = tmp[k];
}` },
  { expect: 'quick', lang: 'cpp', variant: 'blind', code: `int split(vector<int>& a, int lo, int hi) {
    int p = a[hi], i = lo;
    for (int j = lo; j < hi; j++) if (a[j] <= p) swap(a[i++], a[j]);
    swap(a[i], a[hi]);
    return i;
}
void go(vector<int>& a, int lo, int hi) {
    if (lo < hi) { int q = split(a, lo, hi); go(a, lo, q - 1); go(a, q + 1, hi); }
}` },
  { expect: 'recursion', lang: 'py', variant: 'blind', code: `def go(k):
    return 1 if k <= 1 else k * go(k - 1)` },
];
