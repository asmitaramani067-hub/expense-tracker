const { detectCategory } = require('./categorize');

/**
 * Parses natural language input like "50 tea" or "1200 rent"
 * Returns { amount, note, category }
 */
function parseExpenseText(text) {
  if (!text) return null;

  const trimmed = text.trim();

  // Match amount at start or end: "50 tea" or "tea 50"
  const amountStartMatch = trimmed.match(/^(\d+(\.\d+)?)\s+(.+)$/);
  const amountEndMatch = trimmed.match(/^(.+?)\s+(\d+(\.\d+)?)$/);

  let amount = null;
  let note = '';

  if (amountStartMatch) {
    amount = parseFloat(amountStartMatch[1]);
    note = amountStartMatch[3].trim();
  } else if (amountEndMatch) {
    amount = parseFloat(amountEndMatch[2]);
    note = amountEndMatch[1].trim();
  } else {
    // Only a number
    const onlyNumber = trimmed.match(/^(\d+(\.\d+)?)$/);
    if (onlyNumber) {
      amount = parseFloat(onlyNumber[1]);
      note = '';
    }
  }

  if (!amount || amount <= 0) return null;

  const category = detectCategory(note);

  return { amount, note, category };
}

module.exports = { parseExpenseText };
