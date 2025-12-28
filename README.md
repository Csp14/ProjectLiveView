# Sports Analytics Suite

A comprehensive sports analytics platform featuring two professional tools:

1. **Bankroll & Parlay Optimizer** - Risk management for sports betting with EV calculations, Kelly Criterion bet sizing, and bankroll protection
2. **NFL Player Performance Analysis** - Analytical projections for NFL players using outcome distributions and probability ranges

## Bankroll Optimizer Features

### Core Functionality

- **Expected Value Filter**: Automatically calculates EV for all bets and rejects any bet with EV ≤ 0
- **Kelly-Based Bet Sizing**: Uses the Kelly Criterion to determine optimal stake sizes with fractional Kelly options (Low: 25%, Medium: 50%, High: 75%)
- **Parlay-Specific Logic**: 
  - Combines probabilities and odds for multi-leg parlays
  - Detects and penalizes correlated legs (>0.6 correlation)
  - Blocks highly correlated parlays (>0.85 correlation)
  - Applies Kelly penalty for high-payout parlays
- **Payout Multiple Optimizer**: Evaluates different payout bands to recommend optimal risk/reward ratios
- **Bankroll Protection Rules**:
  - Daily bankroll exposure cap (default 3%, configurable)
  - Per-bet exposure caps based on payout multiples
  - Tracks cumulative daily exposure
  - Enforces caps with REDUCE or SKIP recommendations

### Decision Engine

For each bet, the app provides:
- **Action Recommendation**: BET / REDUCE / SKIP
- **Reasoning**: Clear explanation for the recommendation
- **Stake Size Options**: Conservative (0.5x), Standard (1.0x), Aggressive (1.5x)
- **Risk Level**: LOW / MODERATE / HIGH
- **Plain English Explanation**: EV percentage, win probability, risk assessment

## NFL Player Analysis Features

### Outcome Distribution Analysis
- **Floor/Median/Ceiling/Boom**: Shows realistic performance ranges instead of single predictions
- **Bust & Boom Probabilities**: Likelihood of underperforming or exceeding expectations
- **Volatility Assessment**: LOW/MEDIUM/HIGH consistency ratings

### Position-Specific Projections
- **QB**: Passing yards/TDs, rushing contributions
- **RB**: Carries, rushing yards/TDs, receptions, receiving yards/TDs
- **WR/TE**: Targets, receptions, receiving yards/TDs

### Context Adjustments
- Game script impact (favored vs underdog)
- Defensive matchup ratings
- Usage concentration effects
- Confidence-weighted projections

📖 **See [NFL_MODULE.md](./NFL_MODULE.md) for complete documentation**

## Tech Stack

- **Framework**: Next.js 16 with TypeScript
- **Styling**: Tailwind CSS 4
- **API**: Next.js App Router API Routes
- **Deployment**: Optimized for Vercel or self-hosting

## Project Structure

```
app/
├── page.tsx                      # Main UI with mode switcher
├── layout.tsx                    # Root layout with metadata
├── api/
│   └── calculate/
│       └── route.ts             # POST endpoint for bankroll calculations
├── components/
│   ├── BankrollInput.tsx        # Bankroll settings form
│   ├── BetInput.tsx             # Single bet form
│   ├── ParlayBuilder.tsx        # Multi-leg parlay builder
│   ├── RecommendationCard.tsx   # Display recommendations
│   ├── RiskDashboard.tsx        # Bankroll status and exposure tracking
│   └── nfl/
│       ├── PlayerInput.tsx      # NFL player input form
│       └── ProjectionResults.tsx # NFL projection display
└── lib/
    ├── types.ts                 # Bankroll TypeScript interfaces
    ├── utils.ts                 # Helper functions
    ├── core/                    # Bankroll calculation logic
    │   ├── ev_calculator.ts
    │   ├── kelly_criterion.ts
    │   ├── parlay_engine.ts
    │   └── payout_optimizer.ts
    ├── rules/                   # Bankroll risk management
    │   ├── bankroll_caps.ts
    │   ├── correlation_filter.ts
    │   └── decision_engine.ts
    └── nfl/                     # NFL analysis module
        ├── types.ts             # NFL TypeScript interfaces
        ├── baseline_projections.ts
        ├── outcome_distribution.ts
        ├── context_adjustments.ts
        └── player_analyzer.ts
```

## Getting Started

### Prerequisites

- Node.js 20+ 
- npm or pnpm

### Installation

```bash
# Install dependencies
npm install

# Run development server
npm run dev

# Build for production
npm run build

# Start production server
npm start
```

Open [http://localhost:3000](http://localhost:3000) to use the calculator.

## Usage

### Single Bet Flow

1. **Configure Bankroll Settings**:
   - Total bankroll amount ($)
   - Risk tolerance (Low/Medium/High)
   - Daily exposure cap (% of bankroll)

2. **Enter Bet Details**:
   - Win probability (%)
   - Decimal odds
   - Confidence score (0-1)

3. **Review Recommendation**:
   - Action (BET/REDUCE/SKIP)
   - Expected value percentage
   - Recommended stake sizes
   - Risk level and explanation

### Parlay Flow

1. Click **"Parlay"** tab
2. Click **"+ Add Leg"** to add each bet to the parlay
3. Enter details for each leg (probability, odds, confidence)
4. Optionally set correlation score (0-1) for related legs
5. Review combined parlay metrics:
   - Combined win probability
   - Combined odds
   - Payout multiple
6. Review recommendation with parlay-specific penalties applied

### API Usage

The calculator also provides a REST API endpoint:

```bash
POST /api/calculate
Content-Type: application/json

{
  "bankroll": 10000,
  "riskTolerance": "medium",
  "dailyCap": 0.03,
  "bet": {
    "type": "single",
    "probability": 0.52,
    "decimalOdds": 1.98,
    "confidence": 0.5
  },
  "currentDailyExposure": 0
}
```

Response:

```json
{
  "ev": 0.0296,
  "kelly": 0.0038,
  "effectiveKelly": 0.0038,
  "payoutMultiple": 1.98,
  "action": "BET",
  "reason": "Solid edge (3.0% EV). Recommended stake = $37.76 (0.38% of bankroll)",
  "stakeSizes": {
    "conservative": 18.88,
    "standard": 37.76,
    "aggressive": 56.63
  },
  "riskLevel": "MODERATE",
  "explanation": "Excellent opportunity! This single has 2.96% expected value with a 52.00% win probability at 1.98x payout. This is a relatively low-variance bet with steady expected growth."
}
```

## Calculations Explained

### Expected Value (EV)

```
EV = (probability × decimal_odds) - 1
```

Only bets with positive EV are recommended.

### Kelly Criterion

```
full_kelly = (p × (b + 1) - 1) / b
where b = decimal_odds - 1

effective_kelly = full_kelly × confidence × fractional_kelly
```

Fractional Kelly reduces the recommended stake to manage variance.

### Parlay Penalties

```
combined_probability = prob_1 × prob_2 × ... × prob_n
combined_odds = odds_1 × odds_2 × ... × odds_n

If correlation > 0.6:
  probability = probability × (1 - correlation × 0.15)

If correlation > 0.85:
  BLOCK parlay entirely

Parlay Kelly reduction:
  effective_kelly = base_kelly / (payout_multiple ^ 1.3)
```

### Bankroll Protection

Per-bet caps based on payout multiple:
- ≤1.6x → max 1.5% of bankroll
- 1.7-2.2x → max 0.75% of bankroll
- 2.3-3.0x → max 0.3% of bankroll
- >3.0x → max 0.1% of bankroll

Daily exposure cap: 3% of bankroll (configurable)

## Development

### Type Checking

```bash
npm run build
```

### Linting

```bash
npm run lint
```

## Deployment

### Vercel (Recommended)

1. Push code to GitHub
2. Import project to Vercel
3. Deploy automatically

### Self-Hosted

```bash
npm run build
npm start
```

The app runs on port 3000 by default.

## License

MIT

## Disclaimer

This tool is for educational and entertainment purposes only. Sports betting involves risk and may not be legal in all jurisdictions. Always gamble responsibly and only bet what you can afford to lose. This tool does not guarantee profits and should not be considered financial advice.
