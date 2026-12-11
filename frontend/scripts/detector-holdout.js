// Held-out cases for the detector benchmark. These were written after the
// detector's signals were tuned on detector-corpus.js, and are NOT used for
// tuning: they estimate how well detection generalizes to code it has not seen.
// If you fix a miss here, move the case into detector-corpus.js and write a
// fresh held-out case in its place, so this number stays honest.

export const holdout = [
  { expect: 'bubble', lang: 'cpp', variant: 'blind', code: `void go(int a[], int n) {
    for (int pass = 0; pass < n - 1; ++pass)
        for (int k = 0; k < n - pass - 1; ++k)
            if (a[k] > a[k + 1]) swap(a[k], a[k + 1]);
}` },
  { expect: 'insertion', lang: 'py', variant: 'blind', code: `def go(xs):
    for i in range(1, len(xs)):
        v = xs[i]
        j = i - 1
        while j >= 0 and xs[j] > v:
            xs[j + 1] = xs[j]
            j -= 1
        xs[j + 1] = v` },
  { expect: 'selection', lang: 'cpp', variant: 'blind', code: `void go(vector<int>& v) {
    for (size_t i = 0; i < v.size(); i++) {
        size_t best = i;
        for (size_t j = i + 1; j < v.size(); j++)
            if (v[j] < v[best]) best = j;
        swap(v[i], v[best]);
    }
}` },
  { expect: 'binary', lang: 'py', variant: 'blind', code: `def go(xs, x):
    l, r = 0, len(xs) - 1
    while l <= r:
        m = (l + r) // 2
        if xs[m] == x:
            return m
        if xs[m] < x:
            l = m + 1
        else:
            r = m - 1
    return -1` },
  { expect: 'bfs', lang: 'cpp', variant: 'blind', code: `vector<int> go(vector<vector<int>>& g, int s) {
    vector<bool> seen(g.size());
    queue<int> q; q.push(s); seen[s] = true;
    vector<int> order;
    while (!q.empty()) {
        int u = q.front(); q.pop();
        order.push_back(u);
        for (int v : g[u]) if (!seen[v]) { seen[v] = true; q.push(v); }
    }
    return order;
}` },
  { expect: 'dfs', lang: 'java', variant: 'blind', code: `void go(Map<Integer, List<Integer>> g, int u, Set<Integer> seen) {
    seen.add(u);
    for (int v : g.get(u)) {
        if (!seen.contains(v)) go(g, v, seen);
    }
}` },
  { expect: 'dijkstra', lang: 'cpp', variant: 'blind', code: `vector<int> go(vector<vector<pair<int,int>>>& g, int s) {
    vector<int> d(g.size(), INT_MAX);
    priority_queue<pair<int,int>, vector<pair<int,int>>, greater<>> pq;
    d[s] = 0; pq.push({0, s});
    while (!pq.empty()) {
        auto [du, u] = pq.top(); pq.pop();
        if (du > d[u]) continue;
        for (auto [v, w] : g[u]) if (du + w < d[v]) { d[v] = du + w; pq.push({d[v], v}); }
    }
    return d;
}` },
  { expect: 'number-of-islands', lang: 'java', variant: 'blind', code: `int go(char[][] g) {
    int c = 0;
    for (int i = 0; i < g.length; i++)
        for (int j = 0; j < g[0].length; j++)
            if (g[i][j] == '1') { c++; fill(g, i, j); }
    return c;
}
void fill(char[][] g, int i, int j) {
    if (i < 0 || j < 0 || i >= g.length || j >= g[0].length || g[i][j] != '1') return;
    g[i][j] = '0';
    fill(g, i + 1, j); fill(g, i - 1, j); fill(g, i, j + 1); fill(g, i, j - 1);
}` },
  { expect: 'invert-tree', lang: 'java', variant: 'blind', code: `TreeNode go(TreeNode n) {
    if (n == null) return null;
    TreeNode t = n.left;
    n.left = go(n.right);
    n.right = go(t);
    return n;
}` },
  { expect: 'max-depth-tree', lang: 'js', variant: 'blind', code: `const go = (n) => n ? 1 + Math.max(go(n.left), go(n.right)) : 0;` },
  { expect: 'same-tree', lang: 'js', variant: 'blind', code: `function go(x, y) {
  if (!x || !y) return x === y;
  return x.val === y.val && go(x.left, y.left) && go(x.right, y.right);
}` },
  { expect: 'fibonacci', lang: 'py', variant: 'blind', code: `def go(k):
    return k if k < 2 else go(k - 1) + go(k - 2)` },
  { expect: 'coin-change', lang: 'js', variant: 'blind', code: `function go(cs, amt) {
  const f = new Array(amt + 1).fill(Infinity);
  f[0] = 0;
  for (const c of cs) for (let x = c; x <= amt; x++) f[x] = Math.min(f[x], f[x - c] + 1);
  return f[amt] === Infinity ? -1 : f[amt];
}` },
  { expect: 'longest-common-subsequence', lang: 'java', variant: 'blind', code: `int go(String a, String b) {
    int[][] f = new int[a.length() + 1][b.length() + 1];
    for (int i = 1; i <= a.length(); i++)
        for (int j = 1; j <= b.length(); j++)
            f[i][j] = a.charAt(i - 1) == b.charAt(j - 1) ? f[i - 1][j - 1] + 1 : Math.max(f[i - 1][j], f[i][j - 1]);
    return f[a.length()][b.length()];
}` },
  { expect: 'unique-paths', lang: 'js', variant: 'blind', code: `function go(m, n) {
  const g = Array.from({ length: m }, () => Array(n).fill(1));
  for (let r = 1; r < m; r++) for (let c = 1; c < n; c++) g[r][c] = g[r - 1][c] + g[r][c - 1];
  return g[m - 1][n - 1];
}` },
  { expect: 'jump-game', lang: 'java', variant: 'blind', code: `boolean go(int[] a) {
    int far = 0;
    for (int i = 0; i <= far && i < a.length; i++) far = Math.max(far, i + a[i]);
    return far >= a.length - 1;
}` },
  { expect: 'two-sum', lang: 'py', variant: 'blind', code: `def go(xs, t):
    pos = {}
    for i, x in enumerate(xs):
        if t - x in pos:
            return [pos[t - x], i]
        pos[x] = i` },
  { expect: 'container-most-water', lang: 'java', variant: 'blind', code: `int go(int[] h) {
    int a = 0, b = h.length - 1, res = 0;
    while (a < b) {
        res = Math.max(res, (b - a) * Math.min(h[a], h[b]));
        if (h[a] < h[b]) a++; else b--;
    }
    return res;
}` },
  { expect: 'maximum-subarray', lang: 'js', variant: 'blind', code: `function go(xs) {
  let run = xs[0], top = xs[0];
  for (let i = 1; i < xs.length; i++) {
    run = Math.max(xs[i], run + xs[i]);
    top = Math.max(top, run);
  }
  return top;
}` },
  { expect: 'contains-duplicate', lang: 'py', variant: 'blind', code: `def go(xs):
    return len(set(xs)) != len(xs)` },
  { expect: 'valid-parentheses', lang: 'py', variant: 'blind', code: `def go(s):
    st = []
    close = {')': '(', ']': '[', '}': '{'}
    for ch in s:
        if ch in close:
            if not st or st.pop() != close[ch]:
                return False
        else:
            st.append(ch)
    return not st` },
  { expect: 'valid-palindrome', lang: 'java', variant: 'blind', code: `boolean go(String s) {
    int i = 0, j = s.length() - 1;
    while (i < j) {
        while (i < j && !Character.isLetterOrDigit(s.charAt(i))) i++;
        while (i < j && !Character.isLetterOrDigit(s.charAt(j))) j--;
        if (Character.toLowerCase(s.charAt(i)) != Character.toLowerCase(s.charAt(j))) return false;
        i++; j--;
    }
    return true;
}` },
  { expect: 'longest-substring', lang: 'js', variant: 'blind', code: `function go(s) {
  const seen = new Set();
  let lo = 0, top = 0;
  for (let hi = 0; hi < s.length; hi++) {
    while (seen.has(s[hi])) seen.delete(s[lo++]);
    seen.add(s[hi]);
    top = Math.max(top, hi - lo + 1);
  }
  return top;
}` },
  { expect: 'merge-intervals', lang: 'py', variant: 'blind', code: `def go(xs):
    xs.sort(key=lambda p: p[0])
    out = [xs[0]]
    for s, e in xs[1:]:
        if s <= out[-1][1]:
            out[-1][1] = max(out[-1][1], e)
        else:
            out.append([s, e])
    return out` },
  { expect: 'reverse-list', lang: 'js', variant: 'blind', code: `function go(node) {
  let back = null;
  while (node) {
    const nxt = node.next;
    node.next = back;
    back = node;
    node = nxt;
  }
  return back;
}` },
  { expect: 'detect-cycle', lang: 'py', variant: 'blind', code: `def go(h):
    a = b = h
    while b and b.next:
        a, b = a.next, b.next.next
        if a == b:
            return True
    return False` },
  { expect: 'tower-hanoi', lang: 'js', variant: 'blind', code: `function go(n, src, dst, tmp, out = []) {
  if (n === 0) return out;
  go(n - 1, src, tmp, dst, out);
  out.push([src, dst]);
  go(n - 1, tmp, dst, src, out);
  return out;
}` },
  { expect: 'heap', lang: 'py', variant: 'blind', code: `import heapq
def go(xs):
    heapq.heapify(xs)
    return [heapq.heappop(xs) for _ in range(len(xs))]` },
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
  { expect: 'group-anagrams', lang: 'java', variant: 'blind', code: `List<List<String>> go(String[] words) {
    Map<String, List<String>> m = new HashMap<>();
    for (String w : words) {
        char[] cs = w.toCharArray();
        Arrays.sort(cs);
        m.computeIfAbsent(new String(cs), k -> new ArrayList<>()).add(w);
    }
    return new ArrayList<>(m.values());
}` },
];
