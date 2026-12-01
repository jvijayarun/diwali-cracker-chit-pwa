/**
 * Central configuration for the Diwali Cracker Chit Club PWA.
 * Update your shop name, Google Pay for Business UPI ID, and WhatsApp number here.
 */
window.SHOP_CONFIG = {
  shopName: "Venkatesa Crackers",
  shopSubtitle: "10-Month Diwali Chit Club & Price List",
  tagline: "Pay Monthly • Get 10% Extra Crackers • Zero Last-Minute Rush",
  city: "Mangalampettai & Nearby Areas",

  // IMPORTANT: Replace with your Google Pay for Business (Merchant) UPI ID
  upiId: "yourshop@okaxis",
  upiMerchantName: "Venkatesa Crackers",

  // Replace with your 10-digit WhatsApp number prefixed with country code 91
  whatsappNumber: "919999999999",

  // Scheme definitions (10 months)
  schemes: {
    silver: {
      id: "silver",
      name: "Silver Family Plan",
      monthlyAmount: 300,
      months: 10,
      totalPaid: 3000,
      bonusPercent: 10,
      totalValue: 3300,
      deliveryNote: "Free local pickup or pooled delivery (₹60–₹100)"
    },
    gold: {
      id: "gold",
      name: "Gold Celebration Plan",
      monthlyAmount: 500,
      months: 10,
      totalPaid: 5000,
      bonusPercent: 0,
      totalValue: 5000,
      silverCoinGrams: 2,
      deliveryNote: "Free local home delivery included + 2g Pure Silver Coin FREE"
    }
  },

  monthLabels: [
    "Month 1 (Jan)",
    "Month 2 (Feb)",
    "Month 3 (Mar)",
    "Month 4 (Apr)",
    "Month 5 (May)",
    "Month 6 (Jun)",
    "Month 7 (Jul)",
    "Month 8 (Aug)",
    "Month 9 (Sep)",
    "Month 10 (Oct)"
  ],

  rules: [
    "Pay monthly installment between the 1st and 10th of each month via GPay.",
    "Complete all 10 months to unlock the 10% extra crackers (Silver Plan) or 2g Pure Silver Coin FREE (Gold Plan).",
    "No cash refunds after stock booking in August; incomplete members receive crackers equal to the amount paid."
  ]
};
