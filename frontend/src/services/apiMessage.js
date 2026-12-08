import en from "../locales/en.json";
import te from "../locales/te.json";

const messageKeys = {
  "Authentication token is required": "api.authRequired",
  "Invalid or expired token": "api.invalidToken",
  "User account is unavailable": "api.accountUnavailable",
  "Please login first": "api.loginFirst",
  "You do not have permission to access this resource": "api.forbidden",
  "Invalid email or password": "api.invalidCredentials",
  "Email and password are required": "api.credentialsRequired",
  "Name, email and password are required": "api.userFieldsRequired",
  "Enter a valid email": "api.emailInvalid",
  "Internal server error": "api.internalError",
  "Password must contain at least 8 characters": "api.passwordLength",
  "Email already registered": "api.emailRegistered",
  "Water source name is required": "api.sourceNameRequired",
  "Water source not found": "api.sourceNotFound",
  "A source and at least one parameter are required": "api.sourceAndParameterRequired",
  "Reading not found": "api.readingNotFound",
  "Sensor reading not found.": "api.readingNotFound",
  "Invalid alert status": "api.alertStatusInvalid",
  "Alert not found": "api.alertNotFound",
  "Inspection note is required": "api.noteRequired",
  "Corrective action is required": "api.actionRequired",
  "Invalid action status": "api.actionStatusInvalid",
  "Corrective action not found": "api.actionNotFound",
  "Valid reading_id and source_id are required.": "api.analysisIdsRequired",
  "Readings must be a valid object.": "api.readingsObject",
  "At least one water parameter reading is required.": "api.parameterRequired",
  "A valid readingTimestamp is required.": "api.timestampInvalid",
  "Reading does not belong to the selected source.": "api.readingSourceMismatch",
  "Page must be >= 1 and limit must be between 1 and 100.": "api.pageInvalid",
  "Invalid status filter.": "api.filterInvalid",
  "Unable to fetch users": "api.userFetchFailed",
  "All fields are required": "api.userFieldsRequired",
  "Name is required": "api.userFieldsRequired",
  "Invalid user role": "api.roleInvalid",
  "Email already exists": "api.emailExists",
  "Unable to create user": "api.userCreateFailed",
  "Unable to update user": "api.userUpdateFailed",
  "User not found": "api.userNotFound",
  "Valid name, email and role are required": "api.userFieldsInvalid",
  "Initial admin account cannot be modified": "api.protectedAdmin",
  "User not found or protected admin account": "api.protectedUser",
  "Unable to deactivate user": "api.userUpdateFailed",
  "Unable to get user details": "api.accountUnavailable",
  "Registration failed": "api.requestFailed",
  "Login failed": "api.requestFailed",
  "Water source not found.": "api.sourceNotFound",
  "Reading is missing, invalid, future-dated or stale.": "api.analysisUnavailable",
  "No active threshold rules available.": "api.analysisUnavailable",
  "Water quality analysis completed.": "analysis.notesCompleted",
  "Request failed": "api.requestFailed",
  "Failed to fetch": "api.network",
  "REACT_APP_API_URL is not configured": "api.apiUrlMissing",
};

export function localizeApiMessage(message, language = localStorage.getItem("jalaraksha_language")) {
  const selectedLanguage = language === "te" ? "te" : "en";
  const text = String(message || "").trim();
  const catalog = selectedLanguage === "te" ? te : en;
  const key = messageKeys[text];

  if (key) return catalog[key];

  const invalidValue = text.match(/^Invalid value for (.+)\. Reading must be a non-negative number\.$/);
  if (invalidValue) {
    return selectedLanguage === "te"
      ? `${invalidValue[1]} కు చెల్లని విలువ. రీడింగ్ సున్నా లేదా అంతకంటే ఎక్కువ సంఖ్య కావాలి.`
      : text;
  }

  const unknownParameter = text.match(/^Unknown water parameter: (.+)$/);
  if (unknownParameter) {
    return selectedLanguage === "te"
      ? `తెలియని నీటి పరామితి: ${unknownParameter[1]}`
      : text;
  }

  return text || catalog["api.requestFailed"];
}
