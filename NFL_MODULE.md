# NFL Player Performance Analysis Module

## Overview

The NFL Player Performance Analysis module is an analytical tool designed to project NFL player performance using outcome distributions and probability ranges, rather than single-point predictions. This tool is **informational only** and does not provide betting advice.

## Key Features

### 1. Outcome Distribution Analysis
Instead of predicting a single fantasy point total, the module provides:
- **Floor (25th percentile)**: Worst-case reasonable scenario
- **Median (50th percentile)**: Expected outcome
- **Ceiling (75th percentile)**: Things go well scenario  
- **Boom (90th percentile)**: Exceptional performance

### 2. Risk Assessment
- **Bust Probability**: Likelihood of underperforming expectations
- **Boom Probability**: Likelihood of exceptional performance
- **Volatility Score**: Measures consistency vs. variance in outcomes
  - LOW: Consistent, predictable performance
  - MEDIUM: Moderate variance
  - HIGH: Boom-or-bust potential

### 3. Position-Specific Projections

#### Quarterback (QB)
- Passing yards and TD probability
- Rushing contribution for mobile QBs
- Based on team scoring expectations and red zone usage

#### Running Back (RB)
- Carries, rushing yards, rushing TDs
- Receptions, receiving yards, receiving TDs
- Accounts for snap share, carry share, and pass-catching role

#### Wide Receiver (WR)
- Targets, receptions, receiving yards
- TD probability based on red zone usage
- Target share and snap percentage driven

#### Tight End (TE)
- Similar to WR but with adjusted volume expectations
- Higher catch rates, lower yards per reception
- Enhanced red zone TD probability

### 4. Context Adjustments

The module applies intelligent multipliers based on:

#### Game Script
- **Favored teams**: RBs benefit (more rushing when winning), pass catchers penalized
- **Underdog teams**: Pass catchers benefit (throwing to catch up), RBs penalized
- **Neutral**: No adjustment

#### Defensive Matchup
- Optional rating (1-10, where 10 = worst defense)
- Converts to a multiplier affecting baseline projection

#### Usage Concentration
- High usage (70%+ snap/share): Slight boost (focal point of offense)
- Medium usage (50-70%): Neutral
- Limited usage (<50%): Penalty (complementary role)

#### User Confidence
- Self-assessed confidence in input accuracy
- Affects final projection adjustments (0.95x to 1.05x)

## How to Use

### Required Inputs
1. **Player Name**: e.g., "Justin Jefferson"
2. **Position**: QB, RB, WR, or TE
3. **Opponent Team**: e.g., "Packers"
4. **Game Context**: Favored, Neutral, or Underdog
5. **Projected Team Points**: Expected total scoring (0-60)
6. **Snap Percentage**: % of offensive snaps (0-100)
7. **Target/Carry Share**: % of team targets or carries (0-100)
8. **Red Zone Usage**: % involvement in red zone (0-100)
9. **Confidence Level**: How confident you are in these inputs (0-1)

### Optional Inputs
- **Defensive Matchup Rating**: 1-10 scale (10 = best matchup)
- **Coverage Type**: Zone, Man, or Mixed

### Interpreting Results

#### When to Trust the Projection
- High confidence input (>0.75)
- Medium volatility (predictable outcomes)
- Player has established role (>50% snaps)

#### When to Be Cautious
- Low confidence input (<0.6)
- High volatility (boom/bust)
- Limited usage (<30% snaps)
- Injury concerns or new role

## Calculation Methodology

### Step 1: Baseline Projection
Position-specific formulas estimate raw statistics:
- QB: `passing_yards = team_points × 12` (correlation-based)
- RB: `carries = snap% × carry_share × 25` (team carry assumption)
- WR/TE: `targets = snap% × target_share × 35` (team pass attempt assumption)

### Step 2: Outcome Distribution
Volatility score calculated from:
- Position baseline (QBs more stable than WRs)
- Usage level (lower usage = higher volatility)
- Share of work (concentrated vs. distributed)

Percentiles derived from volatility:
- High volatility = wider ranges (more boom/bust)
- Low volatility = narrower ranges (consistent)

### Step 3: Context Adjustments
Multipliers applied to baseline:
```
total_multiplier = game_script × matchup × usage × confidence
```
Typically ranges from 0.8 to 1.2 (±20%)

### Step 4: Final Projection
Adjusted values:
```
adjusted_median = baseline × total_multiplier
adjusted_floor = floor × total_multiplier
adjusted_ceiling = ceiling × total_multiplier
```

## Example Use Cases

### Scenario 1: Feature Back
**Input:**
- Player: Derrick Henry (RB)
- Opponent: Jaguars
- Game Context: Favored
- Projected Team Points: 28
- Snap%: 85, Carry Share: 65%, Red Zone: 70%
- Confidence: 0.85

**Expected Output:**
- Median: 18-22 fantasy points
- Volatility: LOW (workhorse with consistent volume)
- Boom probability: ~8% (not highly volatile)
- Bust probability: ~15% (low risk)

### Scenario 2: Boom/Bust WR
**Input:**
- Player: DK Metcalf (WR)
- Opponent: 49ers
- Game Context: Underdog
- Projected Team Points: 21
- Snap%: 75, Target Share: 22%, Red Zone: 45%
- Confidence: 0.70

**Expected Output:**
- Median: 12-16 fantasy points
- Volatility: HIGH (big play dependent)
- Boom probability: ~12% (capable of huge games)
- Bust probability: ~25% (can disappear)

## Architecture

### File Structure
```
app/lib/nfl/
├── types.ts                    # TypeScript interfaces
├── baseline_projections.ts     # Position-specific calculations
├── outcome_distribution.ts     # Percentile and volatility logic
├── context_adjustments.ts      # Game script, matchup, usage adjustments
└── player_analyzer.ts          # Main analysis function

app/components/nfl/
├── PlayerInput.tsx             # Input form
└── ProjectionResults.tsx       # Results display
```

### Integration
The NFL module is **completely independent** from the bankroll/parlay optimizer:
- Separate state management
- Separate UI components
- No shared logic (except styling)
- Mode switcher toggles between tools

## Important Disclaimers

### This Tool Is NOT:
- ❌ A betting recommendation system
- ❌ A guaranteed prediction
- ❌ Connected to live data or APIs
- ❌ Accounting for injuries, weather, or lineup changes

### This Tool IS:
- ✅ An analytical framework for projecting ranges
- ✅ A risk assessment tool (volatility, boom/bust)
- ✅ A context-aware projection system
- ✅ For informational and educational purposes only

### Limitations
1. **Manual Data Entry**: All inputs are user-provided
2. **Simplified Model**: Real NFL outcomes involve countless variables
3. **No Injury Tracking**: Assumes player is healthy and starting
4. **No Line Movement**: Doesn't track betting lines or market reactions
5. **Historical Averages**: Based on typical statistics, not specific matchup history

## Future Enhancements (Not Included in MVP)

Potential additions:
- Historical performance data integration
- Weather impact adjustments
- Defensive personnel tracking (CB matchups, etc.)
- Vegas totals integration
- Multi-player comparison tool
- Props line comparison (over/under suggestions)
- Export projections to CSV
- Save player profiles

## Technical Notes

### Performance
- All calculations run client-side (no API calls)
- Instant results with 300ms debounce
- Lightweight computation (no heavy math libraries)

### Scoring
- Uses PPR (Point Per Reception) scoring by default
- Passing TDs: 4 points
- Rushing/Receiving TDs: 6 points
- Passing yards: 0.04 points per yard
- Rushing/Receiving yards: 0.1 points per yard
- Receptions: 1 point each

### Accuracy Expectations
This is a **theoretical model**, not a predictive oracle:
- Median projections should be within ±30% of actual outcomes
- Volatility assessment helps identify consistent vs. unpredictable players
- Use as one of many analytical inputs, not the sole decision factor

## Support & Feedback

This module is designed to complement, not replace, your own analysis. Always:
- Cross-reference with expert rankings
- Account for recent news (injuries, lineup changes)
- Consider your own research and intuition
- Use ranges, not just median projections

---

**Version**: 1.0.0  
**Last Updated**: December 2024  
**License**: MIT  
**Status**: Production Ready
