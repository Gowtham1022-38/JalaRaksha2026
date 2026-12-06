
import { analyzeWaterQuality } from "./waterAnalysisService.js";

const rules = [
  {
    parameter_code: "ph",
    parameter_name: "pH",
    unit: "pH",
    warning_min: 6.5,
    warning_max: 8.5,
    critical_min: 6.0,
    critical_max: 9.0,
  },
];

function runTest(testName, readings, readingTimestamp) {
  const result = analyzeWaterQuality({
    readings,
    rules,
    readingTimestamp,
  });

  console.log(`\n--- ${testName} ---`);
  console.log("Expected:", testName);
  console.log("Actual:", result.overall_status);
  console.log("Details:", result.message);
}

// Test 1: Normal
runTest(
  "WITHIN_CONFIGURED_RANGE",
  { ph: 7.2 },
  new Date().toISOString()
);

// Test 2: Warning
runTest(
  "WARNING",
  { ph: 8.7 },
  new Date().toISOString()
);

// Test 3: Critical
runTest(
  "CRITICAL",
  { ph: 9.5 },
  new Date().toISOString()
);

// Test 4: Missing reading
runTest(
  "UNKNOWN",
  {},
  new Date().toISOString()
);

// Test 5: Stale reading (older than 24 hours)
runTest(
  "UNKNOWN",
  { ph: 7.2 },
  new Date(Date.now() - 25 * 60 * 60 * 1000).toISOString()
);
