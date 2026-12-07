import { fireEvent, render, screen } from "@testing-library/react";
import { LanguageProvider, useLanguage } from "./contexts/LanguageContext";
import { localizeApiMessage } from "./services/apiMessage";
import { rolePermissions } from "./utils/permissions";

function LanguageControls() {
  const { language, setLanguage, t } = useLanguage();
  return (
    <div>
      <h1>{t("login.welcome")}</h1>
      <label>
        {t("login.language")}
        <select value={language} onChange={(event) => setLanguage(event.target.value)}>
          <option value="en">English</option>
          <option value="te">తెలుగు</option>
        </select>
      </label>
    </div>
  );
}

beforeEach(() => {
  localStorage.clear();
});

test("switches language immediately and restores the choice after remount", () => {
  const renderControls = () => render(
    <LanguageProvider><LanguageControls /></LanguageProvider>
  );
  const firstRender = renderControls();

  fireEvent.change(screen.getByLabelText("Language"), { target: { value: "te" } });
  expect(screen.getByRole("heading", { name: "మళ్లీ స్వాగతం" })).toBeInTheDocument();
  expect(localStorage.getItem("jalaraksha_language")).toBe("te");

  firstRender.unmount();
  renderControls();
  expect(screen.getByLabelText("భాష")).toHaveValue("te");
});

test("role permissions keep restricted modules out of each role", () => {
  expect(rolePermissions.ADMIN).toContain("/users");
  expect(rolePermissions.OPERATOR).toContain("/analysis");
  expect(rolePermissions.REVIEWER).not.toContain("/sources");
  expect(rolePermissions.VIEWER).not.toContain("/analysis");
  expect(rolePermissions.VIEWER).toContain("/reports");
});

test("localizes API authorization errors", () => {
  expect(localizeApiMessage(
    "You do not have permission to access this resource",
    "te"
  )).toBe("ఈ చర్యకు మీ ఖాతాకు అనుమతి లేదు.");
});
