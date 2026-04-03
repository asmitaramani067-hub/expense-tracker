/**
 * Extracts amount from bank/payment SMS messages
 * Works for common Indian bank SMS formats
 */
export function extractAmountFromSMS(body) {
  if (!body) return null;

  // Patterns: "Rs.500", "INR 1,200", "₹500", "debited for Rs 200"
  const patterns = [
    /(?:rs\.?|inr|₹)\s*(\d[\d,]*(?:\.\d{1,2})?)/i,
    /(?:debited|spent|paid)\s+(?:rs\.?|inr|₹)?\s*(\d[\d,]*(?:\.\d{1,2})?)/i,
    /(\d[\d,]*(?:\.\d{1,2})?)\s*(?:rs\.?|inr|₹)/i,
  ];

  for (const pattern of patterns) {
    const match = body.match(pattern);
    if (match) {
      const amount = parseFloat(match[1].replace(/,/g, ''));
      if (amount > 0) return amount;
    }
  }
  return null;
}
