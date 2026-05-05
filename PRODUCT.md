# NexTrade — Product Description

A walkthrough of what every feature does on screen — what you see, what you can tap, what each filter and option changes visually. Read top-to-bottom and you'll know how to use the whole app.

---

## The screen, top to bottom

Everything is laid out as one phone-shaped column. The order from top to bottom is:

1. **Status bar / safe-area** — leaves room for the iOS notch.
2. **Top tabs** — Spot · Margin.
3. **Pair header** — pair name, live price, 24h numbers, action icons, and the 24h range bar.
4. **Sub-tabs** — Order · Chart · Open · Trades. Switches what the big middle area shows.
5. **Main pane** — the chart (or one of the trade panes).
6. **Indicator ribbon** — the toggle row of MA / EMA / BOLL / SAR / etc.
7. **Order book / trades panel** — bid–ask ladder or live trades feed.
8. **Quick Trade bar** — the green Buy / red Sell buttons.
9. **Bottom nav** — Home · Earn · **Trade** (orange floating button) · Wallet · More.

---

## 1. Top tabs (Spot · Margin)

The top of the page lets you switch between **Spot** and **Margin** trading modes. The active tab is shown in white; inactive in grey. Tapping a tab swaps the trading context (Spot is fully wired in v1; Margin is a label).

- **Spot** — buying/selling the actual asset for immediate settlement. You pay USDT, you get BTC; no leverage, no liquidation risk. Your downside is bounded by what you put in. This is the default mode and the only one fully wired in v1.
- **Margin** — borrowing funds from the exchange to take a bigger position than your balance allows. Amplifies both gains and losses, and adds **liquidation risk** (if the trade moves enough against you, your collateral gets seized to repay the loan). Suitable only for traders who understand leverage.

When the optional Bybit-superset flag is on, this row expands to **Convert · Spot · Futures · Options · TradFi · Alpha**:
- **Convert** — instant swap one asset for another at a quoted rate, no order book interaction. Easiest way to move between assets without thinking about price.
- **Spot** — same as above.
- **Futures** — perpetual or dated contracts that track the underlying asset's price. Use leverage; pay/receive funding. Used to speculate without holding the underlying or to hedge a Spot position.
- **Options** — contracts giving the right (not obligation) to buy/sell at a strike price by an expiry. Used for asymmetric bets, hedges, and yield strategies.
- **TradFi** — "traditional finance" gateway: tokenised stocks, FX, commodities. Brings non-crypto exposure into the same wallet.
- **Alpha** — a curated section for early-listed / pre-launch tokens; higher risk, higher potential, separate from the main spot listings.

The hamburger icon on the far left opens the side menu.

---

## 2. Pair header

Everything you need to know about the asset you're trading at a glance.

### Pair name (`BTC/USDT ▾`)
- Tap the name (or the chevron) to open the **Pair Picker**.
- Acts as a button — the small down-arrow signals it's tappable.

### Last price
- Big tabular number, 28 px tall.
- **Flashes green when the price ticks up, red when it ticks down**, then settles into the day's directional colour (green if 24h % is positive, red if negative).
- Updates live every WebSocket tick.

### % change pill
- The small `+0.93%` or `-1.42%` line.
- Green for positive, red for negative.

### MM badge + position icons
- A green **MM** pill (Margin Mode label) — a visual reminder of which trading mode is active. In Margin mode this would also typically display your active leverage (e.g. `5×`).
- Two small square icons (wallet, layers) for jumping into your position or wallet quickly — shortcuts so you can check balance/exposure without leaving the chart.

### 24h numbers (right column)
- **24h High** — highest trade price in the last 24 hours. Why it matters: marks the most recent ceiling — a level traders watch as resistance, and a break above it signals fresh strength.
- **24h Low** — lowest trade price in the last 24 hours. Why it matters: the recent floor; often watched as support, and a break below it signals fresh weakness.
- **24h Turnover** — total quote-volume traded in the last 24 hours (in USDT), formatted as `725.14M`. Why it matters: a quick read on **how active and liquid** this market is. Higher turnover = tighter spreads, smaller slippage, more reliable price action; very low turnover = easy to manipulate, wide spreads.

### Action icons row
Four small icons:
- **✦ Sparkles** ("Smart") — quick access to AI / promo features (smart insights, suggestions, campaigns).
- **★ Star** — toggles whether this pair is in your favourites. Favourited pairs surface at the top of the pair picker so you can jump between your watchlist quickly without searching every time.
- **🔔 Bell** — opens the **price-alert sheet**. Set a price level and the app pushes a notification when crossed. Use it so you don't have to babysit the chart waiting for a level to be reached — set the alert and walk away.
- **↗ Share** — copies a shareable link to this chart state (pair, timeframe, indicators, drawings). Useful for sending a setup to another trader or saving a snapshot you can come back to.

### 24h range bar
Below the action icons:
- A thin horizontal track running from the **24h Low** (left number) to the **24h High** (right number).
- A round white marker shows where the **current price** sits inside that range.
- The bar is filled in green from the left up to the marker — so a marker near the right means price is closer to the day's high.
- **What it's for:** an instant visual answer to "where in today's range are we?" A marker pinned to the right means today is closing on its highs (bullish, but possibly extended); a marker on the left means we're near the day's lows (bearish, but possibly oversold). It's the same info as 24h H/L numbers, but spatial and faster to read.

### Pair picker (opened by tapping the pair name)
A bottom-sheet drawer:
- A **search box** at the top — filters by symbol substring.
- A scrollable list of all USDT-quoted pairs sorted by **24h volume** (highest first). Sorting by volume puts the most liquid, most-traded markets at the top — which is also where most retail attention is, and where execution is cleanest. Niche pairs are still findable via search.
- Each row shows: `BASE/QUOTE`, last price, 24h volume, and 24h % (coloured) — enough context to decide whether the pair is worth opening before you tap.
- Tap any row → the whole app instantly switches to that pair (chart, header, order book, trades, drawings, indicators all re-fetch).
- The list updates live while open, so prices and 24h % aren't stale by the time you make a choice.

---

## 3. Sub-tabs (Order · Chart · Open · Trades)

The strip just under the pair header decides what fills the big middle area:

- **Order** — the place-order form (buy/sell, market/limit/stop, qty slider).
- **Chart** — the live price chart, indicators, drawings, order book, quick-trade.
- **Open** — your currently-open paper orders, with cancel buttons.
- **Trades** — the live aggregated-trades feed for the pair.

The active tab is shown white with an orange underline.

To the right of the sub-tabs is a small icon row (sparkles / star / bell / share) duplicating the pair-header actions for quick reach.

---

## 4. The chart

When the **Chart** sub-tab is active, the middle area is a stack: chart toolbar → chart → indicator ribbon → order book → quick-trade bar.

### 4.1 Chart toolbar (above the chart)

Two clusters of controls.

**Left side — timeframe row:**
- A `Time` label that opens the full timeframe picker.
- 5 quick-pick chips for your favourite intervals (default `15m · 1h · 4h · 1D · 1m`).
- A `1m ▾`-style chip on the far right showing the **active interval** — tapping it opens the picker.

**Right side — chart actions:**
- **Depth** — a toggle. When on, a translucent histogram of **order-book depth** is drawn against the right price axis.
  - **What it shows:** at each price level, the cumulative quantity of resting limit orders sitting in the book (buy orders below current price, sell orders above). A wide bar means a "wall" of liquidity; a thin bar means the book is sparse there.
  - **What it's for:** seeing where pending orders are concentrated, which often act as **near-term support/resistance**. A thick bid wall at 79 500 makes it harder for price to break below; a thick ask wall at 81 000 makes a breakout harder.
- **✏️ Pencil** — opens the drawing palette on the chart's left edge.
- **✛ Crosshair** — opens the **Chart Settings sheet** (Drawing / Indicators / Date / Others tabs).
- **▦ Grid** — opens the **Indicator Settings sheet** (the Main / Secondary indicator list).

### 4.2 The chart itself

By default you see green/red Japanese candlesticks with a price axis on the right and a time axis at the bottom.

#### What you see on the chart

- **Candles / bars / line / area** — the primary price series, switchable in Chart Style.
- **Price tag on the right axis** — a small chip showing the latest price, coloured by the candle direction, with a `▶` pointer on the right edge. Lets you read the current price without losing your eye in the candles.
- **Bar-close countdown** — top-right of the chart, e.g. `00:42`. Counts down to the close of the current bar. **Why it matters:** many trading systems only act on **closed** candles, not in-progress ones (because mid-bar price action can reverse before close). The countdown tells you exactly how long until the current candle locks in, so you know whether a "breakout" you're watching has actually happened or might still un-happen.
- **Grid lines** — faint vertical and horizontal grid (toggleable). Helps eyeball price and time alignment without the crosshair.
- **OHLCV readout** — when the crosshair is active, a top-left line shows `O / H / L / C / Vol` for the bar under your finger. **What it's for:** reading the exact open, high, low, close, and volume of any historical bar — essential for journaling specific bars, analysing reactions to news, or measuring the size of a candle precisely.

#### How you interact with the chart

| Gesture | What it does |
|---|---|
| Drag with one finger | Pans the chart left/right through history. |
| Pinch with two fingers | Zooms in or out. The midpoint between your fingers stays anchored. |
| Long-press (about a third of a second) | Activates the persistent crosshair. The OHLCV readout populates with the bar under your touch. |
| Tap | Picks a point — used as an anchor when a drawing tool is active. |

A short haptic tap fires when:
- The crosshair activates.
- A drawing snaps to an OHLC value (Magnet mode).
- An order fills.

### 4.3 Timeframe picker

Tapping `Time` or the active-interval chip opens a sheet:

```
1s   1m   3m   5m   30m
2h   6h   12h  1W   1M
```

(15m, 1h, 4h, 1D, plus the active interval are also visible as the inline toolbar shortcuts.)

**What a timeframe is:** each candle (or bar) on the chart represents the price action over one unit of time. On the 1m timeframe each candle is one minute; on 1D each candle is a full trading day. Switching timeframe doesn't change the data — only the lens you view it through.

**How traders pick one:**
- **1s / 1m / 3m / 5m** — scalping and very short-term entries; shows micro-structure and order-flow noise.
- **15m / 30m / 1h / 2h** — intraday swing trading; the bread-and-butter timeframes for day traders.
- **4h / 6h / 12h / 1D** — multi-day swing trading; less noise, clearer trends, the core of "macro" technical reads.
- **1W / 1M** — long-term investing; only the biggest moves are visible.

A common workflow is **multi-timeframe analysis** — check the trend on a higher timeframe (e.g. 1D), then drop to a lower one (e.g. 1h) for a precise entry that aligns with the higher-TF direction.

- Tap any chip → the chart re-fetches that timeframe, including indicator math, in one go.
- The active interval is outlined in white.
- **Customize Intervals ›** at the bottom opens a chip-reorder editor where you choose **which 5 chips show in the toolbar** (max 5, persisted across sessions). Useful because most traders only flip between 3–5 timeframes regularly — pin those, hide the rest.

### 4.4 Chart styles

Open the **Chart Style sheet** from the crosshair icon → not directly, but via the Others tab → Customize, or by editing prefs. The sheet lets you change:

| Setting | Visual effect | Best for |
|---|---|---|
| **Type** — Candle | Standard OHLC candlesticks: each bar shows open, high, low, close as a body + upper/lower wick. The default. | Reading price action in detail — wick lengths, body sizes, and patterns (engulfing, doji, hammer) all become visible. |
| **Type** — Bar | OHLC bars (a vertical line with a left tick = open, right tick = close). Same data as candles but no body fill. | Traders who want to see the OHLC values without the visual weight of candle bodies. Common with American technical analysts. |
| **Type** — Line | Single line connecting close prices only. | Spotting the **overall trend** without the noise of intra-bar wicks. Useful for reading long-term direction or comparing several charts side by side. |
| **Type** — Area | Same line as Line, but with a coloured gradient filling down from the line to the axis. Looks like a mountain. | A clean, presentation-friendly view — same trend-reading benefits as Line, with extra visual emphasis on the price level (good for screenshots and big-picture reads). |
| **Bullish colour** | Sets the up-candle / up-bar / up-area colour. Pick from 8 presets. |
| **Bearish colour** | Sets the down colour. |
| **Scale Position** — Left | Price axis on the left edge instead of right. |
| **Scale Position** — Middle | Both axes drawn (mirrored). |
| **Scale Position** — Right | Default — price axis on the right. |
| **Candlestick Info Mode** — Inline | Shows the OHLCV line at the top of the chart. |
| **Candlestick Info Mode** — Popup | Shows OHLCV in a floating box near the crosshair. |
| **Vibration** | Master switch for haptic feedback. |
| **Automatic Fullscreen** | When on, rotates the device into landscape on chart entry. |

Switching the chart type **does not reload data or reset zoom** — only the price series swaps; indicators, drawings, and pan/zoom are preserved.

---

## 5. Indicators

Technical analysis layers drawn on top of the price (or in their own panes below the price).

### 5.1 The indicator ribbon

A horizontal scrollable strip *just under the chart*. Each chip is one indicator family:

```
MA · EMA · BOLL · SAR · MAVOL · MACD · KDJ · RSI · WR · StochRSI
```

- **Tap a chip** → toggles that indicator on or off. Active chips are white; inactive are grey.
- **Long-press a chip** → opens that indicator's config sheet directly.
- The first 4 (MA, EMA, BOLL, SAR) **draw on top of the price**.
- The next 6 (MAVOL through StochRSI) **each open a stacked sub-pane** below the price chart, sharing the same time axis. You can have 5+ panes visible at once if you turn them all on.

### 5.2 Indicator Settings sheet

Opened from the **Grid** icon on the toolbar. Two sections:

#### Main Indicator (price overlays)

- **Moving Average (MA)** — up to 11 simple moving-average lines on the price.
  - **What it is:** the arithmetic average of the last N closing prices, redrawn each bar. Smooths out noise so the underlying trend becomes visible.
  - **What it's for:** identifying trend direction (price above the MA → uptrend; below → downtrend), spotting dynamic support/resistance, and catching crossovers between fast and slow MAs (e.g. 50 crossing above 200 = the classic "golden cross" signal).
  - **How to read it:** a price that rides above a rising MA signals strength; a flat tangled cluster of MAs signals chop/range; price reclaiming a long-period MA after a sell-off is often treated as a trend-change confirmation.
  - Each row has a checkbox, a label, a colour swatch, and a period stepper (`− value +`).
  - By default rows 1–3 are on with periods 7, 14, 28; rows 4–11 are off. Short periods (7) react quickly but whip around; long periods (200+) are slower but smoother.
  - Visually: smoothed lines tracking the price's rolling average.
- **Moving Average Exponential (EMA)** — same UI as MA, but uses an exponential weighting (more recent prices count more than older ones).
  - **What it is:** like SMA but weighted — the most recent bar pulls the line harder than the oldest bar in the window, so the EMA hugs price more tightly.
  - **What it's for:** the same uses as MA, but preferred by traders who want to catch trend turns earlier. The trade-off: it reacts faster, but it also produces more false signals in choppy markets.
  - **How to read it:** EMA crossovers (e.g. 9 EMA crossing 21 EMA) are common short-term entry/exit triggers. EMA also acts as a "trend filter" — many systems only take longs when price is above their key EMA.
  - Defaults: 7, 14, 28.
- **Bollinger Bands (BOLL)** — three lines that envelope the price.
  - **What it is:** a centre line (a moving average) with two outer bands plotted at ±N standard deviations of price. Because standard deviation is a measure of volatility, the bands automatically widen and contract with the market.
  - **What it's for:** measuring volatility and identifying statistical extremes. Roughly 95% of price action stays inside the bands at the default 2σ setting, so a tag of the upper/lower band is a "stretched" condition.
  - **How to read it:**
    - Price tagging the **upper band** = potentially overbought / extended.
    - Price tagging the **lower band** = potentially oversold / extended.
    - **Squeeze** (bands very narrow) = volatility is compressed and a big move often follows — direction unknown until the breakout.
    - **Walking the band** (price hugging one band for many bars) = strong trend, not a reversal signal — don't fade it.
  - **Length** stepper (default 20) — window for the moving average and standard deviation.
  - **Multiplier** stepper (default 2) — how many standard deviations the upper/lower bands sit from the mid line. Higher = wider, fewer touches; lower = narrower, more touches.
  - **Three colour swatches** — mid, upper, lower lines.
  - Visually: a moving "channel" — wide when volatility is high, narrow when it's low.
- **Parabolic SAR** ("Stop And Reverse") — a series of dots that print above or below each candle and flip sides when momentum reverses.
  - **What it is:** an indicator developed by J. Welles Wilder that places a single dot per bar at a price calculated to chase the trend. The dot accelerates closer to price the longer the trend lasts; when price crosses the dot, SAR "stops and reverses" to the other side of the bars.
  - **What it's for:** two main uses — (1) a quick visual readout of trend direction (dots **below** = uptrend, dots **above** = downtrend), and (2) a dynamic trailing stop. Many traders place their stop-loss at the SAR value and trail it bar by bar.
  - **How to read it:** when SAR flips sides, that's the signal that the prior trend has ended. SAR works well in trending markets and badly in choppy/sideways markets — frequent flip-flops are a sign you should turn it off and trade something else.
  - **Start** (default 0.02) — initial acceleration factor. Lower values make SAR follow further behind price; higher values make it chase price more aggressively.
  - **Increment** (default 0.02) — how fast the acceleration factor grows on each new high (in an uptrend) or low (in a downtrend).
  - **Max** (default 0.2) — cap on the AF, so SAR doesn't catch up to price too fast.
  - **Colour swatch** — dot colour.

#### Secondary Indicator (each opens its own sub-pane)

- **Volume + VOLMA** — coloured bars sized by per-bar trading volume, plus up to 11 moving-average lines drawn over those bars.
  - **What it is:** Volume = total quantity of the asset traded during each bar. The bar height is that quantity; the colour matches the candle (green for up-bars, red for down-bars). VOLMA is just a moving average of those volume bars.
  - **What it's for:** confirming whether a price move has real conviction behind it. Price action without volume is suspect; price action with rising volume is "loud" and tends to be more durable.
  - **How to read it:**
    - **Breakout on big volume** → credible, more likely to follow through.
    - **Breakout on weak volume** → suspect, often fades.
    - **Climax bar** (huge volume after a long trend) → often marks exhaustion / reversal.
    - **Volume above its MA** → unusual interest in this bar; **below MA** → quiet.
  - Per-row: enable, colour, period.
  - Defaults: VOLMA 5 and VOLMA 10 enabled.
- **MACD (Moving Average Convergence Divergence)** — the classic trend/momentum indicator, with three plots stacked in one pane.
  - **What it is:** built from two EMAs of price.
    - **DIFF** = Fast EMA − Slow EMA (default 12 EMA − 26 EMA). This is the raw "convergence/divergence" line — when the fast EMA pulls away from the slow one, DIFF expands.
    - **DEA** (a.k.a. signal line) = an EMA of DIFF (default 9). This smooths DIFF and produces the trade trigger line.
    - **Histogram** = DIFF − DEA, drawn as bars. It expands when momentum is accelerating and contracts when it's fading.
  - **What it's for:** spotting changes in trend strength and direction, especially before they become obvious in price.
  - **How to read it:**
    - **DIFF crosses above DEA** → bullish momentum signal (often combined with MACD above zero).
    - **DIFF crosses below DEA** → bearish momentum signal.
    - **Zero-line cross** → a stronger trend-change confirmation.
    - **Histogram shrinking** while price keeps rising → momentum is fading even though price hasn't turned yet.
    - **Bullish/bearish divergence** (price makes a new high but MACD doesn't) → classic early reversal warning.
  - Histogram (positive bars green, negative red).
  - Steppers: **Fast** (12), **Slow** (26), **Signal** (9). Colour swatches for DIFF, DEA, hist+, hist−.
- **KDJ** — three oscillator lines (K, D, J) bounded around 0–100. Popular in Asian markets; effectively a stochastic oscillator with an extra "J" line for sensitivity.
  - **What it is:**
    - **K** = the "raw" stochastic — where the close sits relative to the high/low range over the last N bars.
    - **D** = a smoothed version of K (think of it as a moving average of K).
    - **J** = 3K − 2D — a faster, exaggerated version that can swing above 100 or below 0, exposing extremes K/D would hide.
  - **What it's for:** identifying overbought/oversold conditions and short-term turning points.
  - **How to read it:**
    - K and D **above 80** → overbought; pullback risk.
    - K and D **below 20** → oversold; bounce setup.
    - **K crossing above D** below 20 → buy signal.
    - **K crossing below D** above 80 → sell signal.
    - **J spiking past 100 or below 0** → unsustainable extreme; look for fade entries.
  - **Length** (9), **MA1** (3), **MA2** (3) steppers.
  - Three colour swatches.
- **RSI (Relative Strength Index)** — momentum oscillator on a fixed 0–100 scale, plotted as up to 11 lines at different periods.
  - **What it is:** a ratio of average up-moves to average down-moves over the last N bars, normalised to 0–100. RSI = 100 means every bar in the window closed up; RSI = 0 means every bar closed down.
  - **What it's for:** measuring how stretched a move is. Unlike MAs (which follow price), RSI shows the **rate of change** of price — useful for spotting exhaustion before price reverses.
  - **How to read it:**
    - **Above 70** → conventionally "overbought" — price is rising fast and may pause/pull back.
    - **Below 30** → conventionally "oversold" — price is falling fast and may bounce.
    - In strong trends, RSI can stay >70 (or <30) for many bars — don't fade trends just on level alone.
    - **Divergence** (price makes a higher high but RSI makes a lower high, or vice-versa) → one of the most-watched reversal signals in technical analysis.
    - **50 line** acts as a midline — RSI staying above 50 = bullish bias; below 50 = bearish bias.
  - Defaults: RSI 6, 12, 24. Shorter periods are noisier but more sensitive; longer periods are slower but more reliable.
  - Per-row enable, colour, period.
- **WR (Williams %R)** — momentum oscillator very similar to stochastics, plotted on a 0 to −100 scale (or 100 to 0 inverted, depending on display).
  - **What it is:** measures where the most recent close sits relative to the high–low range over the last N bars. Created by Larry Williams.
  - **What it's for:** essentially the same purpose as RSI/Stochastic — gauging overbought/oversold and momentum — but it reacts a bit faster and is preferred by some short-term traders.
  - **How to read it:**
    - **Above −20** (top of scale) → overbought.
    - **Below −80** (bottom of scale) → oversold.
    - Crossing back through −20/−80 from outside → entry/exit triggers.
    - In a strong uptrend, WR will spend most of its time in the "overbought" zone — that's normal, not a sell signal on its own.
  - Defaults: WR 14, WR 20.
- **StochRSI (Stochastic RSI)** — two lines (K, D) showing the stochastic oscillator applied **to the RSI** itself, instead of to price.
  - **What it is:** a "second-derivative" indicator — it tells you where RSI sits within its own recent high/low range. This makes it one of the most sensitive oscillators on a chart.
  - **What it's for:** catching extremes that RSI alone would smooth over. Because StochRSI is normalised to RSI's range, it spends more time pinned at 0 or 100 than RSI does — by design.
  - **How to read it:**
    - **Above 80** → RSI is near the top of its recent range (extra-overbought).
    - **Below 20** → RSI is near the bottom of its recent range (extra-oversold).
    - **K crossing above D** in the lower zone → buy trigger; **K crossing below D** in the upper zone → sell trigger.
    - StochRSI whipsaws a lot — best used in ranging markets and as a confirmation tool, not a standalone signal in strong trends.
  - Steppers: **RSI Length** (14) — period of the underlying RSI; **Stoch Length** (14) — lookback for the stochastic; **Smooth K** (3) and **Smooth D** (3) — smoothing on the K and D output lines.

#### Per-indicator controls
Inside any indicator config screen:
- **Reset** (top-right, orange) — restores defaults for that indicator only.
- **Steppers** use `−` and `+` buttons; numeric values are tabular.
- **Colour swatches** open a small grid of 8 preset colours; tap to select.

When you change a parameter the chart updates immediately — no Apply button needed.

---

## 6. Drawing tools

A vertical toolbar that appears on the chart's **left edge** when you tap the pencil icon. It contains 13 shape tools and 6 toggles/utilities.

### 6.1 Shape tools

For each tool, the workflow is: tap the tool → tap the chart at the required number of anchors → the drawing commits.

| Tool | Anchors | What you draw | What traders use it for |
|---|---|---|---|
| **Cursor** | 0 | No drawing — restores normal chart interaction. | The default "I'm just looking" mode. |
| **Trend Line** | 2 | A straight segment between two prices/times. | Connecting swing highs (resistance) or swing lows (support) to define the active trend's slope. Breaks of trend lines are common entry/exit triggers. |
| **Trend Angle** | 2 | Same as Trend Line, plus a degree label showing the slope's angle vs. horizontal. | Comparing the **steepness** of moves. Angles above ~60° usually aren't sustainable — they often mark blow-off tops or capitulation lows. |
| **Arrow** | 2 | Trend line with an arrowhead at the second anchor. | Annotating "I expect price to go from here to there" or marking event points (news, fills) for journaling. |
| **Vertical Line** | 1 | A vertical line through the chosen time, full chart height. | Marking specific moments — earnings releases, FOMC, the time you opened a position — across the whole chart. |
| **Horizontal Line** | 1 | A horizontal line at the chosen price, full chart width. | Marking a key price level (a major high/low, a round number, your stop) so you can see it from any zoom level. |
| **Horizontal Ray** | 1 | A horizontal line that extends only **to the right** of the anchor. | Marking a level that didn't exist before a certain bar — e.g. "this support only formed after the breakout, don't show it in earlier history." |
| **Ray** | 2 | A line that starts at anchor 1 and extends past anchor 2 indefinitely. | Projecting a trend line into the future to see where it intersects future price. |
| **Cross Line** | 1 | A `+` cross — vertical and horizontal lines through the same point. | Pinpointing a single price-time event (e.g. a specific candle close) at a glance. |
| **Rectangle** | 2 | A semi-transparent box between the two anchors. | Highlighting **zones** rather than precise lines — supply/demand zones, consolidation ranges, gap fill targets. |
| **Parallel Channel** | 3 | Two parallel trend lines plus a translucent fill — anchor 3 sets the channel width. | Drawing **trend channels**: when price oscillates within a sloped corridor, traders buy near the lower rail and sell near the upper rail until the channel breaks. |
| **Fib Retracement** | 2 | Horizontal lines at 0 / 0.236 / 0.382 / 0.5 / 0.618 / 0.786 / 1 of the price difference between anchors. | Estimating **how deep a pullback might go** in an ongoing trend. Anchor low-to-high in an uptrend; the 0.382, 0.5, and 0.618 levels are the most-watched re-entry zones. Built on Fibonacci ratios, which traders treat as natural pause points. |
| **Trend-Based Fib Extension** | 3 | Lines at 0 / 0.382 / 0.618 / 1 / 1.382 / 1.618 / 2.618 — used to project price targets after a swing. | Estimating **how far a continuation move might go** *after* a pullback completes. Set anchors at swing-low → swing-high → pullback-low; the 1.272, 1.618, and 2.618 levels become take-profit targets. |
| **Measure (ruler)** | 2 | A translucent box with a label showing the change in price/percent/bars between two anchors. | Quick "how big was this move, in % and time?" — handy for comparing the size of moves or sizing stops/targets. |
| **Eraser** | tap a drawing | Single-tap any drawing's anchor to delete it (within ~24 px). | Removing single drawings without wiping everything. |

### 6.2 Toggles & utilities (lower section of palette)

- **Continuous Drawing** — when on, the tool stays selected after you finish a shape, so you can draw multiple in a row. When off, the tool reverts to Cursor after each shape.
  - **What it's for:** when you're laying out many lines/levels at once (e.g. mapping a series of horizontal supports), keeping the tool active saves you re-selecting it every time.
- **Magnet Mode** — snaps the touch point to the **nearest OHLC value** of the bar under your finger. Helps you anchor exactly to a high or low. A short haptic tap confirms the snap.
  - **What it's for:** drawing precise levels is hard with a fingertip; a swing high you eyeball is rarely the *exact* high. Magnet pins your anchor to the bar's true open/high/low/close, so trend lines actually connect the wicks they should connect.
- **Hide All Drawings** — toggles visibility of every drawing on this chart without deleting them. Re-tap to bring them back.
  - **What it's for:** when you've layered a lot of analysis on the chart but want a clean view to look at fresh price action, hide them temporarily — your work stays saved.
- **Lock** — disables hit-testing, dragging, and erasing. Lets you interact with the chart underneath without accidentally moving a drawing.
  - **What it's for:** once a drawing is in the right place you usually don't want to move it again. Lock prevents fat-finger drags from displacing your trend lines while you're zooming or panning around them.
- **Eraser** (toolbar button) — single-tap delete mode (same as the shape-tool eraser above). For removing one drawing at a time.
- **Erase All** — a red trash button. Opens a confirmation: *"Erase all drawings? All drawings on this chart will be removed."* Tap **Erase All** to clear everything for the current pair, or **Cancel** to back out.
  - **What it's for:** starting from a clean chart when your previous analysis is no longer relevant (e.g. price broke through everything you'd drawn). Confirmation guards against accidental wipes.

### 6.3 Drawing persistence

Drawings are stored **per pair**:
- Switching from BTC/USDT to ETH/USDT shows ETH's drawings (none if you haven't drawn there).
- Drawings persist across reloads and app restarts.
- Anchors are stored as `(time, price)`, so they stay correctly placed when you zoom, pan, or change timeframe.

---

## 7. Settings sheets

### 7.1 Chart Settings sheet (4 tabs)

Opened by the crosshair icon on the toolbar. The tabs across the top are circular icons with labels:

#### Drawing tab
- **Open Drawing Palette** — orange button that opens the palette on the chart edge.
- **Continuous Drawing** — switch.
- **Magnet Mode** — switch.
- **Hide All Drawings** — switch.
- **Lock** — switch.
- **Erase all drawings** — destructive red button (with confirmation).

#### Indicators tab
The same Main / Secondary list described above, embedded inline in the settings sheet.

#### Date tab — Jump to Date
Three steppers — **Year / Month / Day** — plus a hint:
- **Reset** sets the steppers back to today.
- **Confirm** scrolls the chart so the chosen date is centred in the visible range.

Useful for quickly inspecting price action on a specific historical day.

#### Others tab

The biggest tab. It groups every "show / hide" control on the chart.

**Chart Display group** — toggles for what's drawn on the chart itself:
- **Last Traded Price** — the dashed horizontal line at the latest price, drawn across the chart and pinned at the right axis.
  - **What it's for:** keeping the current price visible no matter where you've panned or zoomed. When you scroll back into history, you can still see how far away "now" is in price terms.
- **Grid** — vertical & horizontal grid lines.
  - **What it's for:** helps your eye align bars to round prices and times without needing the crosshair. Off = cleaner look; on = easier reading.
- **Max Price** — a small label pinned to the highest price in the visible range.
  - **What it's for:** highlighting the swing high inside what you're looking at — the level price would need to break to make a fresh high.
- **Min Price** — a small label pinned to the lowest price in the visible range.
  - **What it's for:** highlighting the swing low — the level price would need to break to make a fresh low.
- **Countdown** — the bar-close timer in the top-right.
  - **What it's for:** see [§4.2](#what-you-see-on-the-chart) — knowing how long until the current candle closes, so you don't act on an unfinished pattern.

**Order Display group** — toggles for visualising your trades on the chart:
- **Trade History** — small ▲ / ▼ markers at every fill price along the chart.
  - **What it's for:** seeing exactly where you bought and sold against the current price action. Useful for journaling and for spotting whether you've been buying tops or bottoms.
- **Current Orders** — a horizontal line per open order, labelled with side, kind, qty, and price (`Limit Buy 0.05 @ 80,000`). Coloured green for buys, red for sells.
  - **What it's for:** keeping your pending orders visible on the chart so you don't forget about them and can see how close price is to triggering each one.
- **Drag to Modify** — when on, you can drag those order lines up or down on the chart to change their limit price (the order is updated live as you drag).
  - **What it's for:** repricing limit and stop orders by gesture instead of opening the order form — much faster when you're tracking a fast-moving market and want to "trail" a stop manually.
- **Avg. Buy `N day(s) ›`** — show a horizontal line at your rolling **N-day buy-side VWAP** (volume-weighted average price). Pick `N` from a list (1, 3, 7, 14, 30 days). The little arrow at the end opens that picker.
  - **What VWAP is:** the average price you paid, weighted by trade size — so a 1 BTC fill counts more than a 0.01 BTC fill. It's your true cost basis for the period.
  - **What it's for:** quickly seeing whether the current price is above or below your average entry. Price below your Avg. Buy line = you're underwater on recent buys; price above = you're in profit on them. Many traders also use it as a "good price" reference: if the market trades below your N-day VWAP, that's a relatively cheap zone to add.
- **Avg. Sell `N day(s) ›`** — same idea for sells.
  - **What it's for:** seeing the average price you've been distributing/exiting at. Useful for swing traders scaling out — if current price is well above your Avg. Sell, you've been selling early.

**Other settings:**
- **Chart Height** — a slider that controls how much of the screen the chart takes vs. the order book below (40 % to 90 % of the viewport). Move it left to give more room to the order book; right to make the chart taller.
  - **What it's for:** different traders need different ratios. **Order-flow scalpers** want a tall order book and a short chart so they can read every level. **Swing traders** want a tall chart and ignore the book. The slider lets you tune the balance for your style.
- **Time Zone** — picker (default UTC+2). All chart times re-render in the selected zone.
  - **What it's for:** so the time axis matches your local clock or your preferred reference (e.g. UTC for matching with reports, NY time for stock-market correlation). Crucial when you're tying price action to scheduled events (data releases, opens, closes).
- **Customize Buy/Sell Mode** — switches between **Quick Trade** (the green/red bar at the bottom is visible) and **Standard Trade** (it's hidden, you place orders only via the Order tab).
  - **What it's for:** scalpers want one-tap market entries (Quick Trade); thoughtful traders want the discipline of always going through the full order form (Standard). The mode reflects how impulsively/deliberately you want trading to feel.

### 7.2 Chart Style sheet

A separate sheet for visual look-and-feel:

- **Type** segmented control — Candle / Bar / Line / Area. (See §4.4 for which to use.)
- **Bullish** colour swatch — pick the up colour. Most traders default to green; some use cyan/blue if they're red/green colour-blind.
- **Bearish** colour swatch — pick the down colour. Default red; alternatives include orange or magenta for accessibility.
- **Scale Position** segmented — Left / Middle / Right (where the price axis sits).
  - **Right** (default) — the standard layout, axis labels read left-to-right with price on the right.
  - **Left** — useful when you compare with another chart that has its axis on the right (e.g. a side-by-side layout) so the axes don't collide visually.
  - **Middle** — both axes drawn (mirrored). Useful when the chart is very wide and you want price labels visible from either side without scanning across.
- **Candlestick Info Mode** — Inline / Popup.
  - **Inline** — the OHLCV readout sits as a fixed line at the top of the chart while the crosshair is active. Stable position; doesn't follow your finger.
  - **Popup** — a floating box that hovers next to the crosshair. Closer to your touch point but covers part of the price action.
  - Pick Inline if you don't want anything obscuring candles; pick Popup if you'd rather not glance up to the top of the screen.
- **Vibration** switch — master haptics toggle. Off if you find the buzz on every crosshair/snap distracting; on for tactile confirmation of fills, snaps, and crosshair locks.
- **Automatic Fullscreen** switch — when on, rotating to landscape on chart entry gives you a wider view of price history. Off if you mainly trade portrait-style or get unwanted rotations.

Every change is applied live without rebuilding the chart.

---

## 8. The order book

A two-tab panel below the chart (and the indicator ribbon).

### Tabs at the top
- **Order Book** — the bid/ask ladder.
- **Trades** — the live aggregated trades feed.
- **Step** dropdown on the right — `0.01 / 0.1 / 1 / 10 / 100` — controls how prices are grouped.

### The Order Book view

- **B / S ratio bar** at the very top:
  - `B 23%` chip on the left, `77% S` chip on the right.
  - A green-on-red bar showing what fraction of visible volume is bid-side vs. ask-side.
  - **What it tells you:** a quick read on **near-term order-flow imbalance**. `B 70% / 30% S` means there's much more resting buy interest than sell interest in the visible book — a short-term bullish lean. The opposite lean is bearish. It's a fragile signal (orders can be pulled), but it's a useful glance before placing a trade.
- **7 rows of bids** (left column, the highest prices buyers are willing to pay) and **7 rows of asks** (right column, the lowest prices sellers are willing to accept).
  - **Bid row**: `Qty | Price` — qty in dim grey, price in green.
  - **Ask row**: `Price | Qty` — price in red, qty in dim grey.
  - Each row has a translucent **depth bar** behind it — bigger orders have wider bars (proportional to row qty / max qty in view). Wide bars highlight **liquidity walls** — large resting orders that can act as short-term support or resistance.
- **The spread:** the gap between the best bid (top of green column) and best ask (top of red column) is the bid–ask spread. Tight spreads = liquid market; wide spreads = thin market, larger slippage on market orders.
- **Step** dropdown — controls **price grouping**. Step 1 means each row is a 1-USDT bucket; step 0.01 shows individual ticks. Bigger steps reveal where chunky walls sit; smaller steps show fine-grained order placement.
- **Tap a row** → autofills the Order Panel with that price (handy for placing a limit order right at a liquidity level you can see).

The book updates ~10× per second from the WebSocket depth stream.

### The Trades view

A scrolling list of recent **executed** fills (vs. the order book, which shows **resting** intent):
- **Price** — green if it was a market-buy hit (an aggressive buyer took an ask), red if a market-sell hit (an aggressive seller took a bid).
- **Quantity** — the trade size.
- **Time** — `HH:MM:SS`.

The newest trade is at the top.

**What the trades feed is for:**
- **Reading order flow** — a string of green prints with rising sizes shows aggressive buyers stepping in; a string of red prints shows aggressive sellers. This is real-time momentum information that price-charts can't show as cleanly.
- **Spotting big trades** — a single 50 BTC print stands out instantly and often precedes/explains a fast move.
- **Scalpers and short-term traders** read the tape continuously to feel the speed and direction of the market before placing orders.
- **Sanity check** — if the chart shows price ticking but the trades feed is empty, the move was driven by quotes pulling, not by actual transactions.

---

## 9. Quick Trade bar

A bottom-of-screen strip with three pieces, only visible when **Quick Trade** mode is on:

- **Buy** button (green) — shows the **best ask** price (the lowest price a seller will currently accept — what you'd pay on a market buy). Tap to start a quick market buy.
- **Quantity** chip in the middle (default 0.01) — the size used by the Buy/Sell tap. Edit it once and reuse for many trades.
- **Sell** button (red) — shows the **best bid** price (the highest price a buyer will currently pay — what you'd receive on a market sell). Tap to start a quick market sell.

Tapping either button opens a confirmation:

> Quick Buy BTCUSDT? — Market buy 0.01 BTC at ~80,914.6 USDT.

Confirm to fill instantly. The wallet, position, and trade history all update.

**What it's for:** designed for **scalping** and fast in/out trading. The full Order Panel is several taps and field entries; the Quick Trade bar is one tap + one confirmation. When you've decided in advance on your trade size and you want to react to a setup the instant it appears, this is the path.

**Why a confirmation is still required:** a single mis-tap on a market button could otherwise blow size into the book — the confirmation is a guard rail without slowing you down meaningfully (one extra tap).

---

## 10. Order Panel (Order tab)

Full order-entry form for placing market, limit, or stop orders.

### Side toggle
- **Buy** tab on the left (green when active) — you'll be **acquiring** the base asset (e.g. BTC) using your quote (USDT) balance.
- **Sell** tab on the right (red when active) — you'll be **disposing** of the base asset for quote.

The colour-coding is a strong visual cue so you don't accidentally flip side at the moment of order placement — a common, costly mistake.

### Kind selector (segmented)
- **Limit** — an order that **only fills at your specified price or better**.
  - **What it does:** sits in the order book until the market trades through your price; if the market never reaches you, the order never fills.
  - **When to use it:** you have a specific entry/exit price in mind and you're patient. You're willing to miss the trade in exchange for not paying a worse price than you wanted.
  - **Trade-off:** better fills, but no guarantee you'll get in. A "limit buy at 80 000" placed when price is at 80 200 will only fill if price drops to 80 000.
- **Market** — an order that **fills immediately at whatever the live price is**.
  - **What it does:** crosses the spread and consumes the best available bids (when selling) or asks (when buying) until your quantity is filled.
  - **When to use it:** speed matters more than price. Common when entering on a confirmed signal, exiting a losing trade, or reacting to news.
  - **Trade-off:** guaranteed fill, but you take whatever price the book gives you — including any slippage if the book is thin.
- **Stop** — a **conditional order** that triggers only when the price crosses your trigger level, then sends a market order.
  - **What it does:** sits dormant ("not yet active") until live price hits the trigger; at that point it converts into a market order and fills at the next available price.
  - **When to use it:**
    - **Stop-loss** — protect a position. e.g. you're long at 80 000, you place a sell-stop at 79 000 so if price drops there you're auto-exited.
    - **Stop-entry / breakout** — enter only after confirmation. e.g. price is consolidating below 81 000; place a buy-stop at 81 100 so you only get in if it actually breaks out.
  - **Trade-off:** great for automating risk control, but in a fast-moving market the fill price can be worse than the trigger (slippage). The trigger price ≠ the fill price.

### Price input
- For Limit: tabular numerals, autofills the last price the first time you open the form.
- For Market: read-only, shows the live last price.
- For Stop: free entry — this is your trigger price.

### Quantity input
- Tabular numerals.
- A row of percent shortcuts beneath: **25 % · 50 % · 75 % · 100 %**
  - For buys: `pct × your USDT balance ÷ price` is loaded — i.e. "use 25 % of my available cash."
  - For sells: `pct × your asset position` is loaded — i.e. "sell 25 % of what I hold."
  - **What they're for:** common position-sizing operations done in one tap. Scaling in (25 % at a time) and scaling out (sell 25 %, then 50 %, etc.) are standard risk-management practice; the shortcuts make these fast and consistent.

### Available / Cost rows
- **Available** — how much you can spend (USDT for buys) or sell (asset qty for sells). Caps the size of your order — you can't trade what you don't have.
- **Cost** — `price × qty` for buys (the USDT you'd pay), raw qty for sells (the asset you'd give up). The number you should sanity-check before tapping submit.

### Submit button
- Big bull/bear-coloured button at the bottom.
- Disabled when qty is 0 or the cost exceeds available.
- On tap: the order is placed and either fills immediately (market), enters the open list (limit/stop), and a haptic tap fires on fill.

---

## 11. Open Orders (Open tab)

A list of every currently-open paper order for the current pair — i.e. orders that have been **placed but not yet filled** (limits waiting for the market to come to them, stops waiting for their trigger).

**What it's for:** managing pending orders. Once you've placed a limit/stop order it lives in this list until it's filled or cancelled. From here you can:
- Confirm the order is what you intended (price, side, size).
- Cancel orders you no longer want (e.g. the setup invalidated, you changed your mind, the market moved away).
- See at a glance how many open commitments you have on this pair.

Each card shows:
- Side label (BUY in green / SELL in red).
- Kind label (`limit`, `stop`).
- **Price** and **Qty** in tabular numerals.
- An **X** button to cancel — instant, no confirmation (the order vanishes immediately, freeing the reserved balance).

When **Drag-to-Modify** is on (Others tab → Order Display), the matching horizontal line on the chart is grabbable — drag up or down to change the limit price live without coming back to this tab.

Empty state: *"No open orders"* — shown when nothing is pending. Common after every order has filled or been cancelled.

---

## 12. Trades feed (Trades tab)

Same as the Trades sub-tab in the order-book panel — the live aggregated trades for the current pair, scrolling top-down. Useful when you want it full-screen instead of in the bottom panel.

**Why have a full-screen version:** order-flow scalpers and tape readers stare at the trades feed continuously and want maximum vertical space for it (so more trades stay visible without scrolling). A small panel below the chart shows ~6 prints; the full-screen tab can show 30+ at once, giving you a real "tape" feel.

---

## 13. On-chart visualisation of your trades

When you place orders, several things draw on the chart automatically (each toggleable in Others → Order Display):

- **▲ / ▼ markers** at every historical fill price (Trade History).
- **Horizontal price-line per open order** — colour-coded by side, labelled with kind/side/qty/price (Current Orders).
- **Avg. Buy line** — a horizontal line at your N-day rolling buy VWAP.
- **Avg. Sell line** — a horizontal line at your N-day rolling sell VWAP.

The order lines are draggable when **Drag to Modify** is on — pick one up, slide it to a new price, release, and the order's limit price is updated.

---

## 14. Paper-trading wallet (under the hood)

**What "paper trading" means:** you're simulating real trades against **live market prices** but with **fake money**. Every order behaves exactly as it would on a real exchange — fills against the real order book, your P&L moves with real price action — but no money actually changes hands and no asset is delivered. It's the standard way traders practice strategy and platform mechanics without financial risk.

There's no real exchange connection — every order is paper. The wallet starts with **10 000 USDT** and persists between sessions.

Every order:
- Reduces your balance (buy) or position (sell) when filled.
- Updates your **average entry price** for that asset — your weighted-average cost basis, used to compute realised/unrealised P&L.
- Adds a row to the **Trades** history (visible in the Trades tab).

Stop and limit orders sit in the **Open** tab until the live price crosses their trigger, at which point they fill automatically and the chart shows the marker. This mirrors real exchange behaviour, so your habits transfer.

You can wipe everything (balance back to 10 000 USDT, no positions, no orders, no history) — that's the **Reset** action wired in the store. Useful for starting a fresh "session" when testing a new strategy without your previous track record skewing the picture.

---

## 15. Bottom navigation

Five tabs:
- **Home** — landing screen. The marketing/dashboard surface (markets overview, news, account snapshot).
- **Earn** — savings / staking products. Where users park idle assets to earn yield (staking proof-of-stake coins, fixed-term deposits, dual-investment products). Distinct from trading: you're not betting on price, you're earning a return on holdings.
- **Trade** (centre) — orange floating action button. The "you are here" of the app — the chart/order workflow described in this document.
- **Wallet** — your balances and assets. Total portfolio value, breakdown by asset, deposit/withdraw entry points, transaction history.
- **More** — settings and other features (security, notifications, language, themes, support, less-frequently-used tools).

In v1, the Trade tab is the focus; the others are placeholders.

---

## 16. Filters and customisation summary

The whole app is driven by user prefs that persist between sessions. Here's what you can change and where:

| Filter / option | Where | Effect |
|---|---|---|
| Active pair | Pair picker (tap pair name) | Loads the pair across chart, header, book, trades. |
| Active interval | Time chip / timeframe sheet | Re-fetches kline history at the new interval. |
| Toolbar interval shortcuts | Customize Intervals (timeframe sheet) | Choose the 5 chips visible in the toolbar. |
| Chart type | Chart Style sheet | Candle / Bar / Line / Area. |
| Bull / Bear colours | Chart Style sheet | Up & down colour, 8 presets each. |
| Scale position | Chart Style sheet | Price axis on the Left / Middle / Right. |
| OHLCV info mode | Chart Style sheet | Inline label vs. floating popup. |
| Vibration | Chart Style sheet | Master haptics toggle. |
| Auto-fullscreen | Chart Style sheet | Auto-lock landscape on chart entry. |
| Indicator on/off | Ribbon (tap chip) or Indicators tab | Toggles a single indicator. |
| Indicator parameters | Ribbon (long-press) or Indicators tab → row | Period / length / colour / smoothing. |
| Drawing tool active | Pencil → palette | Cursor / Trend / Fib / Channel / etc. |
| Continuous Drawing | Drawing tab or palette | Keep the tool active after each shape. |
| Magnet Mode | Drawing tab or palette | Snap anchors to OHLC values. |
| Hide / Lock / Erase All | Drawing tab or palette | Visibility / lock / wipe. |
| Last Traded Price line | Others tab | Show / hide the dashed price line. |
| Grid | Others tab | Show / hide grid lines. |
| Max Price / Min Price | Others tab | Show / hide swing-high/low markers. |
| Countdown | Others tab | Show / hide the bar-close timer. |
| Trade History markers | Others tab | Show / hide ▲▼ at fill prices. |
| Current Orders lines | Others tab | Show / hide open-order horizontal lines. |
| Drag to Modify | Others tab | Enable dragging order lines on chart. |
| Avg. Buy / Avg. Sell | Others tab | N-day VWAP lines per side; pick N (1/3/7/14/30). |
| Chart Height | Others tab | Slider — chart vs. book ratio. |
| Time Zone | Others tab | Render chart times in the chosen zone. |
| Customize Buy/Sell Mode | Others tab | Quick Trade bar visible / hidden. |
| Depth overlay | Toolbar — Depth toggle | Vertical depth-of-book histogram on chart. |
| Sub-tab style | (Pref) | NexTrade tabs (Order/Chart/Open/Trades) vs. Bybit (Chart/Overview/Data/Feed). |

---

## 17. What you can do, end-to-end

A typical session reads like this:

1. **Open the app** — you land on `BTC/USDT` at 1m candles.
2. **Pick a pair** — tap the pair name → search → select. The whole app re-loads to that asset.
3. **Choose a timeframe** — tap a chip (or open the timeframe sheet for the full list).
4. **Pick a chart style** — Candle for OHLC clarity, Line/Area for trend reading, Bar for wickless price action.
5. **Add indicators** — tap chips in the ribbon (or use the Grid icon for the full settings list). Long-press to fine-tune.
6. **Annotate** — tap the pencil to bring up the drawing palette. Draw trend lines, channels, fibs. Use Magnet to snap to swing highs/lows. Toggle Hide All when you want a clean view.
7. **Read the order book** — see where the depth is concentrated; tap a row to load that price into the order form.
8. **Place an order** — use the Quick Trade bar for instant market in/out, or the Order tab for limits/stops.
9. **Watch your fills** — markers appear on the chart at fill prices; live trades scroll by in the Trades feed.
10. **Manage open orders** — drag order lines on the chart to reprice, or cancel from the Open tab.
11. **Customise** — chart height, time zone, what's shown on chart, bull/bear colours — all tunable from the settings tabs and persisted across sessions.

That's the whole product.
