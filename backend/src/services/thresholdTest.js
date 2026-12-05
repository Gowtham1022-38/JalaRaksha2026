
import { getActiveThresholdRules } from "./thresholdService.js";

try {
  const rules = await getActiveThresholdRules();

  console.log("Active Threshold Rules:");
  console.log(JSON.stringify(rules, null, 2));

  console.log("Total Rules:", rules.length);
} catch (error) {
  console.error("Threshold Fetch Error:", error.message);
}
