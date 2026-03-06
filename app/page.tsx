"use client";

import { useState, useEffect, useCallback } from "react";
import Modal from "react-modal";
import { toast, Toaster } from "react-hot-toast";
import { initiateFulizaPayment } from "@/app/actions/fuliza-payment";

if (typeof window !== "undefined") {
  Modal.setAppElement("body");
}

const signatureGreen = "#19AC56";
const signatureDark = "#168A2E";
const darkBg = "#0B0B0B";
const cardBg = "#1A1A1A";
const borderDark = "#2A2A2A";

const limitOptions = [
  { amount: "7,500", fee: "99", hot: false },
  { amount: "10,000", fee: "149", hot: false },
  { amount: "12,500", fee: "210", hot: false },
  { amount: "16,000", fee: "450", hot: false },
  { amount: "21,000", fee: "550", hot: false },
  { amount: "25,500", fee: "649", hot: true },
  { amount: "30,000", fee: "700", hot: true },
  { amount: "35,000", fee: "850", hot: false },
  { amount: "40,000", fee: "1,000", hot: false },
  { amount: "45,000", fee: "1,250", hot: false },
  { amount: "50,000", fee: "1,500", hot: false },
  { amount: "60,000", fee: "1,750", hot: false },
  { amount: "70,000", fee: "2,050", hot: false },
];

const phonePrefixes = ["070", "071", "072", "074", "079", "011"];

export default function Home() {
  const [selectedLimit, setSelectedLimit] = useState("10,000");
  const [modalIsOpen, setModalIsOpen] = useState(false);
  const [idNumber, setIdNumber] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);

  // Live transaction notifications
  useEffect(() => {
    const interval = setInterval(() => {
      const prefix = phonePrefixes[Math.floor(Math.random() * phonePrefixes.length)];
      const lastDigits = Math.floor(1000 + Math.random() * 9000);
      const randomLimit = limitOptions[Math.floor(Math.random() * limitOptions.length)].amount;

      toast.success(`${prefix}****${lastDigits} · Limit boosted to Ksh ${randomLimit}`, {
        duration: 4000,
      });
    }, 5000);
    return () => clearInterval(interval);
  }, []);

  const getSelectedFee = useCallback(() => {
    return limitOptions.find((opt) => opt.amount === selectedLimit)?.fee || "0";
  }, [selectedLimit]);

  const handlePayNow = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!phoneNumber.trim() || !idNumber.trim()) {
      return toast.error("ID number and phone number are required");
    }

    const phoneRegex = /^(0|254|7)[0-9]{8,9}$/;
    if (!phoneRegex.test(phoneNumber.trim().replace(/\s+/g, ''))) {
      return toast.error("Please enter a valid Kenyan phone number");
    }

    if (!/^\d{8}$/.test(idNumber.trim().replace(/\s+/g, ''))) {
      return toast.error("Please enter a valid 8-digit ID number");
    }

    setIsProcessing(true);
    const loadingToast = toast.loading("Requesting M-Pesa STK push...");

    try {
      const result = await initiateFulizaPayment(
        phoneNumber,
        getSelectedFee(),
        idNumber,
        selectedLimit
      );

      toast.dismiss(loadingToast);

      if (result.success) {
        toast.success(result.message || "✅ Check your phone for M-Pesa PIN prompt", {
          duration: 6000,
          icon: "📱"
        });

        setTimeout(() => {
          setIdNumber("");
          setPhoneNumber("");
          setModalIsOpen(false);
        }, 3000);
      } else {
        toast.error(result.message || "Payment failed. Please try again.", {
          duration: 5000
        });
        console.error("Payment failed:", result.details);
      }
    } catch (error) {
      toast.dismiss(loadingToast);
      toast.error("Network error. Please check your connection and try again.");
      console.error("Payment error:", error);
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="min-h-screen font-sans flex flex-col antialiased" style={{ backgroundColor: darkBg, color: "#fff" }}>
      <Toaster
        position="top-right"
        toastOptions={{
          duration: 4000,
          style: {
            background: signatureGreen,
            color: "#fff",
            fontSize: "13px",
            fontWeight: "500",
            borderRadius: "12px",
            boxShadow: "0 10px 25px -5px rgba(0,0,0,0.5)",
          },
          iconTheme: { primary: signatureGreen, secondary: "#fff" },
        }}
      />

      {/* ===== HEADER WITH CURVED BACKGROUND ===== */}
      <header className="relative pt-20 pb-16 px-4 sm:px-6 text-center overflow-hidden">
        {/* Background wave */}
        <div
          className="absolute inset-0 -z-10"
          style={{ backgroundColor: cardBg }}
        >
          <svg
            className="absolute bottom-0 w-full h-16"
            preserveAspectRatio="none"
            viewBox="0 0 1440 120"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              d="M0 120L60 105C120 90 240 60 360 45C480 30 600 30 720 37.5C840 45 960 60 1080 67.5C1200 75 1320 75 1380 75L1440 75V120H1380C1320 120 1200 120 1080 120C960 120 840 120 720 120C600 120 480 120 360 120C240 120 120 120 60 120H0Z"
              fill={darkBg}
            />
          </svg>
        </div>

        <div className="max-w-3xl mx-auto relative">
          <h1 className="text-4xl sm:text-5xl md:text-6xl font-extrabold tracking-tight mb-4 text-white">
            Increase your{" "}
            <span style={{ color: signatureGreen }}>Fuliza limit</span>
          </h1>
          <p className="text-lg sm:text-xl text-gray-400 max-w-2xl mx-auto leading-relaxed px-2">
            Select your target limit, pay a small fee, and get instant access to more funds.
          </p>
        </div>
      </header>

      {/* LIMITS - DARK CARDS */}
      <main className="flex-grow max-w-6xl mx-auto px-4 sm:px-6 pb-32 w-full mt-8">
        <div className="grid grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
          {limitOptions.map((opt) => {
            const isSelected = selectedLimit === opt.amount;
            return (
              <button
                key={opt.amount}
                onClick={() => setSelectedLimit(opt.amount)}
                className={`
                  group relative flex flex-col p-5 sm:p-6 rounded-2xl transition-all duration-200 text-left
                  ${
                    isSelected
                      ? "shadow-xl scale-[1.02] border-2"
                      : `border ${borderDark} shadow-md hover:shadow-xl hover:scale-[1.01]`
                  }
                `}
                style={{
                  backgroundColor: cardBg,
                  borderColor: isSelected ? signatureGreen : borderDark,
                  boxShadow: isSelected ? `0 0 20px ${signatureGreen}40` : undefined,
                }}
              >
                {/* Hot badge */}
                {opt.hot && (
                  <span
                    className="absolute -top-3 right-3 text-white text-[10px] sm:text-xs font-bold px-3 py-1.5 rounded-full uppercase tracking-wider shadow-lg"
                    style={{
                      background: `linear-gradient(135deg, ${signatureGreen}, ${signatureDark})`,
                    }}
                  >
                    🔥 Most popular
                  </span>
                )}

                {/* Amount */}
                <div className="mb-3">
                  <p className="text-xs font-medium text-gray-500 uppercase tracking-wide mb-1">
                    New limit
                  </p>
                  <p
                    className="text-2xl sm:text-3xl font-black text-white"
                    style={{ color: isSelected ? signatureGreen : "#fff" }}
                  >
                    Ksh {opt.amount}
                  </p>
                </div>

                {/* Fee as pill */}
                <div className="mt-auto flex items-center justify-between">
                  <span className="text-xs text-gray-500">Processing fee</span>
                  <span
                    className="text-sm sm:text-base font-bold px-3 py-1 rounded-full"
                    style={{
                      backgroundColor: isSelected ? signatureGreen : "#374151",
                      color: "#fff",
                    }}
                  >
                    Ksh {opt.fee}
                  </span>
                </div>

                {/* Selected checkmark */}
                {isSelected && (
                  <div className="absolute top-3 left-3 w-5 h-5 rounded-full shadow flex items-center justify-center" style={{ backgroundColor: cardBg }}>
                    <svg
                      width="12"
                      height="12"
                      viewBox="0 0 12 12"
                      fill="none"
                      xmlns="http://www.w3.org/2000/svg"
                    >
                      <path
                        d="M10 3L4.5 8.5L2 6"
                        stroke={signatureGreen}
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </div>
                )}
              </button>
            );
          })}
        </div>
      </main>

      {/* BOTTOM BAR - DARK */}
      <div className="fixed bottom-0 left-0 right-0 bg-gray-900/90 backdrop-blur-md border-t z-40 py-4 px-4 sm:px-6 shadow-2xl" style={{ borderColor: borderDark }}>
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-6 text-center sm:text-left">
            <div>
              <p className="text-xs font-medium text-gray-500 mb-0.5">New limit</p>
              <p className="text-2xl sm:text-3xl font-bold text-white leading-tight">
                Ksh {selectedLimit}
              </p>
            </div>
            <div className="hidden sm:block w-px h-8 bg-gray-700"></div>
            <div>
              <p className="text-xs font-medium text-gray-500 mb-0.5">Activation fee</p>
              <p className="text-2xl sm:text-3xl font-bold text-white leading-tight">
                Ksh {getSelectedFee()}
              </p>
            </div>
          </div>
          <button
            onClick={() => setModalIsOpen(true)}
            className="w-full sm:w-auto text-white px-8 py-4 rounded-xl font-bold text-lg shadow-xl transition-all active:scale-[0.98] hover:shadow-2xl"
            style={{ backgroundColor: signatureGreen }}
            onMouseOver={(e) => (e.currentTarget.style.backgroundColor = signatureDark)}
            onMouseOut={(e) => (e.currentTarget.style.backgroundColor = signatureGreen)}
          >
            Continue to payment
          </button>
        </div>
      </div>

      {/* FOOTER - DARK */}
      <footer className="border-t pt-12 pb-8 px-4 sm:px-6 text-sm" style={{ backgroundColor: cardBg, borderColor: borderDark }}>
        <div className="max-w-6xl mx-auto space-y-8">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-8">
            {/* Instant Access */}
            <div className="flex items-start gap-4">
              <div className="flex-shrink-0 w-10 h-10 rounded-full flex items-center justify-center" style={{ backgroundColor: darkBg }}>
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M13 10V3L4 14H11V21L20 10H13Z" fill={signatureGreen} stroke={signatureGreen} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </div>
              <div>
                <h4 className="font-semibold text-white text-lg mb-1">Instant Access</h4>
                <p className="text-sm text-gray-400 leading-relaxed">Limit increased immediately after payment confirmation.</p>
              </div>
            </div>

            {/* Secure Payment */}
            <div className="flex items-start gap-4">
              <div className="flex-shrink-0 w-10 h-10 rounded-full flex items-center justify-center" style={{ backgroundColor: darkBg }}>
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M12 2L2 7L12 12L22 7L12 2Z" stroke={signatureGreen} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                  <path d="M2 17L12 22L22 17" stroke={signatureGreen} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                  <path d="M2 12L12 17L22 12" stroke={signatureGreen} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </div>
              <div>
                <h4 className="font-semibold text-white text-lg mb-1">Secure Payment</h4>
                <p className="text-sm text-gray-400 leading-relaxed">Protected by M‑Pesa's secure infrastructure.</p>
              </div>
            </div>

            {/* No Paperwork */}
            <div className="flex items-start gap-4">
              <div className="flex-shrink-0 w-10 h-10 rounded-full flex items-center justify-center" style={{ backgroundColor: darkBg }}>
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M14 2H6C5.46957 2 4.96086 2.21071 4.58579 2.58579C4.21071 2.96086 4 3.46957 4 4V20C4 20.5304 4.21071 21.0391 4.58579 21.4142C4.96086 21.7893 5.46957 22 6 22H18C18.5304 22 19.0391 21.7893 19.4142 21.4142C19.7893 21.0391 20 20.5304 20 20V8L14 2Z" stroke={signatureGreen} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                  <path d="M14 2V8H20" stroke={signatureGreen} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                  <path d="M16 13H8" stroke={signatureGreen} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                  <path d="M16 17H8" stroke={signatureGreen} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                  <path d="M10 9H9H8" stroke={signatureGreen} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </div>
              <div>
                <h4 className="font-semibold text-white text-lg mb-1">No Paperwork</h4>
                <p className="text-sm text-gray-400 leading-relaxed">Fully digital, completed in minutes.</p>
              </div>
            </div>
          </div>

          <div className="border-t pt-6 text-center text-xs space-y-1" style={{ borderColor: borderDark }}>
            <p className="text-gray-500">© 2026 Fuliza Limit Boost Service. This is not an official Safaricom service.</p>
            <p className="text-gray-500">Service fees are non‑refundable. Ensure your M‑Pesa account has sufficient funds.</p>
          </div>
        </div>
      </footer>

      {/* MODAL - DARK THEME */}
      <Modal
        isOpen={modalIsOpen}
        onRequestClose={() => !isProcessing && setModalIsOpen(false)}
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[92%] sm:w-[90%] max-w-md outline-none"
        overlayClassName="fixed inset-0 bg-black/80 backdrop-blur-sm z-50"
      >
        <div className="rounded-3xl shadow-2xl overflow-hidden" style={{ backgroundColor: cardBg }}>
          {/* Header with wave */}
          <div className="relative px-6 pt-8 pb-10 text-center" style={{ backgroundColor: signatureGreen }}>
            <h2 className="text-2xl font-bold text-white mb-2">Complete request</h2>
            <p className="text-sm text-white/90">Enter your details to increase your Fuliza limit</p>
            {/* Decorative wave */}
            <svg
              className="absolute bottom-0 left-0 w-full h-4"
              preserveAspectRatio="none"
              viewBox="0 0 1440 60"
              fill="none"
            >
              <path d="M0 60L60 52.5C120 45 240 30 360 22.5C480 15 600 15 720 22.5C840 30 960 45 1080 52.5C1200 60 1320 60 1380 60H1440V60H1380C1320 60 1200 60 1080 60C960 60 840 60 720 60C600 60 480 60 360 60C240 60 120 60 60 60H0Z" fill={cardBg}/>
            </svg>
          </div>

          {/* Limit summary */}
          <div className="px-6 py-4 flex justify-between items-center border-b" style={{ backgroundColor: darkBg, borderColor: borderDark }}>
            <div className="text-center flex-1">
              <p className="text-xs text-gray-500 mb-1">New limit</p>
              <p className="text-lg font-bold text-white">Ksh {selectedLimit}</p>
            </div>
            <div className="w-px h-8 bg-gray-700"></div>
            <div className="text-center flex-1">
              <p className="text-xs text-gray-500 mb-1">Processing fee</p>
              <p className="text-lg font-bold text-white">Ksh {getSelectedFee()}</p>
            </div>
          </div>

          <form onSubmit={handlePayNow} className="px-6 pt-6 pb-8 space-y-5">
            {/* ID Number - Floating label */}
            <div className="relative">
              <input
                id="idNumber"
                type="text"
                placeholder=" "
                className="peer w-full px-4 py-3 border-2 rounded-xl text-white text-base focus:ring-0 outline-none transition-colors pt-6"
                style={{
                  backgroundColor: darkBg,
                  borderColor: borderDark,
                  color: "#fff",
                }}
                value={idNumber}
                onChange={(e) => setIdNumber(e.target.value)}
                required
                disabled={isProcessing}
              />
              <label
                htmlFor="idNumber"
                className="absolute left-4 top-2 text-xs text-gray-500 transition-all peer-placeholder-shown:text-base peer-placeholder-shown:top-4 peer-placeholder-shown:text-gray-500 peer-focus:top-2 peer-focus:text-xs peer-focus:text-[#19AC56]"
              >
                ID Number
              </label>
              <div className="absolute right-3 top-1/2 -translate-y-1/2">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M20 21V19C20 17.9391 19.5786 16.9217 18.8284 16.1716C18.0783 15.4214 17.0609 15 16 15H8C6.93913 15 5.92172 15.4214 5.17157 16.1716C4.42143 16.9217 4 17.9391 4 19V21" stroke={signatureGreen} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
                  <path d="M12 11C14.2091 11 16 9.20914 16 7C16 4.79086 14.2091 3 12 3C9.79086 3 8 4.79086 8 7C8 9.20914 9.79086 11 12 11Z" stroke={signatureGreen} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </div>
            </div>

            {/* Phone Number - Floating label */}
            <div className="relative">
              <input
                id="phoneNumber"
                type="tel"
                placeholder=" "
                className="peer w-full px-4 py-3 border-2 rounded-xl text-white text-base focus:ring-0 outline-none transition-colors pt-6"
                style={{
                  backgroundColor: darkBg,
                  borderColor: borderDark,
                  color: "#fff",
                }}
                value={phoneNumber}
                onChange={(e) => setPhoneNumber(e.target.value)}
                required
                disabled={isProcessing}
              />
              <label
                htmlFor="phoneNumber"
                className="absolute left-4 top-2 text-xs text-gray-500 transition-all peer-placeholder-shown:text-base peer-placeholder-shown:top-4 peer-placeholder-shown:text-gray-500 peer-focus:top-2 peer-focus:text-xs peer-focus:text-[#19AC56]"
              >
                M-Pesa Phone Number
              </label>
              <div className="absolute right-3 top-1/2 -translate-y-1/2">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M22 16.92V19.92C22.0005 20.1985 21.943 20.474 21.8321 20.7294C21.7213 20.9848 21.5598 21.2141 21.3579 21.4024C21.156 21.5906 20.9182 21.7339 20.6583 21.8247C20.3984 21.9156 20.1225 21.9521 19.847 21.932C17.8797 21.7572 15.9564 21.2791 14.145 20.516C12.4342 19.796 10.8672 18.7828 9.52002 17.528C8.27198 16.1878 7.2614 14.6301 6.54002 12.928C5.77086 11.1075 5.2894 9.17329 5.11002 7.19599C5.08988 6.92048 5.12636 6.64455 5.21722 6.38467C5.30809 6.12479 5.45137 5.88699 5.63962 5.68506C5.82786 5.48312 6.05712 5.32168 6.31253 5.21082C6.56794 5.09997 6.84347 5.04248 7.12202 5.04299H10.122C10.5952 5.03815 11.0509 5.21867 11.3928 5.5437C11.7346 5.86873 11.9336 6.30976 11.942 6.77499C12.0166 7.58791 12.185 8.39002 12.443 9.16499C12.5363 9.44991 12.5529 9.75286 12.4916 10.0451C12.4303 10.3373 12.2929 10.6087 12.092 10.831L10.752 12.171C11.8986 14.1111 13.5942 15.7002 15.642 16.714L16.982 15.374C17.2043 15.1731 17.4757 15.0357 17.7679 14.9744C18.0602 14.9131 18.3631 14.9297 18.648 15.023C19.4229 15.2804 20.2251 15.4488 21.038 15.524C21.5092 15.5328 21.9552 15.7365 22.2796 16.0842C22.604 16.4319 22.7788 16.8922 22.77 17.3659L22 16.92Z" stroke={signatureGreen} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </div>
            </div>

            <p className="text-center text-xs text-gray-500">You'll receive an M‑Pesa STK push to this number</p>

            <div className="grid grid-cols-2 gap-3 pt-4">
              <button
                type="button"
                onClick={() => setModalIsOpen(false)}
                disabled={isProcessing}
                className="px-4 py-3 rounded-xl border-2 text-sm font-medium transition-colors disabled:opacity-50"
                style={{
                  backgroundColor: darkBg,
                  borderColor: borderDark,
                  color: "#fff",
                }}
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isProcessing}
                className="px-4 py-3 rounded-xl text-white text-sm font-semibold shadow-lg hover:shadow-xl transition-all disabled:opacity-50"
                style={{ backgroundColor: signatureGreen }}
              >
                {isProcessing ? (
                  <span className="flex items-center justify-center gap-2">
                    <svg className="animate-spin h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    Processing...
                  </span>
                ) : "Pay now"}
              </button>
            </div>

            <div className="flex items-center justify-center gap-2 pt-2">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M12 2L2 7L12 12L22 7L12 2Z" stroke="#4B5563" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                <path d="M2 17L12 22L22 17" stroke="#4B5563" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                <path d="M2 12L12 17L22 12" stroke="#4B5563" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
              <p className="text-center text-xs text-gray-500 font-medium">Secured by M‑Pesa</p>
            </div>
          </form>
        </div>
      </Modal>
    </div>
  );
}