// Step generators: Recursion.
// Each takes the parsed input and returns the list of steps the player shows.

export const generateRecursionSteps = (n) => {
  let totalCalls = 0;
  const steps = [{
    callStack: [],
    description: `Starting factorial computation for ${n}`,
    variables: { n, 'calls made': 0 },
    operations: { 'function calls': 0, 'multiplications': 0 },
    phase: 'Initialize',
    insight: `Factorial uses recursion: f(n) = n × f(n-1), with base case f(0) = f(1) = 1. Each call adds to the call stack.`
  }];
  const callStack = [];
  let multiplications = 0;

  const factorial = (num, depth = 0) => {
    totalCalls++;
    callStack.push({ function: `factorial(${num})`, depth, returning: false });

    steps.push({
      callStack: callStack.map(c => ({ ...c })),
      description: `Call factorial(${num}) - depth ${depth}`,
      variables: { 'computing': num, depth, 'stack size': callStack.length },
      operations: { 'function calls': totalCalls, 'multiplications': multiplications },
      phase: `Diving Down`,
      insight: `Push factorial(${num}) onto call stack. Need to compute factorial(${num - 1}) first before we can calculate ${num} × factorial(${num - 1}).`
    });

    if (num <= 1) {
      callStack[callStack.length - 1].returning = true;
      callStack[callStack.length - 1].result = 1;

      steps.push({
        callStack: callStack.map(c => ({ ...c })),
        description: `Base case reached: factorial(${num}) = 1`,
        variables: { 'base case': num, result: 1, 'stack size': callStack.length },
        operations: { 'function calls': totalCalls, 'multiplications': multiplications },
        phase: `Base Case`,
        insight: `Factorial of ${num} is 1 (base case). Now start returning up the call stack, multiplying as we go.`
      });

      callStack.pop();

      steps.push({
        callStack: callStack.map(c => ({ ...c })),
        description: `Return 1 from factorial(${num})`,
        variables: { returned: 1, 'stack size': callStack.length },
        operations: { 'function calls': totalCalls, 'multiplications': multiplications },
        phase: `Returning Up`,
        insight: `Pop factorial(${num}) from stack, return 1 to caller.`
      });

      return 1;
    }

    const result = num * factorial(num - 1, depth + 1);
    multiplications++;

    callStack[callStack.length - 1].returning = true;
    callStack[callStack.length - 1].result = result;

    steps.push({
      callStack: callStack.map(c => ({ ...c })),
      description: `Compute factorial(${num}) = ${num} × ${result / num} = ${result}`,
      variables: { num, 'factorial(num-1)': result / num, result, 'stack size': callStack.length },
      operations: { 'function calls': totalCalls, 'multiplications': multiplications },
      phase: `Computing Result`,
      insight: `Got factorial(${num - 1}) = ${result / num} from recursive call. Multiply: ${num} × ${result / num} = ${result}.`
    });

    callStack.pop();

    steps.push({
      callStack: callStack.map(c => ({ ...c })),
      description: `Return ${result} from factorial(${num})`,
      variables: { returned: result, 'to': num + 1, 'stack size': callStack.length },
      operations: { 'function calls': totalCalls, 'multiplications': multiplications },
      phase: `Returning Up`,
      insight: `Pop factorial(${num}) from stack, return ${result} to ${num === n ? 'main' : `factorial(${num + 1})`}.`
    });

    return result;
  };

  const finalResult = factorial(n);

  steps.push({
    callStack: [],
    description: `Factorial computation complete: ${n}! = ${finalResult}`,
    variables: { n, result: finalResult },
    operations: { 'function calls': totalCalls, 'multiplications': multiplications },
    phase: 'Complete',
    insight: `Computed ${n}! = ${finalResult} using ${totalCalls} function calls and ${multiplications} multiplications. Time: O(n), Space: O(n) for call stack.`
  });

  return steps;
};

export const generateFibonacciSteps = (n) => {
  const callStack = [];
  let callCount = 0;

  const steps = [{
    callStack: [],
    description: `Starting Fibonacci computation for fib(${n})`,
    variables: { n, 'calls made': 0 },
    operations: { 'function calls': 0, additions: 0 },
    phase: 'Initialize',
    insight: `Fibonacci: fib(n) = fib(n-1) + fib(n-2), base cases: fib(0)=0, fib(1)=1. Recursive approach is inefficient due to repeated calculations.`
  }];

  let additions = 0;

  const fibonacci = (num, depth = 0) => {
    callCount++;
    if (callCount > 50) return 0; // Limit calls for visualization

    callStack.push({ function: `fib(${num})`, depth, returning: false });

    steps.push({
      callStack: callStack.map(c => ({ ...c })),
      description: `Call fib(${num}) at depth ${depth}`,
      variables: { computing: num, depth, 'stack size': callStack.length },
      operations: { 'function calls': callCount, additions },
      phase: `Diving`,
      insight: `Need to compute fib(${num}). ${num <= 1 ? 'This is a base case!' : `Must compute fib(${num - 1}) and fib(${num - 2}) first.`}`
    });

    if (num <= 1) {
      callStack[callStack.length - 1].returning = true;
      callStack[callStack.length - 1].result = num;

      steps.push({
        callStack: callStack.map(c => ({ ...c })),
        description: `Base case reached: fib(${num}) = ${num}`,
        variables: { 'base case': num, result: num, 'stack size': callStack.length },
        operations: { 'function calls': callCount, additions },
        phase: `Base Case`,
        insight: `Fibonacci base case: fib(${num}) = ${num}. Return this value up the call chain.`
      });

      callStack.pop();
      return num;
    }

    const result1 = fibonacci(num - 1, depth + 1);
    const result2 = fibonacci(num - 2, depth + 1);
    const result = result1 + result2;
    additions++;

    callStack[callStack.length - 1].returning = true;
    callStack[callStack.length - 1].result = result;

    steps.push({
      callStack: callStack.map(c => ({ ...c })),
      description: `fib(${num}) = fib(${num-1}) + fib(${num-2}) = ${result1} + ${result2} = ${result}`,
      variables: { num, 'fib(n-1)': result1, 'fib(n-2)': result2, result },
      operations: { 'function calls': callCount, additions },
      phase: `Computing`,
      insight: `Got results from recursive calls: ${result1} + ${result2} = ${result}. Notice we may have recalculated same values multiple times!`
    });

    callStack.pop();
    return result;
  };

  const finalResult = fibonacci(n);

  steps.push({
    callStack: [],
    description: `Fibonacci complete: fib(${n}) = ${finalResult}`,
    variables: { n, result: finalResult },
    operations: { 'function calls': callCount, additions },
    phase: 'Complete',
    insight: `Computed fib(${n}) = ${finalResult} using ${callCount} function calls. This is inefficient! Time: O(2^n). Use DP for O(n).`
  });

  return steps;
};

export const generateTowerHanoiSteps = (n) => {
  const towers = {
    A: Array.from({ length: n }, (_, i) => n - i),
    B: [],
    C: []
  };

  let totalMoves = 0;
  let functionCalls = 0;

  const steps = [{
    towers: JSON.parse(JSON.stringify(towers)),
    callStack: [],
    description: `Starting Tower of Hanoi with ${n} disks`,
    variables: { 'total disks': n, 'from': 'A', 'to': 'C', 'auxiliary': 'B' },
    operations: { moves: 0, 'function calls': 0 },
    phase: 'Initialize',
    insight: `Tower of Hanoi: Move all disks from rod A to rod C using rod B. Rules: (1) Move one disk at a time, (2) Larger disk can't go on smaller disk.`
  }];

  const callStack = [];

  const hanoi = (disks, from, to, aux, depth = 0) => {
    if (disks === 0) return;

    functionCalls++;
    callStack.push({ function: `hanoi(${disks}, ${from}, ${to}, ${aux})`, depth });

    steps.push({
      towers: JSON.parse(JSON.stringify(towers)),
      callStack: callStack.map(c => ({ ...c })),
      description: `Plan: Move ${disks} disk(s) from ${from} to ${to} using ${aux}`,
      variables: { disks, from, to, auxiliary: aux, depth, 'stack size': callStack.length },
      operations: { moves: totalMoves, 'function calls': functionCalls },
      phase: `Planning (depth ${depth})`,
      insight: `To move ${disks} disk(s) from ${from} to ${to}: (1) Move ${disks-1} disks to ${aux}, (2) Move largest to ${to}, (3) Move ${disks-1} from ${aux} to ${to}.`
    });

    // Move n-1 disks from source to auxiliary
    hanoi(disks - 1, from, aux, to, depth + 1);

    // Move the largest disk
    const disk = towers[from].pop();
    towers[to].push(disk);
    totalMoves++;

    steps.push({
      towers: JSON.parse(JSON.stringify(towers)),
      callStack: callStack.map(c => ({ ...c })),
      move: { disk, from, to },
      description: `Move disk ${disk} from rod ${from} to rod ${to}`,
      variables: { 'disk moved': disk, from, to, 'move #': totalMoves, depth },
      operations: { moves: totalMoves, 'function calls': functionCalls },
      phase: `Moving (${totalMoves}/${Math.pow(2, n) - 1})`,
      insight: `Moved disk ${disk} from ${from} to ${to}. This is move ${totalMoves} out of ${Math.pow(2, n) - 1} total moves needed.`
    });

    // Move n-1 disks from auxiliary to destination
    hanoi(disks - 1, aux, to, from, depth + 1);

    callStack.pop();
  };

  hanoi(n, 'A', 'C', 'B');

  steps.push({
    towers: JSON.parse(JSON.stringify(towers)),
    callStack: [],
    description: 'Tower of Hanoi complete!',
    variables: { 'total disks': n, 'final position': 'C' },
    operations: { moves: totalMoves, 'function calls': functionCalls },
    phase: 'Complete',
    insight: `Solved Tower of Hanoi with ${totalMoves} moves (minimum possible: 2^${n} - 1 = ${Math.pow(2, n) - 1}). Time complexity: O(2^n).`
  });

  return steps;
};
