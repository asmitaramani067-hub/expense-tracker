// Keyword-based auto categorization
const categoryMap = {
  Food: ['tea', 'coffee', 'food', 'lunch', 'dinner', 'breakfast', 'snack', 'eat', 'restaurant', 'hotel', 'biryani', 'pizza', 'burger', 'swiggy', 'zomato', 'meal'],
  Transport: ['auto', 'cab', 'uber', 'ola', 'bus', 'train', 'metro', 'petrol', 'fuel', 'bike', 'taxi', 'rickshaw', 'travel'],
  Shopping: ['shop', 'clothes', 'shirt', 'shoes', 'amazon', 'flipkart', 'mall', 'dress', 'buy', 'purchase'],
  Bills: ['rent', 'electricity', 'bill', 'wifi', 'internet', 'mobile', 'recharge', 'water', 'gas', 'maintenance'],
  Health: ['medicine', 'doctor', 'hospital', 'pharmacy', 'medical', 'health', 'clinic'],
  Entertainment: ['movie', 'netflix', 'game', 'party', 'fun', 'outing', 'concert', 'show'],
  Groceries: ['grocery', 'vegetables', 'fruits', 'milk', 'eggs', 'rice', 'dal', 'supermarket'],
};

function detectCategory(text) {
  if (!text) return 'Other';
  const lower = text.toLowerCase();
  for (const [category, keywords] of Object.entries(categoryMap)) {
    if (keywords.some((kw) => lower.includes(kw))) {
      return category;
    }
  }
  return 'Other';
}

module.exports = { detectCategory };
