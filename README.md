# Hiver Macros — PM Assignment Prototype

> *This is a candidate PM assignment prototype. Not affiliated with or endorsed by Hiver. UI references Hiver's product for demonstration purposes only.*

## How to run locally

```bash
npm install
npm run dev
```

Open http://localhost:5173

## How to build

```bash
npm run build
```

## Demo flow (90 seconds)

1. **Start in Agent View** — CX Care inbox, first conversation selected, empty Hiver panel
2. **Triage Flow (Path B)** — click `⚡ Apply Macro` in right panel → pick "Shipment Status Query" → watch panel update live (Ravi assigned, status → Pending, tag added, priority → High), yellow flash, activity log
3. **Switch to Admin View** — see 2 existing macros in list
4. **Create a macro** — `+ Create Macro` → fill "Refund Request" → check Assign (Priya Sharma) + Status (Open) + Tags (Refund) + Priority (High) → Save → green toast
5. **Back to Agent View** → select conv-2 → Reply Flow (Path A): click `⚡ Macros` in composer toolbar → "Refund Request" appears → select → badge shown → Send → panel updates

## Edge cases demonstrated

| # | How to trigger |
|---|---|
| 1 | Admin View → Tags tab → delete "Shipment-Status" → Agent View → apply "Shipment Status Query" macro → warning toast |
| 2 | N/A — handled server-side (see code comment) |
| 3 | Path A: select macro with template → close composer with ✕ → panel NOT updated |
| 4 | Search "zzz" in macro picker → empty state |
| 5 | Change a conv status to Closed → apply macro that sets Open/Pending → confirmation modal |
