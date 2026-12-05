
import {
  getActiveThresholdRules,
  validateThresholdRule,
} from "./thresholdService.js";

try {
  const rules = await getActiveThresholdRules();

  console.log("Active Threshold Rules:");
  console.log(JSON.stringify(rules, null, 2));

  console.log("Total Rules:", rules.length);
  console.log("Threshold Validation: PASSED");

} catch (error) {
  console.error("Threshold Validation Failed:", error.message);
}

// Test invalid threshold configuration
const invalidRule = {
  parameter_code: "test_ph",
  warning_min: 8.5,
  warning_max: 6.5,
  critical_min: 6.0,
  critical_max: 9.0,
};

try {
  validateThresholdRule(invalidRule);
  console.log("Invalid Rule Test: FAILED");
} catch (error) {
  console.log("Invalid Rule Test: PASSED");
  console.log("Expected Error:", error.message);
}
