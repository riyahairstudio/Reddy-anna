// Centralized Config (Ready for Admin Panel integration via localStorage)
const DEFAULT_CONFIG = {
  siteName: "The REDDY .ac",
  tickerText: "🔥 Welcome to The REDDY .ac — Fast Deposit & Instant Withdrawal | Live Games & Real-Time Scores Active! 🔥",
  qrCodeUrl: "", // Empty uses built-in SVG QR code; Admin panel can set Base64 or image URL
  depositBanks: [
    {
      id: "bank_1",
      bankName: "HDFC Bank",
      accountName: "REDDY ENTERPRISES",
      accountNumber: "50200048192831",
      ifsc: "HDFC0001234",
      upiId: "reddy.pay@hdfcbank"
    },
    {
      id: "bank_2",
      bankName: "ICICI Bank",
      accountName: "REDDY GAMING HUB",
      accountNumber: "001105029384",
      ifsc: "ICIC0000011",
      upiId: "reddy.hub@icici"
    }
  ],
  supportedUserBanks: [
    "State Bank of India (SBI)",
    "HDFC Bank",
    "ICICI Bank",
    "Axis Bank",
    "Punjab National Bank (PNB)",
    "Kotak Mahindra Bank",
    "Bank of Baroda",
    "Canara Bank",
    "Union Bank of India",
    "IndusInd Bank",
    "Yes Bank",
    "Paytm Payments Bank",
    "Airtel Payments Bank"
  ]
};

function getAppConfig() {
  try {
    const saved = localStorage.getItem("reddy_admin_config");
    if (saved) {
      return { ...DEFAULT_CONFIG, ...JSON.parse(saved) };
    }
  } catch (e) {}
  return DEFAULT_CONFIG;
}

function saveAppConfig(newConfig) {
  localStorage.setItem("reddy_admin_config", JSON.stringify(newConfig));
}
