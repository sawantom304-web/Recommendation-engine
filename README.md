# Real-Time Recommendation Engine Ranking System

DSA case study project for ranking recommendation items with **Randomized Quick Sort**. The web dashboard simulates the ranking stage of a recommendation engine, while the C++ file provides the core algorithm implementation for academic evaluation.

## Features

- Dataset generation for 10, 100, 1000, and 5000 items
- Manual item entry with validation
- Weighted recommendation score calculation
- Randomized Quick Sort ranking in descending score order
- Top 5, Top 10, Top 20, and All recommendation views
- Category filtering for products, videos, articles, courses, and advertisements
- Pivot, partition, comparison, swap, and execution-time visualization
- Performance profiler with complexity notes
- Standalone C++ console implementation

## Score Formula

```txt
score = clicks*0.25 + rating*20*0.30 + viewTime*0.20 + saveCount*0.15 + categoryMatch*10*0.10
```

Higher scores are ranked first.

## Run the Web Dashboard

```bash
npm install
npm run dev
```

Then open the local URL printed by Vite.

## Build the Web Dashboard

```bash
npm run build
```

## Run the C++ Algorithm

```bash
npm run cpp
```

Or compile directly:

```bash
g++ -std=c++17 -O2 cpp/recommendation.cpp -o cpp/recommendation
./cpp/recommendation
```

## Project Structure

```txt
.
├── cpp/recommendation.cpp
├── index.html
├── package.json
├── src/
│   ├── main.jsx
│   ├── recommendationEngine.js
│   └── styles.css
└── README.md
```

## Viva Summary

This project simulates a real-time recommendation ranking engine where user behavior is converted into relevance scores, and Randomized Quick Sort ranks the items from most relevant to least relevant efficiently.
