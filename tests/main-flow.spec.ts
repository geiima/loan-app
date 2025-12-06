import { test, expect } from "@playwright/test";
import { LoanPage } from "../src/pages/LoanPage";

let loan: LoanPage;

test.beforeEach(async ({ page }) => {
  await page.route("**/api/loan-calc?amount=500&period=12", async (route) => {
    await route.fulfill({
      json: { paymentAmountMonthly: "42.8" },
    });
  });

  loan = new LoanPage(page);
  await loan.open();
});

test("validate payment amount is visible", async ({ page }) => {
  await expect(loan.monthlyPayment).toBeVisible();
  const textContentElement = await loan.monthlyPayment.textContent();
  console.log(textContentElement);
  const monthlyValue = textContentElement?.replace("€", "").trim() ?? "";
  expect(monthlyValue).toBe("42.8");
});

test("validate error with mock", async ({ page }) => {
  await page.route("**/api/loan-calc?amount=300&period=12", async (route) => {
    await route.fulfill({
      status: 400,
    });
  });

  await loan.enterAmount("300");
  await expect(loan.errorMessage).toBeVisible();

  await loan.enterAmount("500");
  await expect(loan.errorMessage).toBeHidden();

  await loan.applyForLoan();
  await loan.login("user", "password");
  await loan.finishFlow();
});

test("redirect flow", async ({ page }) => {
  await loan.scrollToImage1();
  await expect(loan.amountField).toBeInViewport();
  await loan.scrollToImage2();
  await expect(loan.amountField).toBeInViewport();
});
