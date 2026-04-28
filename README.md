# Causality Toy

A starter "Semantic Machine Canvas" built with Vite + React + TypeScript + React Flow.

## Run

```bash
npm install
npm run dev
```

## Simulation rules (simple + deterministic)

The app simulates in fixed discrete steps.

- **Stock nodes** hold accumulated values.
- **Flow nodes** hold base rates.
- **Variable nodes** hold modifiers.

At each step:

1. For every flow, sum all connected variable values that point into that flow.
2. Compute `effectiveRate = flowRate + variableModifiers`.
3. For each stock connected from that flow, add the `effectiveRate` to the stock.
4. Variables and flows keep their own stored values unless you edit them.

When you click **Run 30 Steps**, the app runs 30 animated steps and updates node values live while active edges glow.
