# Loan Planner - EMI Calculator

A responsive Loan EMI Calculator built using React and JavaScript. It helps users estimate their monthly loan repayments, understand the principal and interest breakdown, and view their repayment schedule.

## Features

- Calculate monthly EMI using the reducing balance method.
- Adjustable loan amount, annual interest rate, and loan tenure.
- Enter loan tenure in months or years.
- Input validation with clear error messages.
- Visual breakdown of principal and total interest.
- Month-by-month amortization schedule.
- Download repayment schedule as a CSV file.
- Reset calculator inputs and results.
- Responsive layout for desktop, tablet, and mobile devices.

## Technology Stack

- React
- JavaScript
- CSS
- Vite

## Run Locally

1. Clone the repository.
2. Navigate to the project directory.
3. Install dependencies:

   ```bash
   npm install
   ```

4. Start the development server:

   ```bash
   npm run dev
   ```

5. Open the local URL displayed in the terminal.

## Production Build

To generate an optimized production build:

```bash
npm run build
```

The production-ready files are generated in the `dist` directory.

## EMI Formula

The calculator uses the reducing balance EMI formula:

**EMI = P × r × (1 + r)^n / ((1 + r)^n - 1)**

Where:

- P = Principal loan amount
- r = Monthly interest rate (annual interest rate / 12 / 100)
- n = Total number of monthly instalments

For a zero-interest loan:

**EMI = Principal / Number of months**

## Input Validation

- Minimum loan amount: ₹10,000.
- Maximum loan amount: ₹10 crore.
- Interest rate must be between 0% and 100%.
- Zero interest is accepted.
- Tenure must be a valid whole number.
- Maximum loan tenure: 40 years.
- Tenure can be entered in months or years.
- Empty, negative, decimal, or out-of-range inputs are validated.
- Invalid inputs must not produce a calculation.

## QA Test Scenarios

| Scenario | Expected Result |
|---|---|
| Enter valid loan details | EMI calculated correctly |
| Enter zero interest | Principal divided by total months |
| Enter minimum loan amount | ₹10,000 accepted |
| Enter loan amount below minimum | Validation error |
| Enter loan amount above maximum | Validation error |
| Leave loan amount empty | Validation error |
| Enter negative loan amount | Validation error |
| Enter interest above 100% | Validation error |
| Enter negative interest | Validation error |
| Enter zero interest | Accepted |
| Enter decimal tenure | Validation error |
| Enter tenure above 40 years | Validation error |
| Switch tenure between months and years | Tenure interpreted correctly |
| Change input after calculation | Previous result hidden |
| Reset calculator | Inputs and results cleared |
| Download repayment schedule | CSV file downloaded |
| View amortization schedule | Monthly repayment details displayed |
| Open on mobile viewport | Responsive layout displayed correctly |
| Run production build | Build completes without errors |

## Assumptions

- The entered interest rate is annual.
- EMI is calculated using monthly compounding.
- Tenure is converted into total monthly instalments.
- Calculated values are estimates and may differ from actual lender quotations.

## Disclaimer

This calculator is intended for educational and financial planning purposes. Actual loan terms, interest rates, processing fees, and repayment amounts may vary depending on the lender.