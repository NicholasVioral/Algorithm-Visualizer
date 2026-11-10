// Step generators: Graph.
// Each takes the parsed input and returns the list of steps the player shows.

export const generateBFSSteps = (edges, start) => {
  const graph = {};
  edges.forEach(edge => {
    const [from, to] = edge.split('-').map(s => s.trim());
    if (!graph[from]) graph[from] = [];
    if (!graph[to]) graph[to] = [];
    graph[from].push(to);
    graph[to].push(from);
  });

  const steps = [{
    graph,
    queue: [String(start).trim()],
    visited: new Set(),
    current: null,
    description: 'Initialize BFS with start node',
    variables: { 'start node': String(start).trim() },
    operations: { 'nodes visited': 0, 'edges traversed': 0 },
    phase: 'Starting',
    insight: 'BFS explores graph level by level using a queue. We start by adding the initial node to the queue.'
  }];

  const visited = new Set();
  const queue = [String(start).trim()];
  let nodesVisited = 0;
  let edgesTraversed = 0;

  while (queue.length > 0) {
    const current = queue.shift();

    if (visited.has(current)) continue;

    visited.add(current);
    nodesVisited++;

    steps.push({
      graph,
      queue: [...queue],
      visited: new Set(visited),
      current,
      description: `Visit node ${current}`,
      variables: { 'current node': current, 'queue size': queue.length, 'visited count': visited.size },
      operations: { 'nodes visited': nodesVisited, 'edges traversed': edgesTraversed },
      phase: `Visiting node ${current}`,
      insight: `Processing node ${current}. BFS visits all neighbors at current level before moving deeper. Queue ensures level-by-level exploration.`
    });

    const neighbors = graph[current] || [];
    for (const neighbor of neighbors) {
      edgesTraversed++;
      if (!visited.has(neighbor) && !queue.includes(neighbor)) {
        queue.push(neighbor);
        steps.push({
          graph,
          queue: [...queue],
          visited: new Set(visited),
          current,
          description: `Add node ${neighbor} to queue`,
          variables: { 'current node': current, 'adding': neighbor, 'queue size': queue.length, 'visited count': visited.size },
          operations: { 'nodes visited': nodesVisited, 'edges traversed': edgesTraversed },
          phase: `Exploring neighbors of ${current}`,
          insight: `Found unvisited neighbor ${neighbor}. Adding to back of queue to visit later. This ensures breadth-first order.`
        });
      }
    }
  }

  steps.push({
    graph,
    queue: [],
    visited,
    current: null,
    description: 'BFS complete!',
    variables: { 'total nodes': visited.size },
    operations: { 'nodes visited': nodesVisited, 'edges traversed': edgesTraversed },
    phase: 'Complete',
    insight: `BFS visited all ${nodesVisited} reachable nodes level by level. Time complexity: O(V + E) where V is vertices and E is edges.`
  });

  return steps;
};

export const generateDFSSteps = (edges, start) => {
  const graph = {};
  edges.forEach(edge => {
    const [from, to] = edge.split('-').map(s => s.trim());
    if (!graph[from]) graph[from] = [];
    if (!graph[to]) graph[to] = [];
    graph[from].push(to);
    graph[to].push(from);
  });

  const steps = [{
    graph,
    stack: [String(start).trim()],
    visited: new Set(),
    current: null,
    description: 'Initialize DFS with start node',
    variables: { 'start node': String(start).trim() },
    operations: { 'nodes visited': 0, 'edges traversed': 0 },
    phase: 'Starting',
    insight: 'DFS explores as deep as possible along each branch using a stack. We start by pushing the initial node onto the stack.'
  }];

  const visited = new Set();
  const stack = [String(start).trim()];
  let nodesVisited = 0;
  let edgesTraversed = 0;

  while (stack.length > 0) {
    const current = stack.pop();

    if (visited.has(current)) continue;

    visited.add(current);
    nodesVisited++;

    steps.push({
      graph,
      stack: [...stack],
      visited: new Set(visited),
      current,
      description: `Visit node ${current}`,
      variables: { 'current node': current, 'stack size': stack.length, 'visited count': visited.size },
      operations: { 'nodes visited': nodesVisited, 'edges traversed': edgesTraversed },
      phase: `Visiting node ${current}`,
      insight: `Processing node ${current}. DFS goes deep first before backtracking. Stack (LIFO) ensures we explore deepest unvisited neighbor first.`
    });

    const neighbors = [...(graph[current] || [])].reverse();
    for (const neighbor of neighbors) {
      edgesTraversed++;
      if (!visited.has(neighbor)) {
        stack.push(neighbor);
        steps.push({
          graph,
          stack: [...stack],
          visited: new Set(visited),
          current,
          description: `Push node ${neighbor} to stack`,
          variables: { 'current node': current, 'pushing': neighbor, 'stack size': stack.length, 'visited count': visited.size },
          operations: { 'nodes visited': nodesVisited, 'edges traversed': edgesTraversed },
          phase: `Exploring neighbors of ${current}`,
          insight: `Found unvisited neighbor ${neighbor}. Pushing to top of stack to visit next. This ensures depth-first exploration.`
        });
      }
    }
  }

  steps.push({
    graph,
    stack: [],
    visited,
    current: null,
    description: 'DFS complete!',
    variables: { 'total nodes': visited.size },
    operations: { 'nodes visited': nodesVisited, 'edges traversed': edgesTraversed },
    phase: 'Complete',
    insight: `DFS visited all ${nodesVisited} reachable nodes by exploring each branch fully before backtracking. Time complexity: O(V + E).`
  });

  return steps;
};

export const generateDijkstraSteps = (edges, start) => {
  const graph = {};
  const distances = {};
  const allNodes = new Set();
  let totalUpdates = 0;
  let nodesVisited = 0;

  // Parse weighted edges format: "0-1:5" means edge from 0 to 1 with weight 5
  edges.forEach(edge => {
    const [connection, weight] = edge.split(':');
    const [from, to] = connection.split('-').map(s => s.trim());
    // Default to 1 only when no weight is given; 0 is a valid weight.
    const parsedWeight = parseInt(weight);
    const w = Number.isNaN(parsedWeight) ? 1 : parsedWeight;

    if (!graph[from]) graph[from] = [];
    if (!graph[to]) graph[to] = [];

    graph[from].push({ node: to, weight: w });
    graph[to].push({ node: from, weight: w });

    allNodes.add(from);
    allNodes.add(to);
  });

  // Initialize distances
  allNodes.forEach(node => {
    distances[node] = Infinity;
  });
  distances[String(start).trim()] = 0;

  const steps = [{
    graph,
    distances: { ...distances },
    visited: new Set(),
    current: null,
    description: `Initialize Dijkstra's algorithm from node ${start}`,
    variables: { 'start node': String(start).trim(), 'total nodes': allNodes.size },
    operations: { 'nodes visited': 0, 'distance updates': 0 },
    phase: 'Initialize',
    insight: `Dijkstra finds shortest paths from source to all nodes. Start node has distance 0, all others start at infinity.`
  }];

  const visited = new Set();
  const unvisited = Array.from(allNodes);

  while (unvisited.length > 0) {
    // Find unvisited node with minimum distance
    let current = unvisited.reduce((min, node) =>
      !visited.has(node) && distances[node] < distances[min] ? node : min
    );

    if (distances[current] === Infinity) break;

    nodesVisited++;
    visited.add(current);

    steps.push({
      graph,
      distances: { ...distances },
      visited: new Set(visited),
      current,
      description: `Visit node ${current} with shortest distance ${distances[current]}`,
      variables: {
        'current node': current,
        'current distance': distances[current],
        'unvisited count': unvisited.length - 1
      },
      operations: { 'nodes visited': nodesVisited, 'distance updates': totalUpdates },
      phase: `Visiting (${nodesVisited}/${allNodes.size})`,
      insight: `Node ${current} has the shortest distance (${distances[current]}) among unvisited nodes. This distance is now finalized.`
    });

    const neighbors = graph[current] || [];
    for (const { node: neighbor, weight } of neighbors) {
      if (!visited.has(neighbor)) {
        const oldDist = distances[neighbor];
        const newDist = distances[current] + weight;

        if (newDist < distances[neighbor]) {
          totalUpdates++;
          distances[neighbor] = newDist;

          steps.push({
            graph,
            distances: { ...distances },
            visited: new Set(visited),
            current,
            updating: neighbor,
            description: `Update node ${neighbor}: ${oldDist === Infinity ? '∞' : oldDist} → ${newDist}`,
            variables: {
              'updating': neighbor,
              'old distance': oldDist === Infinity ? '∞' : oldDist,
              'new distance': newDist,
              'edge weight': weight
            },
            operations: { 'nodes visited': nodesVisited, 'distance updates': totalUpdates },
            phase: `Visiting (${nodesVisited}/${allNodes.size})`,
            insight: `Path through node ${current} is shorter! Distance to ${neighbor} improved from ${oldDist === Infinity ? '∞' : oldDist} to ${newDist}.`
          });
        } else {
          steps.push({
            graph,
            distances: { ...distances },
            visited: new Set(visited),
            current,
            checking: neighbor,
            description: `Check node ${neighbor}: Current path (${oldDist}) is better than ${newDist}`,
            variables: {
              'checking': neighbor,
              'current distance': oldDist,
              'path via ${current}': newDist
            },
            operations: { 'nodes visited': nodesVisited, 'distance updates': totalUpdates },
            phase: `Visiting (${nodesVisited}/${allNodes.size})`,
            insight: `Path through ${current} (${newDist}) is not better than existing path (${oldDist}). Keep current distance.`
          });
        }
      }
    }

    unvisited.splice(unvisited.indexOf(current), 1);
  }

  steps.push({
    graph,
    distances: { ...distances },
    visited,
    current: null,
    description: 'Dijkstra complete! All shortest paths found.',
    variables: { 'total nodes': allNodes.size },
    operations: { 'nodes visited': nodesVisited, 'distance updates': totalUpdates },
    phase: 'Complete',
    insight: `Found shortest paths from node ${start} to all reachable nodes with ${totalUpdates} distance updates. Time: O((V + E) log V) with priority queue.`
  });

  return steps;
};
