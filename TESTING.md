# Testing Guide

This document provides test scenarios to verify the calculator is working correctly.

## Test Scenarios

### 1. Positive EV Single Bet (BET Action)

**Input:**
```json
{
  "bankroll": 10000,
  "riskTolerance": "low",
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

**Expected:**
- Action: BET
- EV: ~3.0%
- Recommended stake: ~$38
- Risk Level: MODERATE

### 2. Negative EV Bet (SKIP Action)

**Input:**
```json
{
  "bankroll": 10000,
  "riskTolerance": "medium",
  "dailyCap": 0.03,
  "bet": {
    "type": "single",
    "probability": 0.4,
    "decimalOdds": 2.0,
    "confidence": 0.8
  },
  "currentDailyExposure": 0
}
```

**Expected:**
- Action: SKIP
- EV: -20%
- Reason: "No edge detected (EV ≤ 0)"

### 3. High Kelly Bet (SKIP due to bankroll cap)

**Input:**
```json
{
  "bankroll": 10000,
  "riskTolerance": "medium",
  "dailyCap": 0.03,
  "bet": {
    "type": "single",
    "probability": 0.65,
    "decimalOdds": 1.85,
    "confidence": 0.8
  },
  "currentDailyExposure": 0
}
```

**Expected:**
- Action: SKIP
- EV: ~20%
- Reason: Exceeds bankroll cap
- This demonstrates that even positive EV bets can be blocked by risk management

### 4. 2-Leg Parlay (REDUCE Action)

**Input:**
```json
{
  "bankroll": 10000,
  "riskTolerance": "medium",
  "dailyCap": 0.03,
  "bet": {
    "type": "parlay",
    "legs": [
      {"probability": 0.6, "decimalOdds": 1.7, "confidence": 0.8},
      {"probability": 0.7, "decimalOdds": 1.5, "confidence": 0.9}
    ],
    "correlation": 0.3
  },
  "currentDailyExposure": 0
}
```

**Expected:**
- Action: REDUCE or BET
- Combined probability: 42% (0.6 × 0.7)
- Combined odds: 2.55x (1.7 × 1.5)
- Parlay penalty applied to Kelly fraction
- Smaller stake due to higher payout multiple

### 5. Highly Correlated Parlay (BLOCKED)

**Input:**
```json
{
  "bankroll": 10000,
  "riskTolerance": "medium",
  "dailyCap": 0.03,
  "bet": {
    "type": "parlay",
    "legs": [
      {"probability": 0.7, "decimalOdds": 1.5, "confidence": 0.9},
      {"probability": 0.7, "decimalOdds": 1.5, "confidence": 0.9}
    ],
    "correlation": 0.9
  },
  "currentDailyExposure": 0
}
```

**Expected:**
- Action: SKIP
- Reason: "Parlay blocked due to high correlation (>0.85)"
- This protects against correlated outcomes (e.g., same game parlays)

### 6. Moderate Correlation Parlay (Penalized)

**Input:**
```json
{
  "bankroll": 10000,
  "riskTolerance": "medium",
  "dailyCap": 0.03,
  "bet": {
    "type": "parlay",
    "legs": [
      {"probability": 0.65, "decimalOdds": 1.6, "confidence": 0.8},
      {"probability": 0.65, "decimalOdds": 1.6, "confidence": 0.8}
    ],
    "correlation": 0.7
  },
  "currentDailyExposure": 0
}
```

**Expected:**
- Action: BET or REDUCE
- Probability penalty applied: reduced by (0.7 × 0.15) = 10.5%
- Lower recommended stake due to correlation penalty

### 7. Daily Exposure Cap Test

**Input (First Bet):**
```json
{
  "bankroll": 10000,
  "riskTolerance": "low",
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

**Input (Second Bet - after placing first):**
```json
{
  "bankroll": 10000,
  "riskTolerance": "low",
  "dailyCap": 0.03,
  "bet": {
    "type": "single",
    "probability": 0.52,
    "decimalOdds": 1.98,
    "confidence": 0.5
  },
  "currentDailyExposure": 250
}
```

**Expected:**
- First bet: BET with ~$38 stake
- Second bet: Available exposure reduced (only $50 left if daily cap is $300)
- May result in REDUCE or SKIP depending on remaining exposure

## Manual UI Testing

### Single Bet Flow
1. Navigate to http://localhost:3000
2. Default values should show a valid BET recommendation
3. Change probability to 0.4 → should show SKIP (negative EV)
4. Change probability back to 0.65 → might show SKIP due to bankroll cap
5. Change to Low risk tolerance and probability 0.52 → should show BET

### Parlay Flow
1. Click "Parlay" tab
2. Click "+ Add Leg" twice to create 2-leg parlay
3. Set both legs to: probability 60%, odds 1.7, confidence 0.8
4. Should see combined metrics: 36% win prob, 2.89x odds
5. Set correlation to 0.9 → should block parlay
6. Reduce correlation to 0.5 → should allow with penalty

### Risk Dashboard
1. Click "Record Bet (Track Exposure)" when BET is recommended
2. Daily exposure should increase
3. Available exposure should decrease
4. Progress bar should update
5. Click "Reset Daily Exposure" to reset

### Responsive Design
1. Resize browser window to mobile size
2. Layout should stack vertically
3. All inputs should remain accessible
4. Buttons should remain tappable

## API Testing

Run these curl commands to test the API directly:

```bash
# Test 1: Positive EV bet
curl -X POST http://localhost:3000/api/calculate \
  -H "Content-Type: application/json" \
  -d '{"bankroll":10000,"riskTolerance":"low","dailyCap":0.03,"bet":{"type":"single","probability":0.52,"decimalOdds":1.98,"confidence":0.5},"currentDailyExposure":0}'

# Test 2: Negative EV bet
curl -X POST http://localhost:3000/api/calculate \
  -H "Content-Type: application/json" \
  -d '{"bankroll":10000,"riskTolerance":"medium","dailyCap":0.03,"bet":{"type":"single","probability":0.4,"decimalOdds":2.0,"confidence":0.8},"currentDailyExposure":0}'

# Test 3: Correlated parlay
curl -X POST http://localhost:3000/api/calculate \
  -H "Content-Type: application/json" \
  -d '{"bankroll":10000,"riskTolerance":"medium","dailyCap":0.03,"bet":{"type":"parlay","legs":[{"probability":0.7,"decimalOdds":1.5,"confidence":0.9},{"probability":0.7,"decimalOdds":1.5,"confidence":0.9}],"correlation":0.9},"currentDailyExposure":0}'
```

## Edge Cases to Test

1. **Zero bankroll**: Should handle gracefully
2. **Zero probability**: Should skip or handle as invalid
3. **Odds < 1.0**: Should handle or reject
4. **Confidence = 0**: Should result in Kelly = 0
5. **Confidence = 1.0**: Should use full Kelly (with fractional applied)
6. **Empty parlay legs**: Should return error
7. **Single leg parlay**: Should work like a single bet
8. **Very high payout parlay (>10x)**: Should heavily penalize or block

## Performance Testing

- Multiple rapid calculations should not cause issues (debounced)
- Large parlays (5+ legs) should calculate correctly
- Browser should remain responsive during calculations

## Acceptance Criteria

✅ All core calculation functions work correctly
✅ Bankroll caps enforced per payout multiple
✅ Correlation detection works (penalize > 0.6, block > 0.85)
✅ Decision engine outputs BET/REDUCE/SKIP with clear reasoning
✅ API endpoint accepts bet data and returns recommendations
✅ Frontend form for single bet input with real-time calculation
✅ Frontend form for parlay builder (add/remove legs)
✅ Recommendation card displays action, stake sizes, risk level, explanation
✅ Bankroll status dashboard shows daily exposure and available balance
✅ Tailwind styling: professional, mobile responsive, color-coded actions
✅ All calculations are accurate and match expected outcomes
✅ Edge cases handled: negative EV, correlation > 0.85, daily cap exceeded, zero bankroll
