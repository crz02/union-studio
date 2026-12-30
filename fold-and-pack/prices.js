// Shared by the portfolio walkthrough and the full demo. Prices are in rupees.
function boxRate(price, count) {
  const percent = count >= 500 ? 90 : count >= 250 ? 95 : 100;
  return price * percent / 100;
}
function boxLeadTime(count) {
  return count >= 500 ? '4–5' : '2–3';
}
