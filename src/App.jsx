
import React, { useMemo, useState } from "react";

const formatINR = (value) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(value);

const formatNumber = (value) =>
  new Intl.NumberFormat("en-IN", {
    maximumFractionDigits: 0,
  }).format(value);

function calculateEMI(principal, annualRate, months) {
  const monthlyRate = annualRate / 1200;

  if (monthlyRate === 0) return principal / months;

  const factor = Math.pow(1 + monthlyRate, months);
  return (principal * monthlyRate * factor) / (factor - 1);
}

function buildSchedule(principal, annualRate, months, emi) {
  const monthlyRate = annualRate / 1200;
  let balance = principal;
  const schedule = [];

  for (let month = 1; month <= months; month++) {
    const openingBalance = balance;
    const interest = openingBalance * monthlyRate;
    const payment = Math.min(emi, openingBalance + interest);
    const principalPaid = payment - interest;

    balance = Math.max(0, openingBalance - principalPaid);

    schedule.push({
      month,
      openingBalance,
      emi: payment,
      principal: principalPaid,
      interest,
      balance,
    });
  }

  return schedule;
}

export default function App() {
  const [amount, setAmount] = useState("500000");
  const [rate, setRate] = useState("10");
  const [tenure, setTenure] = useState("5");
  const [tenureUnit, setTenureUnit] = useState("years");
  const [hasCalculated, setHasCalculated] = useState(false);
  const [showSchedule, setShowSchedule] = useState(false);
  const [errors, setErrors] = useState({});
  const [attempted, setAttempted] = useState(false);

  
const validation = useMemo(() => {
  const next = {};
  const principal = Number(amount);
  const annualRate = Number(rate);
  const tenureValue = Number(tenure);

  const months =
    tenureUnit === "years"
      ? tenureValue * 12
      : tenureValue;

  const isWholeMonth =
    Math.abs(months - Math.round(months)) < 1e-8;

  if (
    amount.trim() === "" ||
    !Number.isFinite(principal) ||
    principal < 10000
  ) {
    next.amount = "Minimum loan amount is ₹10,000.";
  } else if (principal > 100000000) {
    next.amount = "Maximum loan amount is ₹10 crore.";
  }

  if (
    rate.trim() === "" ||
    !Number.isFinite(annualRate) ||
    annualRate < 0
  ) {
    next.rate = "Enter a valid interest rate (0% or above).";
  } else if (annualRate > 100) {
    next.rate = "Interest rate cannot exceed 100%.";
  }

  if (
    tenure.trim() === "" ||
    !Number.isFinite(tenureValue) ||
    months < 1 ||
    !isWholeMonth
  ) {
    next.tenure = "Minimum tenure is 1 month. Enter a valid duration.";
  } else if (months > 480) {
    next.tenure = "Maximum tenure is 40 years (480 months).";
  }

  return next;
}, [amount, rate, tenure, tenureUnit]);


  const hasErrors = Object.keys(validation).length > 0;

  const results = useMemo(() => {
    if (hasErrors) return null;

    const principal = Number(amount);
    const months =
  tenureUnit === "years"
    ? Number(tenure) * 12
    : Number(tenure);
    const emi = calculateEMI(principal, Number(rate), months);
    const totalPayment = emi * months;

    return {
      emi,
      totalInterest: totalPayment - principal,
      totalPayment,
      months,
      principal,
    };
  }, [amount, rate, tenure, tenureUnit, hasErrors]);

  const schedule = useMemo(() => {
    if (!results) return [];

    return buildSchedule(
      results.principal,
      Number(rate),
      results.months,
      results.emi
    );
  }, [results, rate]);

  const interestPercentage = results
    ? (results.totalInterest / results.totalPayment) * 100
    : 0;

  function handleSubmit(event) {
    event.preventDefault();
    setAttempted(true);
    setErrors(validation);
    setShowSchedule(false);

    if (!hasErrors) {
      setHasCalculated(true);
    } else {
      setHasCalculated(false);
    }
  }

  function updateField(setter, value) {
    setter(value);
    setHasCalculated(false);
    setShowSchedule(false);

    if (attempted) {
      setErrors({});
    }
  }

  function resetCalculator() {
    setAmount("");
    setRate("");
    setTenure("");
    setHasCalculated(false);
    setShowSchedule(false);
    setAttempted(false);
    setErrors({});
  }

  function downloadCSV() {
    if (!schedule.length) return;

    const rows = [
      [
        "Month",
        "Opening Balance",
        "EMI",
        "Principal Paid",
        "Interest Paid",
        "Remaining Balance",
      ],
      ...schedule.map((item) => [
        item.month,
        item.openingBalance.toFixed(2),
        item.emi.toFixed(2),
        item.principal.toFixed(2),
        item.interest.toFixed(2),
        item.balance.toFixed(2),
      ]),
    ];

    const csv = rows
      .map((row) => row.join(","))
      .join("\n");

    const blob = new Blob([csv], {
      type: "text/csv;charset=utf-8;",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "loan-repayment-schedule.csv";
    link.click();

    URL.revokeObjectURL(url);
  }

  return (
    <main className="page">
      <header className="topbar">
        <a className="brand" href="#top">
          <span className="brand-icon">L</span>
          <span>Loan<span className="brand-light">Planner</span></span>
        </a>
        <span className="topbar-label">LOAN EMI CALCULATOR</span>
      </header>

      <section className="hero" id="top">
        <span className="eyebrow">SMARTER LOAN PLANNING</span>
        <h1>Plan your loan<br />with confidence.</h1>
        <p>
          Understand your monthly payments, interest costs
          and repayment journey before you borrow.
        </p>
      </section>

      <section className="calculator-layout">
        <div className="input-card">
          <div className="card-heading">
            <div>
              <span className="eyebrow">STEP 01</span>
              <h2>Loan details</h2>
              <p>Enter your loan information below.</p>
            </div>
            <button
              type="button"
              className="reset-button"
              onClick={resetCalculator}
            >
              Reset
            </button>
          </div>

          
<form onSubmit={handleSubmit} noValidate>
  <div className="field">
    <div className="label-row">
      <label htmlFor="amount">Loan amount</label>
      <span className="unit">INR (₹)</span>
    </div>

    <div className="input-shell">
      <span className="input-prefix">₹</span>
      <input
        id="amount"
        type="number"
        min="10000"
        max="100000000"
        step="1000"
        value={amount}
        placeholder="Enter loan amount"
        onChange={(e) => updateField(setAmount, e.target.value)}
        aria-invalid={Boolean(attempted && validation.amount)}
      />
    </div>

    {attempted && validation.amount && (
      <small className="error">{validation.amount}</small>
    )}

    <input
      className="range-input"
      type="range"
      min="10000"
      max="10000000"
      step="10000"
      value={Math.min(10000000, Math.max(10000, Number(amount) || 10000))}
      onChange={(e) => updateField(setAmount, e.target.value)}
      aria-label="Adjust loan amount"
    />

    <div className="range-labels">
      <span>₹10,000</span>
      <span>₹1 Crore</span>
    </div>
  </div>

  <div className="field">
    <div className="label-row">
      <label htmlFor="rate">Interest rate</label>
      <span className="unit">PER ANNUM</span>
    </div>

    <div className="input-shell">
      <input
        id="rate"
        type="number"
        min="0"
        max="100"
        step="0.1"
        value={rate}
        placeholder="Enter interest rate"
        onChange={(e) => updateField(setRate, e.target.value)}
        aria-invalid={Boolean(attempted && validation.rate)}
      />
      <span className="input-suffix">%</span>
    </div>

    {attempted && validation.rate && (
      <small className="error">{validation.rate}</small>
    )}

    <input
      className="range-input"
      type="range"
      min="0"
      max="30"
      step="0.1"
      value={Math.min(30, Math.max(0, Number(rate) || 0))}
      onChange={(e) => updateField(setRate, e.target.value)}
      aria-label="Adjust interest rate"
    />

    <div className="range-labels">
      <span>0%</span>
      <span>30%</span>
    </div>
  </div>

  <div className="field">
    <div className="label-row">
      <label htmlFor="tenure">Loan tenure</label>
      <span className="unit">REPAYMENT PERIOD</span>
    </div>

    <div className="input-shell tenure-shell">
      <input
        id="tenure"
        type="number"
        min="0"
        max={tenureUnit === "years" ? "40" : "480"}
        step={tenureUnit === "years" ? "0.25" : "1"}
        value={tenure}
        placeholder="Enter tenure"
        onChange={(e) => updateField(setTenure, e.target.value)}
        aria-invalid={Boolean(attempted && validation.tenure)}
      />

      <select
        className="tenure-unit-select"
        value={tenureUnit}
        onChange={(e) => {
          const nextUnit = e.target.value;
          const currentValue = Number(tenure);

          if (tenure.trim() !== "" && Number.isFinite(currentValue)) {
            const months =
              tenureUnit === "years"
                ? currentValue * 12
                : currentValue;

            const converted =
              nextUnit === "years"
                ? (months / 12).toFixed(4).replace(/\.?0+$/, "")
                : String(months);

            setTenure(converted);
          }

          setTenureUnit(nextUnit);
          setHasCalculated(false);
          setShowSchedule(false);
          if (attempted) setErrors({});
        }}
      >
        <option value="months">Months</option>
        <option value="years">Years</option>
      </select>
    </div>

    {attempted && validation.tenure && (
      <small className="error">{validation.tenure}</small>
    )}

    <input
      className="range-input"
      type="range"
      min="1"
      max={tenureUnit === "years" ? "40" : "480"}
      step={tenureUnit === "years" ? "0.25" : "1"}
      value={Math.min(
        tenureUnit === "years" ? 40 : 480,
        Math.max(1, Number(tenure) || 1)
      )}
      onChange={(e) => updateField(setTenure, e.target.value)}
      aria-label="Adjust loan tenure"
    />

    <div className="range-labels">
      <span>{tenureUnit === "years" ? "1 year" : "1 month"}</span>
      <span>{tenureUnit === "years" ? "40 years" : "480 months"}</span>
    </div>
  </div>

  <button className="calculate-button" type="submit">
    Calculate my EMI <span>→</span>
  </button>
</form>
          <p className="secure-note">
            Your inputs stay in this browser. No personal information is collected.
          </p>
        </div>

        <div className="result-column">
          {!hasCalculated || !results ? (
            <div className="empty-card">
              <div className="empty-icon">↗</div>
              <h2>Your loan summary</h2>
              <p>
                Enter your loan details and calculate your EMI
                to see your repayment breakdown here.
              </p>
              <div className="empty-divider" />
              <span>MONTHLY EMI</span>
              <strong>₹ —</strong>
            </div>
          ) : (
            <>
              <div className="summary-card">
                <span className="eyebrow">YOUR MONTHLY PAYMENT</span>
                <div className="emi-amount">
                  {formatINR(results.emi)}
                </div>
                <p>Estimated monthly EMI</p>

                <div className="summary-divider" />

                <div className="summary-row">
                  <span>Loan amount</span>
                  <strong>{formatINR(results.principal)}</strong>
                </div>
                <div className="summary-row">
                  <span>Total interest</span>
                  <strong>{formatINR(results.totalInterest)}</strong>
                </div>
                <div className="summary-row total-row">
                  <span>Total amount payable</span>
                  <strong>{formatINR(results.totalPayment)}</strong>
                </div>
              </div>

              <div className="breakdown-card">
                <span className="eyebrow">PAYMENT BREAKDOWN</span>
                <h2>Where your money goes</h2>

                <div className="chart-area">
                  <div
                    className="donut-chart"
                    style={{
                      background: `conic-gradient(#2563eb 0% ${100 - interestPercentage}%, #f2a65a ${100 - interestPercentage}% 100%)`,
                    }}
                  >
                    <div className="donut-hole">
                      <span>TOTAL</span>
                      <strong>{formatINR(results.totalPayment)}</strong>
                    </div>
                  </div>
                </div>

                <div className="legend-row">
                  <span className="legend-dot principal-dot" />
                  <span>Principal</span>
                  <strong>{formatINR(results.principal)}</strong>
                </div>
                <div className="legend-row">
                  <span className="legend-dot interest-dot" />
                  <span>Interest</span>
                  <strong>{formatINR(results.totalInterest)}</strong>
                </div>
              </div>
            </>
          )}
        </div>
      </section>

      {hasCalculated && results && (
        <section className="schedule-section">
          <div className="schedule-heading">
            <div>
              <span className="eyebrow">STEP 02</span>
              <h2>Your repayment schedule</h2>
              <p>See how each monthly payment reduces your loan balance.</p>
            </div>
            <button
              className="download-button"
              type="button"
              onClick={downloadCSV}
            >
              ↓ Download CSV
            </button>
          </div>

          <div className="schedule-stats">
            <div>
              <span>REPAYMENT PERIOD</span>
              <strong>{results.months} months</strong>
            </div>
            <div>
              <span>MONTHLY EMI</span>
              <strong>{formatINR(results.emi)}</strong>
            </div>
            <div>
              <span>TOTAL INTEREST</span>
              <strong>{formatINR(results.totalInterest)}</strong>
            </div>
          </div>

          <button
            className="schedule-toggle"
            type="button"
            onClick={() => setShowSchedule(!showSchedule)}
            aria-expanded={showSchedule}
          >
            {showSchedule ? "Hide" : "View"} monthly repayment schedule
            <span>{showSchedule ? "−" : "+"}</span>
          </button>

          {showSchedule && (
            <div className="table-wrapper">
              <table>
                <thead>
                  <tr>
                    <th>Month</th>
                    <th>Opening balance</th>
                    <th>EMI</th>
                    <th>Principal</th>
                    <th>Interest</th>
                    <th>Remaining balance</th>
                  </tr>
                </thead>
                <tbody>
                  {schedule.map((item) => (
                    <tr key={item.month}>
                      <td>{item.month}</td>
                      <td>{formatINR(item.openingBalance)}</td>
                      <td>{formatINR(item.emi)}</td>
                      <td>{formatINR(item.principal)}</td>
                      <td>{formatINR(item.interest)}</td>
                      <td>{formatINR(item.balance)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      )}

      <footer className="footer">
        <p>
          LoanPlanner provides estimates for educational purposes.
          Actual loan terms may vary by lender.
        </p>
        <span>Built with React</span>
      </footer>
    </main>
  );
}
