/**
 * Parses Indian bank/payment SMS messages
 * Detects debit transactions and extracts amount + merchant info
 */

export function isDebitSMS(body) {
  if (!body) return false;
  const lower = body.toLowerCase();
  const debitWords = ['debited', 'debit', 'spent', 'paid', 'payment', 'withdrawn', 'purchase'];
  const creditWords = ['credited', 'credit', 'received', 'deposited', 'refund'];
  // Must have a debit keyword and NOT be a credit-only message
  return debitWords.some(w => lower.includes(w)) && !creditWords.some(w => lower.includes(w));
}

export function extractAmountFromSMS(body) {
  if (!body) return null;

  const patterns = [
    /(?:rs\.?|inr|₹)\s*(\d[\d,]*(?:\.\d{1,2})?)/i,
    /(?:debited|spent|paid|withdrawn)\s+(?:rs\.?|inr|₹)?\s*(\d[\d,]*(?:\.\d{1,2})?)/i,
    /(\d[\d,]*(?:\.\d{1,2})?)\s*(?:rs\.?|inr|₹)/i,
    /(?:amount|amt)[:\s]+(?:rs\.?|inr|₹)?\s*(\d[\d,]*(?:\.\d{1,2})?)/i,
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

export function extractMerchantFromSMS(body) {
  if (!body) return null;
  // "at MERCHANT", "to MERCHANT", "towards MERCHANT"
  const match = body.match(/(?:at|to|towards|for)\s+([A-Z][A-Za-z0-9\s&.'-]{2,30}?)(?:\s+on|\s+via|\s+ref|\s+upi|\.|,|$)/i);
  return match ? match[1].trim() : null;
}

export function parseSMS(body) {
  return {
    isDebit: isDebitSMS(body),
    amount: extractAmountFromSMS(body),
    merchant: extractMerchantFromSMS(body),
  };
}
