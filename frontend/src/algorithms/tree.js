// Step generators: Tree.
// Each takes the parsed input and returns the list of steps the player shows.

export const generateBSTInsertSteps = (arr) => {
  let totalComparisons = 0;
  let totalInsertions = 0;

  const steps = [{
    tree: null,
    inserting: null,
    description: 'Starting BST construction',
    variables: { 'elements to insert': arr.length },
    operations: { comparisons: 0, insertions: 0 },
    phase: 'Initialize',
    insight: `Binary Search Tree maintains order: left children < parent < right children. This enables O(log n) search on balanced trees.`
  }];

  class TreeNode {
    constructor(val) {
      this.val = val;
      this.left = null;
      this.right = null;
    }
  }

  let root = null;

  const insert = (node, val, path = []) => {
    if (!node) {
      totalInsertions++;

      steps.push({
        tree: JSON.parse(JSON.stringify(root)),
        inserting: val,
        path: [...path],
        description: `Insert ${val} at this position`,
        variables: { inserting: val, 'path length': path.length, 'tree size': totalInsertions },
        operations: { comparisons: totalComparisons, insertions: totalInsertions },
        phase: `Inserting (${totalInsertions}/${arr.length})`,
        insight: `Found empty spot! Insert ${val} as a new leaf node. Path taken: ${path.length === 0 ? 'root' : path.join(' → ')}.`
      });

      return new TreeNode(val);
    }

    totalComparisons++;

    steps.push({
      tree: JSON.parse(JSON.stringify(root)),
      inserting: val,
      path: [...path, node.val],
      description: `Compare ${val} with ${node.val}: ${val < node.val ? `${val} < ${node.val}` : `${val} ≥ ${node.val}`}`,
      variables: {
        inserting: val,
        'current node': node.val,
        'going': val < node.val ? 'left' : 'right',
        'depth': path.length
      },
      operations: { comparisons: totalComparisons, insertions: totalInsertions },
      phase: `Inserting (${totalInsertions}/${arr.length})`,
      insight: `${val} ${val < node.val ? '<' : '≥'} ${node.val}, so go ${val < node.val ? 'left' : 'right'}. BST property ensures smaller values go left, larger go right.`
    });

    if (val < node.val) {
      node.left = insert(node.left, val, [...path, node.val]);
    } else {
      node.right = insert(node.right, val, [...path, node.val]);
    }

    return node;
  };

  arr.forEach((val, idx) => {
    root = insert(root, val);

    steps.push({
      tree: JSON.parse(JSON.stringify(root)),
      inserting: null,
      path: [],
      description: `Inserted ${val} successfully`,
      variables: { 'just inserted': val, 'tree size': totalInsertions, remaining: arr.length - idx - 1 },
      operations: { comparisons: totalComparisons, insertions: totalInsertions },
      phase: `Progress (${idx + 1}/${arr.length})`,
      insight: `${val} is now part of the tree. ${arr.length - idx - 1} element(s) remaining to insert.`
    });
  });

  steps.push({
    tree: JSON.parse(JSON.stringify(root)),
    inserting: null,
    path: [],
    description: 'BST construction complete!',
    variables: { 'total nodes': totalInsertions },
    operations: { comparisons: totalComparisons, insertions: totalInsertions },
    phase: 'Complete',
    insight: `Built BST with ${totalInsertions} nodes using ${totalComparisons} comparisons. Average insert: O(log n), Worst case (skewed tree): O(n).`
  });

  return steps;
};

export const generateBSTSearchSteps = (arr, target) => {
  let totalComparisons = 0;
  const steps = [];

  class TreeNode {
    constructor(val) {
      this.val = val;
      this.left = null;
      this.right = null;
    }
  }

  // Build tree first
  let root = null;
  const insert = (node, val) => {
    if (!node) return new TreeNode(val);
    if (val < node.val) node.left = insert(node.left, val);
    else node.right = insert(node.right, val);
    return node;
  };

  arr.forEach(val => {
    root = insert(root, val);
  });

  steps.push({
    tree: JSON.parse(JSON.stringify(root)),
    searching: target,
    current: null,
    description: `Starting search for ${target} in BST`,
    variables: { target, 'tree size': arr.length },
    operations: { comparisons: 0 },
    phase: 'Initialize',
    insight: `BST search is efficient: compare with current node, then go left if target is smaller, right if larger. O(log n) on balanced trees.`
  });

  // Search
  const search = (node, val, path = []) => {
    if (!node) {
      steps.push({
        tree: JSON.parse(JSON.stringify(root)),
        searching: val,
        current: null,
        path: [...path],
        found: false,
        description: `Reached empty node - ${val} not found`,
        variables: { target: val, 'path length': path.length, 'nodes checked': totalComparisons },
        operations: { comparisons: totalComparisons },
        phase: 'Not Found',
        insight: `Reached a null node following the BST path. ${val} is not in the tree. Checked ${totalComparisons} node(s).`
      });
      return false;
    }

    totalComparisons++;

    steps.push({
      tree: JSON.parse(JSON.stringify(root)),
      searching: val,
      current: node.val,
      path: [...path, node.val],
      description: `Compare ${val} with ${node.val}`,
      variables: { target: val, 'current node': node.val, depth: path.length },
      operations: { comparisons: totalComparisons },
      phase: 'Searching',
      insight: `At node ${node.val}. ${val === node.val ? 'Match found!' : val < node.val ? `${val} < ${node.val}, go left` : `${val} > ${node.val}, go right`}`
    });

    if (node.val === val) {
      steps.push({
        tree: JSON.parse(JSON.stringify(root)),
        searching: val,
        current: node.val,
        path: [...path, node.val],
        found: true,
        description: `Found ${val}!`,
        variables: { target: val, 'found at': node.val, 'path length': path.length + 1 },
        operations: { comparisons: totalComparisons },
        phase: 'Found',
        insight: `Success! Found ${val} in ${totalComparisons} comparison(s). Path: ${[...path, node.val].join(' → ')}.`
      });
      return true;
    }

    if (val < node.val) {
      steps.push({
        tree: JSON.parse(JSON.stringify(root)),
        searching: val,
        current: node.val,
        path: [...path, node.val],
        description: `${val} < ${node.val}, searching left subtree`,
        variables: { target: val, 'current node': node.val, direction: 'left' },
        operations: { comparisons: totalComparisons },
        phase: 'Searching',
        insight: `${val} is less than ${node.val}, so it must be in the left subtree (if it exists).`
      });
      return search(node.left, val, [...path, node.val]);
    } else {
      steps.push({
        tree: JSON.parse(JSON.stringify(root)),
        searching: val,
        current: node.val,
        path: [...path, node.val],
        description: `${val} > ${node.val}, searching right subtree`,
        variables: { target: val, 'current node': node.val, direction: 'right' },
        operations: { comparisons: totalComparisons },
        phase: 'Searching',
        insight: `${val} is greater than ${node.val}, so it must be in the right subtree (if it exists).`
      });
      return search(node.right, val, [...path, node.val]);
    }
  };

  search(root, target);
  return steps;
};
