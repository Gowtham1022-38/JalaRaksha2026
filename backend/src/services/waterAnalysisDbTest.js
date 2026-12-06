
import { getActiveThresholdRules } from "./thresholdService.js";
import { analyzeWaterQuality } from "./waterAnalysisService.js";

const runTests = async () => {
  try {
    // Fetch threshold rules from PostgreSQL
    const rules = await getActiveThresholdRules();

    console.log("Active Threshold Rules:", rules.length);
    console.log(
      "Parameters:",
      rules.map((rule) => rule.parameter_code)
    );

    const testCases = [
      {
        name: "All Parameters Normal",
        readings: {
          ph: 7.2,
          tds: 450,
          turbidity: 3.5,
        },
        timestamp: new Date().toISOString(),
        expected: "WITHIN_CONFIGURED_RANGE",
      },
      {
        name: "Warning Test",
        readings: {
          ph: 8.7,
          tds: 450,
          turbidity: 3.5,
        },
        timestamp: new Date().toISOString(),
        expected: "WARNING",
      },
      {
        name: "Critical Test",
        readings: {
          ph: 9.5,
          tds: 450,
          turbidity: 3.5,
        },
        timestamp: new Date().toISOString(),
        expected: "CRITICAL",
      },
      {
        name: "Stale Reading Test",
        readings: {
          ph: 7.2,
          tds: 450,
          turbidity: 3.5,
        },
        timestamp: new Date(
          Date.now() - 48 * 60 * 60 * 1000
        ).toISOString(),
        expected: "UNKNOWN",
      },
    ];

    let passed = 0;

    for (const testCase of testCases) {
      const result = analyzeWaterQuality({
        readings: testCase.readings,
        rules,
        readingTimestamp: testCase.timestamp,
      });

      const isPassed =
        result.overall_status === testCase.expected;

      if (isPassed) {
        passed++;
      }

      console.log("\n-----------------------------");
      console.log("Test:", testCase.name);
      console.log("Expected:", testCase.expected);
      console.log("Actual:", result.overall_status);
      console.log("Result:", isPassed ? "PASSED" : "FAILED");
    }

    console.log("\n=============================");
    console.log(`Passed: ${passed}/${testCases.length}`);
    console.log("=============================");

    if (passed !== testCases.length) {
      process.exitCode = 1;
    }
  } catch (error) {
    console.error("Analysis Test Error:", error.message);
    process.exitCode = 1;
  }
};

runTests();
