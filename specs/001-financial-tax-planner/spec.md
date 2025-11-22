# Feature Specification: Financial & Tax Planner

**Feature Branch**: `001-financial-tax-planner`
**Created**: 2025-11-22
**Status**: Draft
**Input**: User description: "I am building an all in one modern financial, tax tracking and planner. I want it to be minimal look easy to use and understand how to use, something like an Iphone Apple, Should have cash flow page foor specify monthly pay etc debt, invest and neccessities use similar to the image I provide [Image #1], should have a tax planner page base on thai taxing rules and give some tips on how to optimize tax payment base on the current infomation reference this image [Image #2], Should have retirement planner page with track current age retirement age expected dead age etc. reference this image [Image #3]"

## User Scenarios & Testing

### User Story 1 - Cash Flow Management (Priority: P1)

A user wants to understand their monthly financial health by inputting their income and viewing how their spending on expenses, debt payments, and investments affects their overall financial position.

**Why this priority**: This is the foundation of financial planning - users must first understand their current cash flow before they can optimize taxes or plan for retirement. This delivers immediate value by showing users where their money goes and providing a Financial Health Score.

**Independent Test**: Can be fully tested by entering monthly income and adjusting allocation sliders, then verifying that the Financial Health Score, ratios (D/E, Saving), and visual breakdown chart update correctly. Delivers immediate value through financial awareness.

**Acceptance Scenarios**:

1. **Given** a user opens the cash flow page, **When** they enter their monthly income of 75,000฿, **Then** the system displays the income value and enables allocation controls
2. **Given** income is entered, **When** the user adjusts sliders for expenses (20,000฿), debt (25,000฿), and investments (30,000฿), **Then** the system displays a Financial Health Score, D/E ratio, saving ratio, and remaining cash
3. **Given** allocations are set, **When** the user views the dashboard, **Then** the system shows a visual donut chart breaking down expenses, debt, investments, and cash with percentages
4. **Given** different allocation combinations, **When** allocations exceed income, **Then** the system shows negative cash and adjusts the Financial Health Score accordingly
5. **Given** saved cash flow data, **When** the user returns to the page, **Then** their previous inputs are displayed

---

### User Story 2 - Thai Tax Optimization (Priority: P2)

A user wants to calculate their annual tax liability based on Thai tax regulations and receive personalized tips to minimize their tax burden through deductions and allowances.

**Why this priority**: After understanding cash flow, users can optimize their tax strategy to keep more of their income. This provides significant financial value through tax savings and is more actionable when users know their income/expense patterns.

**Independent Test**: Can be fully tested by entering income, family details, and various deduction inputs (insurance, provident fund, donations, etc.), then verifying tax calculations match Thai tax brackets and optimization tips are relevant. Delivers value through potential tax refunds/savings.

**Acceptance Scenarios**:

1. **Given** a user opens the tax planner page, **When** they enter annual income, **Then** the system calculates base tax liability using Thai tax brackets
2. **Given** income is entered, **When** the user specifies spouse/children count, **Then** the system automatically calculates applicable deductions (60k per spouse, up to 500k limit per child)
3. **Given** base calculation, **When** the user enters insurance premiums (life insurance max 100k, health insurance), **Then** the system applies appropriate deductions within legal limits
4. **Given** all deductions entered, **When** the user inputs provident fund (max 500k), social security fund, RMF, SSF, elderly care (max 200k), mortgage interest (max 100k), and donation amounts (max 10% of net income), **Then** the system calculates total deductions and net taxable income
5. **Given** net taxable income, **When** tax is calculated, **Then** the system displays total tax liability, marginal tax rate, and potential refund amount
6. **Given** current tax calculation, **When** the system analyzes deductions, **Then** it provides personalized optimization tips (e.g., "You can reduce tax by 150฿ by donating 1,000฿")
7. **Given** tax calculations, **When** the user views the tax bracket table, **Then** they see Thai tax rates (0% for 1-150k, 5% for 150-300k, 10% for 300-500k, 15% for 500-750k, etc.) with their position highlighted

---

### User Story 3 - Retirement Planning & Projection (Priority: P3)

A user wants to plan for retirement by setting their current age, target retirement age, expected lifespan, and monthly savings to see if they'll have sufficient funds, with visual projections of wealth accumulation.

**Why this priority**: Retirement planning is long-term and builds on cash flow (knowing how much to save) and tax optimization (maximizing savings efficiency). It's valuable but less immediately actionable than P1/P2.

**Independent Test**: Can be fully tested by entering age parameters (current: 30, retirement: 60, lifespan: 85), monthly savings target (50,000฿), expected return rate (3%), and asset allocation percentages, then verifying gap analysis, wealth projections, and growth chart accuracy. Delivers value through retirement readiness insights.

**Acceptance Scenarios**:

1. **Given** a user opens the retirement planner page, **When** they enter current age (30), retirement age (60), and expected lifespan (85), **Then** the system calculates the planning horizon
2. **Given** age parameters set, **When** the user enters monthly savings amount (50,000฿) and expected annual return rate (3%), **Then** the system calculates total invested amount over the accumulation period
3. **Given** savings and return rate, **When** the system performs gap analysis, **Then** it displays target retirement wealth needed, projected wealth at retirement, and surplus/shortfall amount
4. **Given** calculations complete, **When** the user views the retirement dashboard, **Then** they see their gap analysis status (e.g., "+1.22M surplus" with target 53.10M vs projected wealth 54.32M)
5. **Given** retirement projection, **When** the user views the growth chart, **Then** they see a line graph showing wealth accumulation from current age to expected lifespan, with retirement age marked
6. **Given** investment strategy, **When** the user specifies asset allocation (Stocks/Equity amount and %, RMF/SSF/PVD amount and %, Cash equivalents amount and %), **Then** the system displays the allocation breakdown with percentages
7. **Given** any input changes (age, savings, return rate, allocation), **When** the user updates values, **Then** all projections and charts update dynamically
8. **Given** the user enables real value toggle, **When** activated, **Then** the system adjusts projections for inflation to show purchasing power

---

### Edge Cases

- What happens when user allocations in cash flow exceed income (negative cash)?
- How does the system handle invalid ages in retirement planner (retirement age < current age, lifespan < retirement age)?
- What happens when tax deductions exceed legal limits (e.g., insurance > 100k, donations > 10% net income)?
- How does the system handle zero or negative income entries?
- What happens when expected return rate is negative or unrealistically high (>20%)?
- How does the system handle currency formatting for large numbers (millions/billions)?
- What happens when users enter non-numeric values in numeric fields?
- How does the system handle saving data when users switch between pages without completing inputs?
- What happens when tax calculations result in zero or negative tax liability?
- How does the system handle leap year calculations in age/date computations?

## Requirements

### Functional Requirements

#### Cash Flow Page Requirements

- **FR-001**: System MUST allow users to enter monthly income in Thai Baht
- **FR-002**: System MUST provide interactive controls (sliders or inputs) to allocate income across expenses, debt payments, and investments/savings
- **FR-003**: System MUST calculate and display remaining cash after all allocations
- **FR-004**: System MUST calculate and display a Financial Health Score based on allocation ratios
- **FR-005**: System MUST calculate and display D/E ratio (Debt-to-Equity ratio) as a percentage
- **FR-006**: System MUST calculate and display Saving Ratio as a percentage
- **FR-007**: System MUST display a visual breakdown (donut chart) showing the proportion of income allocated to expenses, debt, investments, and cash
- **FR-008**: System MUST categorize Financial Health Scores into ranges (e.g., Excellent, Good, Fair, Poor)
- **FR-009**: System MUST persist cash flow data for returning users
- **FR-010**: System MUST update all calculations and visualizations in real-time as users adjust allocations

#### Tax Planner Page Requirements

- **FR-011**: System MUST calculate tax liability based on current Thai tax regulations and brackets
- **FR-012**: System MUST accept annual income or calculate from monthly income
- **FR-013**: System MUST allow users to specify number of spouse and children for automatic deduction calculations
- **FR-014**: System MUST automatically calculate spouse deduction (60,000฿ per spouse) and child deductions (up to 500,000฿ limit per child based on age/education status)
- **FR-015**: System MUST accept life insurance premium inputs and apply maximum deduction of 100,000฿
- **FR-016**: System MUST accept health insurance premium inputs and apply appropriate deductions
- **FR-017**: System MUST accept provident fund contributions with maximum deduction of 500,000฿
- **FR-018**: System MUST accept social security fund contributions
- **FR-019**: System MUST accept RMF (Retirement Mutual Fund) and SSF (Super Savings Fund) contributions
- **FR-020**: System MUST accept elderly care expense inputs with maximum deduction of 200,000฿
- **FR-021**: System MUST accept mortgage interest payments with maximum deduction of 100,000฿
- **FR-022**: System MUST accept donation amounts and limit deductions to maximum 10% of net income
- **FR-023**: System MUST calculate total tax liability showing gross tax before credits
- **FR-024**: System MUST calculate net taxable income after all applicable deductions
- **FR-025**: System MUST display marginal tax rate (tax bracket user falls into)
- **FR-026**: System MUST calculate and display tax refund or additional payment amount
- **FR-027**: System MUST display Thai tax bracket table showing income ranges and corresponding rates (0%, 5%, 10%, 15%, etc.)
- **FR-028**: System MUST provide personalized tax optimization tips based on current inputs
- **FR-029**: System MUST suggest specific actions to reduce tax liability (e.g., "Increase RMF contribution by X to save Y in taxes")
- **FR-030**: System MUST enforce deduction limits and inform users when limits are reached

#### Retirement Planner Page Requirements

- **FR-031**: System MUST allow users to enter current age, target retirement age, and expected lifespan
- **FR-032**: System MUST validate that retirement age is greater than current age and lifespan is greater than retirement age
- **FR-033**: System MUST allow users to specify monthly savings target amount
- **FR-034**: System MUST allow users to specify expected annual return rate as a percentage
- **FR-035**: System MUST calculate total amount invested over the accumulation period (current age to retirement age)
- **FR-036**: System MUST project total wealth at retirement age based on savings and return rate using compound growth calculations
- **FR-037**: System MUST calculate target retirement wealth needed based on retirement duration and expected expenses
- **FR-038**: System MUST perform gap analysis showing surplus or shortfall between projected wealth and target wealth
- **FR-039**: System MUST display gap analysis with clear visual indicators (positive surplus in green, shortfall in red)
- **FR-040**: System MUST display target wealth amount and projected wealth amount side by side
- **FR-041**: System MUST show total invested amount separately from projected growth
- **FR-042**: System MUST generate a wealth accumulation chart showing projected growth from current age through expected lifespan
- **FR-043**: System MUST mark retirement age on the wealth accumulation chart
- **FR-044**: System MUST allow users to specify asset allocation across categories: Stocks/Equity, RMF/SSF/PVD, and Cash equivalents
- **FR-045**: System MUST display asset allocation amounts and percentages
- **FR-046**: System MUST ensure asset allocation percentages sum to 100%
- **FR-047**: System MUST provide option to view projections in real value (inflation-adjusted) or nominal value
- **FR-048**: System MUST update all projections dynamically when any input parameter changes

#### General Application Requirements

- **FR-049**: Application MUST have a minimal, clean interface inspired by Apple/iPhone design principles
- **FR-050**: Application MUST be easy to understand and use for users without financial expertise
- **FR-051**: Application MUST display all monetary values in Thai Baht (฿) with appropriate formatting
- **FR-052**: Application MUST use Thai language for labels and text where shown in reference images
- **FR-053**: Application MUST provide navigation between three main pages: Cash Flow (สถาพคล่อง), Tax Planner (วางผนภาษี), and Retirement Planner (แผนเกษียณ)
- **FR-054**: Application MUST include a print functionality for reports
- **FR-055**: System MUST validate numeric inputs and prevent invalid characters
- **FR-056**: System MUST provide clear error messages for invalid inputs
- **FR-057**: System MUST round currency values appropriately (whole Baht or 2 decimal places)
- **FR-058**: System MUST handle large numbers (millions/billions) with readable formatting (e.g., 1.22M)

### Key Entities

- **Cash Flow Profile**: Represents a user's monthly financial allocation including income, expenses, debt payments, investments/savings, and derived metrics (Financial Health Score, D/E ratio, Saving ratio, cash balance)

- **Tax Calculation**: Represents a user's annual tax situation including gross income, deductions (spouse, children, insurance, funds, donations, mortgage, elderly care), net taxable income, tax liability, marginal rate, and refund/payment amount

- **Retirement Plan**: Represents a user's retirement projection including age parameters (current, retirement, lifespan), savings behavior (monthly amount, return rate), asset allocation (stocks, funds, cash), target wealth, projected wealth, and gap analysis

- **Tax Deduction**: Represents specific allowable deductions under Thai tax law with categories (insurance, provident fund, SSF, RMF, donations, mortgage, elderly care) and limits

- **Asset Allocation**: Represents investment distribution across categories (Stocks/Equity, RMF/SSF/PVD, Cash equivalents) with amounts and percentages

- **Financial Health Metric**: Represents calculated indicators of financial well-being (Financial Health Score, D/E ratio, Saving ratio) derived from cash flow inputs

## Success Criteria

### Measurable Outcomes

- **SC-001**: Users can complete cash flow setup and view their Financial Health Score in under 2 minutes
- **SC-002**: Users can calculate their tax liability with all deductions in under 5 minutes
- **SC-003**: Users can generate a complete retirement plan projection in under 3 minutes
- **SC-004**: 90% of users successfully navigate between all three main pages on first use without assistance
- **SC-005**: Tax calculations match Thai Revenue Department official tax tables with 100% accuracy
- **SC-006**: All calculations (ratios, scores, projections) update within 500 milliseconds of user input changes
- **SC-007**: Visual charts and breakdowns render correctly on all standard screen sizes
- **SC-008**: Users report the interface as "easy to understand" in 85% of usability tests
- **SC-009**: Users successfully identify actionable tax optimization tips in 80% of sessions
- **SC-010**: Retirement gap analysis projections remain mathematically accurate across 30+ year time horizons
- **SC-011**: Application loads all pages within 2 seconds on standard broadband connections
- **SC-012**: Users can print financial reports with all data clearly formatted
- **SC-013**: 75% of users return to the application within one week of first use
- **SC-014**: Error messages successfully guide users to correct invalid inputs in 90% of cases

## Assumptions

- Users have basic understanding of financial concepts (income, expenses, debt, investments)
- Users can read Thai language labels and interface text
- Users have access to their financial information (income amounts, insurance premiums, fund contributions)
- Thai tax regulations remain stable or system will be updated when regulations change
- Users understand the difference between monthly (cash flow) and annual (tax) time periods
- Currency is Thai Baht for all calculations
- Users access the application via modern web browsers supporting charts and interactive controls
- Return rate projections for retirement are user-specified and not guaranteed
- Application is for planning purposes and does not constitute professional financial advice
- Users are responsible for accuracy of data they input
- Asset allocation in retirement planner follows Dollar Cost Averaging (DCA) strategy
- Inflation assumptions for real value calculations use standard economic estimates (system default: 2-3% annually)

## Out of Scope

- Integration with bank accounts or automatic transaction imports
- Multi-currency support beyond Thai Baht
- Tax filing submission or official tax form generation
- Investment recommendations or specific fund/stock picks
- Loan/mortgage calculators beyond interest deduction tracking
- Multi-user accounts or family sharing features
- Mobile native applications (mobile-responsive web is in scope)
- Historical tracking of changes over multiple months/years
- Budgeting tools or expense categorization beyond basic allocation
- Comparison with other users or benchmark data
- Financial advisor consultation or human support
- Integration with Thai Revenue Department systems
- Estate planning or inheritance calculations
- Insurance policy comparisons or recommendations
- Debt payoff strategies or calculators beyond D/E ratio
- Automatic alerts or notifications
- Data export to accounting software
- Multi-language support beyond Thai
