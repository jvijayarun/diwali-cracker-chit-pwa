/**
 * Central configuration for the Diwali Cracker Chit Club PWA.
 * Update your shop name, Google Pay for Business UPI ID, and WhatsApp number here.
 */
window.SHOP_CONFIG = {
  shopName: "Diwali Cracker Chit Club",
  shopSubtitle: "10-Month Savings Scheme & Price List",
  tagline: "Pay Monthly • Get 10% Extra Crackers • Zero Last-Minute Rush",
  city: "Mangalampettai & Nearby Areas",

  // IMPORTANT: Replace with your Google Pay for Business (Merchant) UPI ID
  upiId: "yourshop@okaxis",
  upiMerchantName: "Diwali Cracker Chit Club",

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
      deliveryNote: "Free local pickup or pooled delivery (₹60–₹100)",
      referralCrackerBonus: 50,
      referralCashAlt: 30
    },
    gold: {
      id: "gold",
      name: "Gold Celebration Plan",
      monthlyAmount: 500,
      months: 10,
      totalPaid: 5000,
      bonusPercent: 10,
      totalValue: 5500,
      deliveryNote: "Free local home delivery included",
      referralCrackerBonus: 100,
      referralCashAlt: 50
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
    "Complete all 10 months to unlock the 10% extra cracker bonus.",
    "Referral bonus (₹50 / ₹100 free crackers) is credited to your Diwali box once your referred friend completes the scheme.",
    "No cash refunds after stock booking in August; incomplete members receive crackers equal to the amount paid."
  ]
};
