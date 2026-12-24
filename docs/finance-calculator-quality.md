# Finance calculator quality standard

ToolLoom's finance tools are benchmarked against The Calculator Site and tested independently. The goal is practical improvements in calculation coverage, clarity, speed, and accessibility for each tool.

## Release criteria for existing and new finance tools

- Support the input scenarios users expect for the particular calculator. Include optional inputs when they materially affect results.
- Provide explicit units, currency choices where relevant, rate bases, contribution timing, and assumptions.
- Distinguish principal, cash flows, fees, interest or investment returns, and final balances when applicable.
- Use readable summaries, useful charts or schedules, and CSV export where a schedule or breakdown is valuable.
- Offer immediate results and useful validation for invalid, extreme, zero and negative inputs where applicable.
- Explain the calculation with original educational sections covering the formula and variables, an independently checked worked example, interpretation of the results and relevant assumptions. Translate these sections to every supported language and render them as indexable text below the calculator.
- Maintain existing URLs, metadata, related tools, mobile layouts, keyboard accessibility and all 15 language versions.
- Keep calculations local where possible. Test formulas with independently computed examples, boundary cases and browser interactions.

## Upgrade queue

Compare each group's functions before implementation and keep published tools usable while developing in batches.

| Group | Target improvements | Progress |
|---|---|---|
| Forex compounding | Currency, effective annual or periodic return, daily/trading-day/weekly/monthly/quarterly/yearly frequency, negative return scenarios, deposit intervals and timing, detailed schedule and CSV | Completed |
| Daily compound interest | Flexible rate basis and time horizon, reinvestment fraction, weekday and calendar-day treatment, cash flows, schedule | Completed |
| APY and money market | APR/APY comparison, compounding frequency, flexible duration and deposit timing, contribution and interest breakdown | Completed |
| SIP | Step-up contributions, optional inflation, contribution timing, richer projections | Completed |
| Savings and investment | Savings, goal, time-to-save, withdrawal, future value, investment: currency, APR/APY, contribution timing, partial years, projection charts and CSV; precise goal and withdrawal handling | Completed |
| Stock average | Cost basis and fees, break-even and gain/loss measures, purchase breakdown and documentation | Completed |
| CAGR and ROI | Partial-year duration, fees and additional income, comparison and educational content | Completed |
| Compound interest | APR/APY, flexible compounding, deposits and timing, annual and monthly balance schedules | Completed |
| Finance, interest rate, simple interest, APR, IRR and bonds | Flexible modes, payment timing, cost comparisons, effective rates, IRR warning, bond premiums and discounts | Completed |
| Auto, payment, amortization, personal, business and student loans | Extra and lump-sum payments, costs and time saved, term flexibility, tax basis, CSV and educational articles | Completed |
| Loan EMI, mortgages, housing and debt | Payment and amortization detail, fees, optional extra payments and realistic limits where applicable | Completed |
| Depreciation, budget, cash back or low rate, annuity payout, Roth IRA | Currency, cost breakdown, fee comparisons, contribution timing, final payout and CSV | Completed |
| Merchant and business tools | Currency, total costs, CSV, quantity scenarios, order costs, shipping weights and fees | Completed |
| Tax and other everyday finance tools | Quantity, currency, annual bonuses, shared trips, tipping exclusions, reverse percentages and exchange estimates | Completed |
| New finance calculators | Apply the release criteria during development | Ongoing |

## Upgrade coverage

The existing finance upgrade covers 58 calculator pages and the currency converter, including the finance-related percentage and fuel cost tools. All 59 have translated educational sections in each of the 15 supported languages.

## Reference pages reviewed

- [Forex compounding](https://www.thecalculatorsite.com/finance/calculators/forex-compound-calculator.php)
- [Daily compound interest](https://www.thecalculatorsite.com/finance/calculators/daily-compound-interest.php)
- [Compound interest](https://www.thecalculatorsite.com/finance/calculators/compoundinterestcalculator.php)
- [APY](https://www.thecalculatorsite.com/finance/calculators/apy-calculator.php)
- [Money market](https://www.thecalculatorsite.com/finance/calculators/money-market-account.php)
- [SIP](https://www.thecalculatorsite.com/finance/calculators/sip-calculator.php)
- [Stock average](https://www.thecalculatorsite.com/finance/calculators/stock-average.php)
