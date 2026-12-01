/*
 * User guide: "How do I…?" tasks in English, Malayalam and Kannada.
 * Each task: who sees it (member tasks are shown to everyone, admin tasks to admins),
 * the page its button opens, an optional screenshot (sample data only), search words,
 * and 3–5 short steps. The Malayalam and Kannada were written by Claude; please have a
 * native speaker check them. Keep steps short: one action per step.
 */

export const GUIDE_TEXT = {
  en: {
    title: "User guide",
    sub: "Find what you want to do, then follow the steps.",
    search: "Search, e.g. pay, photo, password",
    memberTasks: "For everyone",
    adminTasks: "For admins",
    open: "Open this page",
    back: "All topics",
    noResults: "Nothing found. Try another word.",
    stillStuck: "Still stuck? Ask a GCC admin, or send a request from Profile → Help.",
    steps: "Steps",
  },
  ml: {
    title: "ഉപയോഗ സഹായി",
    sub: "നിങ്ങൾക്ക് ചെയ്യേണ്ടത് കണ്ടെത്തി, ഘട്ടങ്ങൾ പിന്തുടരുക.",
    search: "തിരയുക, ഉദാ: അടയ്ക്കുക, ഫോട്ടോ, പാസ്‌വേഡ്",
    memberTasks: "എല്ലാവർക്കും",
    adminTasks: "അഡ്മിൻമാർക്ക്",
    open: "ഈ പേജ് തുറക്കുക",
    back: "എല്ലാ വിഷയങ്ങളും",
    noResults: "ഒന്നും കണ്ടെത്തിയില്ല. മറ്റൊരു വാക്ക് നോക്കുക.",
    stillStuck: "ഇനിയും സംശയമുണ്ടോ? ഒരു ജിസിസി അഡ്മിനോട് ചോദിക്കുക, അല്ലെങ്കിൽ പ്രൊഫൈൽ → സഹായം വഴി അപേക്ഷ അയയ്ക്കുക.",
    steps: "ഘട്ടങ്ങൾ",
  },
  kn: {
    title: "ಬಳಕೆದಾರರ ಮಾರ್ಗದರ್ಶಿ",
    sub: "ನೀವು ಮಾಡಬೇಕಾದದ್ದನ್ನು ಹುಡುಕಿ, ನಂತರ ಹಂತಗಳನ್ನು ಅನುಸರಿಸಿ.",
    search: "ಹುಡುಕಿ, ಉದಾ: ಪಾವತಿ, ಫೋಟೋ, ಪಾಸ್‌ವರ್ಡ್",
    memberTasks: "ಎಲ್ಲರಿಗೂ",
    adminTasks: "ಅಡ್ಮಿನ್‌ಗಳಿಗೆ",
    open: "ಈ ಪುಟ ತೆರೆಯಿರಿ",
    back: "ಎಲ್ಲಾ ವಿಷಯಗಳು",
    noResults: "ಏನೂ ಸಿಗಲಿಲ್ಲ. ಬೇರೆ ಪದ ಪ್ರಯತ್ನಿಸಿ.",
    stillStuck: "ಇನ್ನೂ ಸಮಸ್ಯೆಯೇ? ಜಿಸಿಸಿ ಅಡ್ಮಿನ್ ಅವರನ್ನು ಕೇಳಿ, ಅಥವಾ ಪ್ರೊಫೈಲ್ → ಸಹಾಯ ಮೂಲಕ ವಿನಂತಿ ಕಳುಹಿಸಿ.",
    steps: "ಹಂತಗಳು",
  },
};

// icon names are lucide-react icons, resolved in Documentation.jsx
// role: "member" = everyone, "admin" = admins and superadmins, "superadmin" = superadmins only.
export const GUIDE_TASKS = [
  // ── Everyone ──────────────────────────────────────────────────────────────
  {
    id: "pay", role: "member", icon: "Wallet", page: "/Challans?pay=1", shot: "/guide/my-payments.jpg",
    words: "pay fee monthly challan owe due money upi gpay phonepe",
    title: { en: "Pay my monthly fee", ml: "മാസവരി അടയ്ക്കുക", kn: "ಮಾಸಿಕ ಶುಲ್ಕ ಪಾವತಿಸಿ" },
    steps: {
      en: ["On the home screen, the To pay box shows what you owe. Tap Pay now.", "Choose Monthly fee, then All I owe (or tick the months). It is one payment for all of them.", "Choose how you will pay: UPI app, Bank transfer, From abroad, or Cash to an admin. Check it and tap Yes, continue.", "Pay exactly the amount shown. The note with your months is filled in for you (copy it for a bank transfer).", "Tap I've paid: add the screenshot. An admin checks it; you get a notification and the receipt."],
      ml: ["ഹോം സ്ക്രീനിലെ To pay ബോക്സിൽ അടയ്ക്കാനുള്ളത് കാണാം. Pay now തൊടുക.", "Monthly fee തിരഞ്ഞെടുത്ത് All I owe തൊടുക (അല്ലെങ്കിൽ മാസങ്ങൾ ടിക്ക് ചെയ്യുക). എല്ലാം ചേർന്ന് ഒരൊറ്റ പേയ്മെന്റ്.", "എങ്ങനെ അടയ്ക്കുമെന്ന് തിരഞ്ഞെടുക്കുക: UPI app, Bank transfer, From abroad, അല്ലെങ്കിൽ Cash to an admin. പരിശോധിച്ച് Yes, continue തൊടുക.", "കാണിക്കുന്ന തുക കൃത്യമായി അടയ്ക്കുക. മാസങ്ങളുള്ള കുറിപ്പ് തനിയെ വരും (ബാങ്ക് ട്രാൻസ്ഫറിന് അത് കോപ്പി ചെയ്യുക).", "I've paid: add the screenshot തൊടുക. അഡ്മിൻ പരിശോധിക്കും; അറിയിപ്പും രസീതും ലഭിക്കും."],
      kn: ["ಹೋಮ್ ಸ್ಕ್ರೀನ್‌ನ To pay ಪೆಟ್ಟಿಗೆಯಲ್ಲಿ ಬಾಕಿ ಕಾಣುತ್ತದೆ. Pay now ಒತ್ತಿ.", "Monthly fee ಆಯ್ಕೆಮಾಡಿ, ನಂತರ All I owe ಒತ್ತಿ (ಅಥವಾ ತಿಂಗಳುಗಳನ್ನು ಟಿಕ್ ಮಾಡಿ). ಎಲ್ಲಕ್ಕೂ ಒಂದೇ ಪಾವತಿ.", "ಹೇಗೆ ಪಾವತಿಸುತ್ತೀರಿ ಆಯ್ಕೆಮಾಡಿ: UPI app, Bank transfer, From abroad, ಅಥವಾ Cash to an admin. ಪರಿಶೀಲಿಸಿ Yes, continue ಒತ್ತಿ.", "ತೋರಿಸಿದ ಮೊತ್ತವನ್ನೇ ಪಾವತಿಸಿ. ತಿಂಗಳುಗಳ ಟಿಪ್ಪಣಿ ತಾನಾಗಿ ತುಂಬುತ್ತದೆ (ಬ್ಯಾಂಕ್ ವರ್ಗಾವಣೆಗೆ ಅದನ್ನು ಕಾಪಿ ಮಾಡಿ).", "I've paid: add the screenshot ಒತ್ತಿ. ಅಡ್ಮಿನ್ ಪರಿಶೀಲಿಸುತ್ತಾರೆ; ಸೂಚನೆ ಮತ್ತು ರಸೀದಿ ಬರುತ್ತದೆ."],
    },
  },
  {
    id: "proof", role: "member", icon: "Upload", page: "/Challans", shot: "/guide/upload-proof.jpg",
    words: "proof screenshot receipt upload later not paid started finish",
    title: { en: "Add the screenshot later", ml: "സ്ക്രീൻഷോട്ട് പിന്നീട് ചേർക്കുക", kn: "ಸ್ಕ್ರೀನ್‌ಶಾಟ್ ನಂತರ ಸೇರಿಸಿ" },
    steps: {
      en: ["Open My payments. A payment you started but did not finish is waiting there.", "Tap Pay on that payment.", "Tap I've paid: add the screenshot and choose the screenshot (or photo of the cheque).", "Its steps show Sent ✓ → Being checked → Approved. You get a notification at each step."],
      ml: ["എന്റെ പണമടയ്ക്കലുകൾ തുറക്കുക. തുടങ്ങി പൂർത്തിയാക്കാത്ത പേയ്മെന്റ് അവിടെ കാണാം.", "ആ പേയ്മെന്റിൽ Pay തൊടുക.", "I've paid: add the screenshot തൊട്ട് സ്ക്രീൻഷോട്ട് (അല്ലെങ്കിൽ ചെക്കിന്റെ ഫോട്ടോ) തിരഞ്ഞെടുക്കുക.", "ഘട്ടങ്ങൾ കാണാം: Sent ✓ → Being checked → Approved. ഓരോ ഘട്ടത്തിലും അറിയിപ്പ് ലഭിക്കും."],
      kn: ["ನನ್ನ ಪಾವತಿಗಳು ತೆರೆಯಿರಿ. ಆರಂಭಿಸಿ ಮುಗಿಸದ ಪಾವತಿ ಅಲ್ಲಿ ಕಾಯುತ್ತಿರುತ್ತದೆ.", "ಆ ಪಾವತಿಯಲ್ಲಿ Pay ಒತ್ತಿ.", "I've paid: add the screenshot ಒತ್ತಿ ಸ್ಕ್ರೀನ್‌ಶಾಟ್ (ಅಥವಾ ಚೆಕ್ ಫೋಟೋ) ಆಯ್ಕೆಮಾಡಿ.", "ಹಂತಗಳು ಕಾಣುತ್ತವೆ: Sent ✓ → Being checked → Approved. ಪ್ರತಿ ಹಂತದಲ್ಲೂ ಸೂಚನೆ ಬರುತ್ತದೆ."],
    },
  },
  {
    id: "share", role: "member", icon: "Share2", page: null,
    words: "share screenshot gpay phonepe paytm bank app send android",
    title: { en: "Share the screenshot straight from GPay or the bank app", ml: "GPay-യിൽ നിന്നോ ബാങ്ക് ആപ്പിൽ നിന്നോ സ്ക്രീൻഷോട്ട് നേരിട്ട് പങ്കിടുക", kn: "GPay ಅಥವಾ ಬ್ಯಾಂಕ್ ಆ್ಯಪ್‌ನಿಂದ ಸ್ಕ್ರೀನ್‌ಶಾಟ್ ನೇರವಾಗಿ ಹಂಚಿಕೊಳ್ಳಿ"},
    steps: {
      en: ["Android, with the app installed on the phone: start the payment in our app first (Pay now).", "After paying, tap Share in GPay, PhonePe or the bank app and choose this app.", "Our app shows the payment you were paying. Check the amount and tap Yes, add it here.", "Nothing is sent until you tap Yes. Tap Cancel, don't add it if it is the wrong screenshot."],
      ml: ["ആൻഡ്രോയ്ഡിൽ, ആപ്പ് ഫോണിൽ ഇൻസ്റ്റാൾ ചെയ്തിട്ടുണ്ടെങ്കിൽ: ആദ്യം നമ്മുടെ ആപ്പിൽ പേയ്മെന്റ് തുടങ്ങുക (Pay now).", "പണമടച്ച ശേഷം GPay, PhonePe അല്ലെങ്കിൽ ബാങ്ക് ആപ്പിൽ Share തൊട്ട് ഈ ആപ്പ് തിരഞ്ഞെടുക്കുക.", "നിങ്ങൾ അടച്ചുകൊണ്ടിരുന്ന പേയ്മെന്റ് ആപ്പ് കാണിക്കും. തുക പരിശോധിച്ച് Yes, add it here തൊടുക.", "Yes തൊടുന്നതുവരെ ഒന്നും അയയ്ക്കില്ല. തെറ്റായ സ്ക്രീൻഷോട്ടാണെങ്കിൽ Cancel, don't add it തൊടുക."],
      kn: ["ಆಂಡ್ರಾಯ್ಡ್‌ನಲ್ಲಿ, ಆ್ಯಪ್ ಫೋನ್‌ನಲ್ಲಿ ಇನ್‌ಸ್ಟಾಲ್ ಆಗಿದ್ದರೆ: ಮೊದಲು ನಮ್ಮ ಆ್ಯಪ್‌ನಲ್ಲಿ ಪಾವತಿ ಆರಂಭಿಸಿ (Pay now).", "ಪಾವತಿಸಿದ ನಂತರ GPay, PhonePe ಅಥವಾ ಬ್ಯಾಂಕ್ ಆ್ಯಪ್‌ನಲ್ಲಿ Share ಒತ್ತಿ ಈ ಆ್ಯಪ್ ಆಯ್ಕೆಮಾಡಿ.", "ನೀವು ಪಾವತಿಸುತ್ತಿದ್ದ ಪಾವತಿಯನ್ನು ಆ್ಯಪ್ ತೋರಿಸುತ್ತದೆ. ಮೊತ್ತ ಪರಿಶೀಲಿಸಿ Yes, add it here ಒತ್ತಿ.", "Yes ಒತ್ತುವವರೆಗೆ ಏನೂ ಕಳುಹಿಸುವುದಿಲ್ಲ. ತಪ್ಪು ಸ್ಕ್ರೀನ್‌ಶಾಟ್ ಆದರೆ Cancel, don't add it ಒತ್ತಿ."],
    },
  },
  {
    id: "ahead", role: "member", icon: "CalendarPlus", page: "/Challans?pay=1",
    words: "advance ahead future months year",
    title: { en: "Pay months in advance", ml: "മുൻകൂറായി മാസങ്ങൾ അടയ്ക്കുക", kn: "ಮುಂಗಡವಾಗಿ ತಿಂಗಳುಗಳನ್ನು ಪಾವತಿಸಿ" },
    steps: {
      en: ["On the home screen tap Pay now (or Pay ahead or donate when all is paid).", "Choose Monthly fee. Months after this one are marked ahead.", "Tick the months you want. They are saved as one payment with one screenshot.", "Pay as usual and add the screenshot."],
      ml: ["ഹോം സ്ക്രീനിൽ Pay now തൊടുക (എല്ലാം അടച്ചെങ്കിൽ Pay ahead or donate).", "Monthly fee തിരഞ്ഞെടുക്കുക. ഈ മാസത്തിനു ശേഷമുള്ളവ ahead എന്ന് കാണാം.", "വേണ്ട മാസങ്ങൾ ടിക്ക് ചെയ്യുക. ഒരു സ്ക്രീൻഷോട്ടോടെ ഒരൊറ്റ പേയ്മെന്റായി സേവ് ചെയ്യും.", "സാധാരണ പോലെ അടച്ച് സ്ക്രീൻഷോട്ട് ചേർക്കുക."],
      kn: ["ಹೋಮ್ ಸ್ಕ್ರೀನ್‌ನಲ್ಲಿ Pay now ಒತ್ತಿ (ಎಲ್ಲ ಪಾವತಿಯಾಗಿದ್ದರೆ Pay ahead or donate).", "Monthly fee ಆಯ್ಕೆಮಾಡಿ. ಈ ತಿಂಗಳ ನಂತರದವುಗಳಿಗೆ ahead ಎಂದು ಗುರುತು ಇರುತ್ತದೆ.", "ಬೇಕಾದ ತಿಂಗಳುಗಳನ್ನು ಟಿಕ್ ಮಾಡಿ. ಒಂದೇ ಸ್ಕ್ರೀನ್‌ಶಾಟ್‌ನೊಂದಿಗೆ ಒಂದು ಪಾವತಿಯಾಗಿ ಉಳಿಸಲಾಗುತ್ತದೆ.", "ಎಂದಿನಂತೆ ಪಾವತಿಸಿ ಸ್ಕ್ರೀನ್‌ಶಾಟ್ ಸೇರಿಸಿ."],
    },
  },
  {
    id: "bank", role: "member", icon: "Landmark", page: "/BankDetails",
    words: "bank account ifsc upi qr where send neft imps rtgs abroad nri exchange al ansari lulu",
    title: { en: "Pay by bank transfer or from abroad", ml: "ബാങ്ക് ട്രാൻസ്ഫർ വഴിയോ വിദേശത്തുനിന്നോ അടയ്ക്കുക", kn: "ಬ್ಯಾಂಕ್ ವರ್ಗಾವಣೆ ಅಥವಾ ವಿದೇಶದಿಂದ ಪಾವತಿಸಿ" },
    steps: {
      en: ["Start with Pay now and choose Bank transfer, or From abroad (NRI transfer, exchange house).", "Copy the account name, number and bank shown. Pay only to this account.", "Copy the note under Write this in remarks into the remarks box, so the committee knows which months it is for.", "Add the screenshot or the exchange house receipt. The reference number helps but is not required."],
      ml: ["Pay now തൊട്ട് Bank transfer, അല്ലെങ്കിൽ From abroad (NRI ട്രാൻസ്ഫർ, എക്സ്ചേഞ്ച് ഹൗസ്) തിരഞ്ഞെടുക്കുക.", "കാണിക്കുന്ന അക്കൗണ്ട് പേര്, നമ്പർ, ബാങ്ക് കോപ്പി ചെയ്യുക. ഈ അക്കൗണ്ടിലേക്ക് മാത്രം അടയ്ക്കുക.", "Write this in remarks എന്നതിന് താഴെയുള്ള കുറിപ്പ് റിമാർക്സിൽ ചേർക്കുക; ഏത് മാസങ്ങൾക്കാണെന്ന് കമ്മിറ്റിക്ക് മനസ്സിലാകും.", "സ്ക്രീൻഷോട്ടോ എക്സ്ചേഞ്ച് ഹൗസ് രസീതോ ചേർക്കുക. റഫറൻസ് നമ്പർ സഹായിക്കും, പക്ഷേ നിർബന്ധമില്ല."],
      kn: ["Pay now ಒತ್ತಿ Bank transfer, ಅಥವಾ From abroad (NRI ವರ್ಗಾವಣೆ, ಎಕ್ಸ್‌ಚೇಂಜ್ ಹೌಸ್) ಆಯ್ಕೆಮಾಡಿ.", "ತೋರಿಸಿದ ಖಾತೆ ಹೆಸರು, ಸಂಖ್ಯೆ ಮತ್ತು ಬ್ಯಾಂಕ್ ಕಾಪಿ ಮಾಡಿ. ಈ ಖಾತೆಗೆ ಮಾತ್ರ ಪಾವತಿಸಿ.", "Write this in remarks ಕೆಳಗಿನ ಟಿಪ್ಪಣಿಯನ್ನು ರಿಮಾರ್ಕ್ಸ್‌ನಲ್ಲಿ ಹಾಕಿ; ಯಾವ ತಿಂಗಳುಗಳಿಗೆ ಎಂದು ಸಮಿತಿಗೆ ತಿಳಿಯುತ್ತದೆ.", "ಸ್ಕ್ರೀನ್‌ಶಾಟ್ ಅಥವಾ ಎಕ್ಸ್‌ಚೇಂಜ್ ಹೌಸ್ ರಸೀದಿ ಸೇರಿಸಿ. ರೆಫರೆನ್ಸ್ ಸಂಖ್ಯೆ ಸಹಾಯಕ, ಕಡ್ಡಾಯವಲ್ಲ."],
    },
  },
  {
    id: "not-accepted", role: "member", icon: "AlertCircle", page: "/Challans",
    words: "rejected not accepted fix moved back checking again reason history corrected receipt",
    title: { en: "A payment was not accepted, or is being checked again", ml: "പേയ്മെന്റ് സ്വീകരിച്ചില്ല, അല്ലെങ്കിൽ വീണ്ടും പരിശോധിക്കുന്നു", kn: "ಪಾವತಿ ಸ್ವೀಕರಿಸಲಿಲ್ಲ, ಅಥವಾ ಮತ್ತೆ ಪರಿಶೀಲಿಸಲಾಗುತ್ತಿದೆ" },
    steps: {
      en: ["Not accepted: the home screen says so. Tap Fix it to read the committee's reason.", "Add a new, clear screenshot (or pay again if the money did not arrive).", "The committee is checking this payment again: an admin found something to correct, e.g. the date. You don't need to do anything unless they ask.", "Tap History on a payment to see every step. After a correction you get a receipt marked CORRECTED."],
      ml: ["സ്വീകരിച്ചില്ലെങ്കിൽ ഹോം സ്ക്രീനിൽ കാണിക്കും. കമ്മിറ്റിയുടെ കാരണം വായിക്കാൻ Fix it തൊടുക.", "പുതിയ, വ്യക്തമായ സ്ക്രീൻഷോട്ട് ചേർക്കുക (പണം എത്തിയില്ലെങ്കിൽ വീണ്ടും അടയ്ക്കുക).", "\"കമ്മിറ്റി ഈ പേയ്മെന്റ് വീണ്ടും പരിശോധിക്കുന്നു\" എന്നാൽ ഒരു അഡ്മിൻ എന്തോ തിരുത്തുന്നു (ഉദാ: തീയതി). അവർ ചോദിച്ചില്ലെങ്കിൽ നിങ്ങൾ ഒന്നും ചെയ്യേണ്ട.", "ഓരോ ഘട്ടവും കാണാൻ പേയ്മെന്റിൽ History തൊടുക. തിരുത്തലിന് ശേഷം CORRECTED എന്ന രസീത് ലഭിക്കും."],
      kn: ["ಸ್ವೀಕರಿಸದಿದ್ದರೆ ಹೋಮ್ ಸ್ಕ್ರೀನ್ ತಿಳಿಸುತ್ತದೆ. ಸಮಿತಿಯ ಕಾರಣ ಓದಲು Fix it ಒತ್ತಿ.", "ಹೊಸ, ಸ್ಪಷ್ಟ ಸ್ಕ್ರೀನ್‌ಶಾಟ್ ಸೇರಿಸಿ (ಹಣ ತಲುಪದಿದ್ದರೆ ಮತ್ತೆ ಪಾವತಿಸಿ).", "\"ಸಮಿತಿ ಈ ಪಾವತಿಯನ್ನು ಮತ್ತೆ ಪರಿಶೀಲಿಸುತ್ತಿದೆ\" ಎಂದರೆ ಅಡ್ಮಿನ್ ಏನನ್ನೋ ಸರಿಪಡಿಸುತ್ತಿದ್ದಾರೆ (ಉದಾ: ದಿನಾಂಕ). ಅವರು ಕೇಳದಿದ್ದರೆ ನೀವು ಏನೂ ಮಾಡಬೇಕಿಲ್ಲ.", "ಪ್ರತಿ ಹಂತ ನೋಡಲು ಪಾವತಿಯಲ್ಲಿ History ಒತ್ತಿ. ಸರಿಪಡಿಸಿದ ನಂತರ CORRECTED ಎಂಬ ರಸೀದಿ ಬರುತ್ತದೆ."],
    },
  },
  {
    id: "donate", role: "member", icon: "Heart", page: "/Campaigns",
    words: "donate campaign donation give",
    title: { en: "Donate to a campaign", ml: "ക്യാമ്പെയ്‌നിലേക്ക് സംഭാവന ചെയ്യുക", kn: "ಅಭಿಯಾನಕ್ಕೆ ದೇಣಿಗೆ ನೀಡಿ" },
    steps: {
      en: ["Open Campaigns (or Community) and tap Donate now on the campaign.", "Type the amount (at least the minimum shown).", "Choose how you will pay, check it and tap Yes, continue.", "Pay, then tap I've paid: add the screenshot."],
      ml: ["ക്യാമ്പെയ്‌നുകൾ (അല്ലെങ്കിൽ കമ്മ്യൂണിറ്റി) തുറന്ന് ക്യാമ്പെയ്‌നിൽ Donate now തൊടുക.", "തുക ടൈപ്പ് ചെയ്യുക (കാണിക്കുന്ന കുറഞ്ഞ തുകയെങ്കിലും).", "എങ്ങനെ അടയ്ക്കുമെന്ന് തിരഞ്ഞെടുത്ത് പരിശോധിച്ച് Yes, continue തൊടുക.", "പണമടച്ച് I've paid: add the screenshot തൊടുക."],
      kn: ["ಅಭಿಯಾನಗಳು (ಅಥವಾ ಸಮುದಾಯ) ತೆರೆದು ಅಭಿಯಾನದಲ್ಲಿ Donate now ಒತ್ತಿ.", "ಮೊತ್ತ ಟೈಪ್ ಮಾಡಿ (ತೋರಿಸಿದ ಕನಿಷ್ಠ ಮೊತ್ತವಾದರೂ).", "ಹೇಗೆ ಪಾವತಿಸುತ್ತೀರಿ ಆಯ್ಕೆಮಾಡಿ, ಪರಿಶೀಲಿಸಿ Yes, continue ಒತ್ತಿ.", "ಪಾವತಿಸಿ, ನಂತರ I've paid: add the screenshot ಒತ್ತಿ."],
    },
  },
  {
    id: "my-statement", role: "member", icon: "FileText", page: "/MyStatement",
    words: "statement year paid owed pdf share whatsapp download",
    title: { en: "See or share my statement", ml: "എന്റെ സ്റ്റേറ്റ്മെന്റ് കാണുക / പങ്കിടുക", kn: "ನನ್ನ ಸ್ಟೇಟ್‌ಮೆಂಟ್ ನೋಡಿ / ಹಂಚಿಕೊಳ್ಳಿ" },
    steps: {
      en: ["Open My statement from the menu.", "Each month shows Paid, Being checked or Not paid yet, with the totals at the top.", "Tap Share or save statement: a PDF is made on your phone. Send it on WhatsApp or save it."],
      ml: ["മെനുവിൽ നിന്ന് എന്റെ സ്റ്റേറ്റ്മെന്റ് തുറക്കുക.", "ഓരോ മാസവും Paid, Being checked, Not paid yet എന്ന് കാണാം; ആകെ തുക മുകളിൽ.", "Share or save statement തൊടുക: ഫോണിൽ ഒരു PDF ഉണ്ടാകും. വാട്സ്ആപ്പിൽ അയയ്ക്കുകയോ സൂക്ഷിക്കുകയോ ചെയ്യാം."],
      kn: ["ಮೆನುವಿನಿಂದ ನನ್ನ ಸ್ಟೇಟ್‌ಮೆಂಟ್ ತೆರೆಯಿರಿ.", "ಪ್ರತಿ ತಿಂಗಳು Paid, Being checked ಅಥವಾ Not paid yet ಎಂದು ತೋರಿಸುತ್ತದೆ; ಒಟ್ಟು ಮೇಲೆ.", "Share or save statement ಒತ್ತಿ: ಫೋನ್‌ನಲ್ಲೇ PDF ತಯಾರಾಗುತ್ತದೆ. ವಾಟ್ಸಾಪ್‌ನಲ್ಲಿ ಕಳುಹಿಸಿ ಅಥವಾ ಉಳಿಸಿ."],
    },
  },
  {
    id: "community", role: "member", icon: "Users", page: "/Community",
    words: "community where money went fund use spent balance passbook campaign transparency",
    title: { en: "See where the money went", ml: "പണം എവിടെ ചെലവായി എന്ന് കാണുക", kn: "ಹಣ ಎಲ್ಲಿಗೆ ಹೋಯಿತು ನೋಡಿ" },
    steps: {
      en: ["Open Community from the menu.", "Where your money went: every use of the group's money, approved by the committee. Not accepted ones are crossed out with the reason.", "Group passbook: money in and spent each month and the balance. Tap Download group statement for a PDF.", "Campaigns: how much each has raised, with a Donate button."],
      ml: ["മെനുവിൽ നിന്ന് കമ്മ്യൂണിറ്റി തുറക്കുക.", "നിങ്ങളുടെ പണം എവിടെ പോയി: കമ്മിറ്റി അംഗീകരിച്ച ഓരോ ചെലവും. സ്വീകരിക്കാത്തവ കാരണത്തോടെ വെട്ടിക്കാണിക്കും.", "കൂട്ടായ്മയുടെ പാസ്ബുക്ക്: ഓരോ മാസത്തെയും വരവ്, ചെലവ്, ബാക്കി. PDF-ന് Download group statement തൊടുക.", "ക്യാമ്പെയ്‌നുകൾ: ഓരോന്നിനും എത്ര ലഭിച്ചു, Donate ബട്ടണോടെ."],
      kn: ["ಮೆನುವಿನಿಂದ ಸಮುದಾಯ ತೆರೆಯಿರಿ.", "ನಿಮ್ಮ ಹಣ ಎಲ್ಲಿಗೆ ಹೋಯಿತು: ಸಮಿತಿ ಅನುಮೋದಿಸಿದ ಪ್ರತಿಯೊಂದು ಖರ್ಚು. ಸ್ವೀಕರಿಸದವುಗಳನ್ನು ಕಾರಣದೊಂದಿಗೆ ಕಾಟು ಹಾಕಲಾಗಿದೆ.", "ಗುಂಪಿನ ಪಾಸ್‌ಬುಕ್: ಪ್ರತಿ ತಿಂಗಳ ಬಂದ ಹಣ, ಖರ್ಚು ಮತ್ತು ಬಾಕಿ. PDF ಗೆ Download group statement ಒತ್ತಿ.", "ಅಭಿಯಾನಗಳು: ಪ್ರತಿಯೊಂದಕ್ಕೂ ಎಷ್ಟು ಸಂಗ್ರಹವಾಗಿದೆ, Donate ಬಟನ್‌ನೊಂದಿಗೆ."],
    },
  },
  {
    id: "fingerprint", role: "member", icon: "Fingerprint", page: "/Profile",
    words: "fingerprint face passkey sign in login faster password stay signed in",
    title: { en: "Sign in with my fingerprint", ml: "വിരലടയാളം ഉപയോഗിച്ച് സൈൻ ഇൻ ചെയ്യുക", kn: "ಬೆರಳಚ್ಚಿನಿಂದ ಸೈನ್ ಇನ್ ಮಾಡಿ" },
    steps: {
      en: ["Open Profile and find Signing in.", "Tap Turn on for this phone and touch the fingerprint (or use face / screen lock).", "Next time, tap Sign in with fingerprint on the sign-in page. Your fingerprint never leaves your phone.", "Stay signed in on this phone is ticked by default, so you rarely need to sign in."],
      ml: ["പ്രൊഫൈൽ തുറന്ന് Signing in കണ്ടെത്തുക.", "Turn on for this phone തൊട്ട് വിരലടയാളം നൽകുക (അല്ലെങ്കിൽ മുഖം / സ്ക്രീൻ ലോക്ക്).", "അടുത്ത തവണ സൈൻ ഇൻ പേജിൽ Sign in with fingerprint തൊടുക. നിങ്ങളുടെ വിരലടയാളം ഫോണിൽ നിന്ന് പുറത്തുപോകില്ല.", "Stay signed in on this phone സ്ഥിരമായി ടിക്ക് ചെയ്തിരിക്കും, അതിനാൽ വീണ്ടും വീണ്ടും സൈൻ ഇൻ ചെയ്യേണ്ട."],
      kn: ["ಪ್ರೊಫೈಲ್ ತೆರೆದು Signing in ಹುಡುಕಿ.", "Turn on for this phone ಒತ್ತಿ ಬೆರಳಚ್ಚು ನೀಡಿ (ಅಥವಾ ಮುಖ / ಸ್ಕ್ರೀನ್ ಲಾಕ್).", "ಮುಂದಿನ ಬಾರಿ ಸೈನ್ ಇನ್ ಪುಟದಲ್ಲಿ Sign in with fingerprint ಒತ್ತಿ. ನಿಮ್ಮ ಬೆರಳಚ್ಚು ಫೋನ್ ಬಿಟ್ಟು ಹೋಗುವುದಿಲ್ಲ.", "Stay signed in on this phone ಮೊದಲೇ ಟಿಕ್ ಆಗಿರುತ್ತದೆ, ಆದ್ದರಿಂದ ಆಗಾಗ ಸೈನ್ ಇನ್ ಬೇಕಾಗುವುದಿಲ್ಲ."],
    },
  },
  {
    id: "language", role: "member", icon: "Languages", page: "/Profile",
    words: "language malayalam kannada english text size bigger font",
    title: { en: "Change language or text size", ml: "ഭാഷയോ അക്ഷര വലുപ്പമോ മാറ്റുക", kn: "ಭಾಷೆ ಅಥವಾ ಅಕ್ಷರ ಗಾತ್ರ ಬದಲಿಸಿ" },
    steps: {
      en: ["Open Profile.", "Under Language tap English, മലയാളം or ಕನ್ನಡ. The sign-in page has the same buttons.", "Under Text size tap A, A+ or A++ for bigger letters."],
      ml: ["പ്രൊഫൈൽ തുറക്കുക.", "Language-ൽ English, മലയാളം അല്ലെങ്കിൽ ಕನ್ನಡ തൊടുക. സൈൻ ഇൻ പേജിലും ഇതേ ബട്ടണുകളുണ്ട്.", "വലിയ അക്ഷരങ്ങൾക്ക് Text size-ൽ A, A+ അല്ലെങ്കിൽ A++ തൊടുക."],
      kn: ["ಪ್ರೊಫೈಲ್ ತೆರೆಯಿರಿ.", "Language ನಲ್ಲಿ English, മലയാളം ಅಥವಾ ಕನ್ನಡ ಒತ್ತಿ. ಸೈನ್ ಇನ್ ಪುಟದಲ್ಲೂ ಇದೇ ಬಟನ್‌ಗಳಿವೆ.", "ದೊಡ್ಡ ಅಕ್ಷರಗಳಿಗೆ Text size ನಲ್ಲಿ A, A+ ಅಥವಾ A++ ಒತ್ತಿ."],
    },
  },
  {
    id: "photo", role: "member", icon: "Camera", page: "/Profile?photo=1", shot: "/guide/profile.jpg",
    words: "photo picture avatar profile image",
    title: { en: "Add or change my photo", ml: "എന്റെ ഫോട്ടോ ചേർക്കുക / മാറ്റുക", kn: "ನನ್ನ ಫೋಟೋ ಸೇರಿಸಿ / ಬದಲಿಸಿ" },
    steps: {
      en: ["Tap your round photo (or initials) at the top right, then Add your photo.", "Choose a clear photo of your face and fit it in the circle.", "Tap Save. It changes straight away, or, if your committee checks photos, after an admin approves it."],
      ml: ["മുകളിൽ വലതുവശത്തെ നിങ്ങളുടെ ഫോട്ടോ (അല്ലെങ്കിൽ ഇനീഷ്യലുകൾ) തൊട്ട് Add your photo തൊടുക.", "മുഖം വ്യക്തമായ ഫോട്ടോ തിരഞ്ഞെടുത്ത് വൃത്തത്തിൽ ഒതുക്കുക.", "Save തൊടുക. ഉടനെ മാറും; കമ്മിറ്റി ഫോട്ടോ പരിശോധിക്കുന്നുണ്ടെങ്കിൽ അഡ്മിൻ അംഗീകരിച്ച ശേഷം."],
      kn: ["ಮೇಲಿನ ಬಲಭಾಗದ ನಿಮ್ಮ ಫೋಟೋ (ಅಥವಾ ಅಕ್ಷರಗಳು) ಒತ್ತಿ, ನಂತರ Add your photo ಒತ್ತಿ.", "ಮುಖ ಸ್ಪಷ್ಟವಾಗಿರುವ ಫೋಟೋ ಆಯ್ಕೆಮಾಡಿ ವೃತ್ತದಲ್ಲಿ ಹೊಂದಿಸಿ.", "Save ಒತ್ತಿ. ತಕ್ಷಣ ಬದಲಾಗುತ್ತದೆ; ಸಮಿತಿ ಫೋಟೋ ಪರಿಶೀಲಿಸುತ್ತಿದ್ದರೆ ಅಡ್ಮಿನ್ ಅನುಮೋದಿಸಿದ ನಂತರ."],
    },
  },
  {
    id: "details", role: "member", icon: "UserPen", page: "/Profile",
    words: "phone email name address change details city country",
    title: { en: "Change my phone or details", ml: "ഫോൺ / വിവരങ്ങൾ മാറ്റുക", kn: "ಫೋನ್ / ವಿವರ ಬದಲಿಸಿ" },
    steps: {
      en: ["Open Profile.", "Tap the detail you want to change (phone, email…).", "Type the new value and tap Send for approval.", "Where you live (country and city) changes straight away."],
      ml: ["പ്രൊഫൈൽ തുറക്കുക.", "മാറ്റേണ്ട വിവരം തൊടുക (ഫോൺ, ഇമെയിൽ…).", "പുതിയത് ടൈപ്പ് ചെയ്ത് Send for approval തൊടുക.", "താമസം (രാജ്യം, നഗരം) ഉടൻ മാറും."],
      kn: ["ಪ್ರೊಫೈಲ್ ತೆರೆಯಿರಿ.", "ಬದಲಿಸಬೇಕಾದ ವಿವರ ಒತ್ತಿ (ಫೋನ್, ಇಮೇಲ್…).", "ಹೊಸದನ್ನು ಟೈಪ್ ಮಾಡಿ Send for approval ಒತ್ತಿ.", "ವಾಸ (ದೇಶ, ನಗರ) ತಕ್ಷಣ ಬದಲಾಗುತ್ತದೆ."],
    },
  },
  {
    id: "notifications", role: "member", icon: "Bell", page: "/Notifications",
    words: "notification alert push phone turn on",
    title: { en: "Get notifications on my phone", ml: "ഫോണിൽ അറിയിപ്പുകൾ ലഭിക്കാൻ", kn: "ಫೋನ್‌ನಲ್ಲಿ ಸೂಚನೆಗಳನ್ನು ಪಡೆಯಿರಿ" },
    steps: {
      en: ["Open Notifications. If they are off on this phone, a banner shows a big Turn on button.", "Tap Turn on and allow it. On iPhone, install the app first (tap How?).", "Tap a notification to open its page. Mark all read clears the list."],
      ml: ["അറിയിപ്പുകൾ തുറക്കുക. ഈ ഫോണിൽ ഓഫാണെങ്കിൽ വലിയ Turn on ബട്ടൺ കാണാം.", "Turn on തൊട്ട് അനുവദിക്കുക. ഐഫോണിൽ ആദ്യം ആപ്പ് ഇൻസ്റ്റാൾ ചെയ്യുക (How? തൊടുക).", "അറിയിപ്പ് തൊട്ടാൽ അതിന്റെ പേജ് തുറക്കും. Mark all read എല്ലാം വായിച്ചതായി മാറ്റും."],
      kn: ["ಸೂಚನೆಗಳು ತೆರೆಯಿರಿ. ಈ ಫೋನ್‌ನಲ್ಲಿ ಆಫ್ ಆಗಿದ್ದರೆ ದೊಡ್ಡ Turn on ಬಟನ್ ಕಾಣುತ್ತದೆ.", "Turn on ಒತ್ತಿ ಅನುಮತಿಸಿ. ಐಫೋನ್‌ನಲ್ಲಿ ಮೊದಲು ಆ್ಯಪ್ ಇನ್‌ಸ್ಟಾಲ್ ಮಾಡಿ (How? ಒತ್ತಿ).", "ಸೂಚನೆ ಒತ್ತಿದರೆ ಅದರ ಪುಟ ತೆರೆಯುತ್ತದೆ. Mark all read ಎಲ್ಲವನ್ನೂ ಓದಿದಂತೆ ಮಾಡುತ್ತದೆ."],
    },
  },
  {
    id: "forgot", role: "member", icon: "KeyRound", page: "/ForgotPassword", shot: "/guide/forgot-password.jpg",
    words: "forgot password reset login cannot sign in",
    title: { en: "I forgot my password", ml: "പാസ്‌വേഡ് മറന്നു", kn: "ಪಾಸ್‌ವರ್ಡ್ ಮರೆತಿದ್ದೇನೆ" },
    steps: {
      en: ["On the sign-in page tap Forgot password?", "Choose your country and type your phone number.", "Wait for a WhatsApp message from an admin and tap the link.", "Choose a new password (tap Suggest a password if you like)."],
      ml: ["സൈൻ ഇൻ പേജിൽ Forgot password? തൊടുക.", "രാജ്യം തിരഞ്ഞെടുത്ത് ഫോൺ നമ്പർ ടൈപ്പ് ചെയ്യുക.", "അഡ്മിനിൽ നിന്നുള്ള വാട്ട്സ്ആപ്പ് സന്ദേശത്തിലെ ലിങ്ക് തൊടുക.", "പുതിയ പാസ്‌വേഡ് തിരഞ്ഞെടുക്കുക (വേണമെങ്കിൽ Suggest a password തൊടുക)."],
      kn: ["ಸೈನ್ ಇನ್ ಪುಟದಲ್ಲಿ Forgot password? ಒತ್ತಿ.", "ದೇಶ ಆಯ್ಕೆಮಾಡಿ ಫೋನ್ ಸಂಖ್ಯೆ ಟೈಪ್ ಮಾಡಿ.", "ಅಡ್ಮಿನ್‌ರಿಂದ ಬರುವ ವಾಟ್ಸಾಪ್ ಸಂದೇಶದ ಲಿಂಕ್ ಒತ್ತಿ.", "ಹೊಸ ಪಾಸ್‌ವರ್ಡ್ ಆಯ್ಕೆಮಾಡಿ (ಬೇಕಾದರೆ Suggest a password ಒತ್ತಿ)."],
    },
  },
  {
    id: "install", role: "member", icon: "Smartphone", page: null,
    words: "install app home screen download",
    title: { en: "Put the app on my phone", ml: "ആപ്പ് ഫോണിൽ ചേർക്കുക", kn: "ಆಪ್ ಅನ್ನು ಫೋನ್‌ಗೆ ಸೇರಿಸಿ" },
    steps: {
      en: ["Tap the download icon at the top (Install app).", "Android: tap Install. iPhone: tap Share, then Add to Home Screen.", "Open it from your home screen like any app."],
      ml: ["മുകളിലെ ഡൗൺലോഡ് ഐക്കൺ (Install app) തൊടുക.", "ആൻഡ്രോയിഡ്: Install തൊടുക. ഐഫോൺ: Share തൊട്ട് Add to Home Screen.", "മറ്റ് ആപ്പുകൾ പോലെ ഹോം സ്ക്രീനിൽ നിന്ന് തുറക്കുക."],
      kn: ["ಮೇಲಿನ ಡೌನ್‌ಲೋಡ್ ಐಕಾನ್ (Install app) ಒತ್ತಿ.", "ಆಂಡ್ರಾಯ್ಡ್: Install ಒತ್ತಿ. ಐಫೋನ್: Share ಒತ್ತಿ, ನಂತರ Add to Home Screen.", "ಇತರ ಆಪ್‌ಗಳಂತೆ ಹೋಮ್ ಸ್ಕ್ರೀನ್‌ನಿಂದ ತೆರೆಯಿರಿ."],
    },
  },
  {
    id: "relief", role: "member", icon: "HandHeart", page: "/Relief", shot: "/guide/relief.jpg",
    words: "relief fund help death illness retirement eligible",
    title: { en: "Relief fund: am I eligible?", ml: "സഹായ നിധി: എനിക്ക് അർഹതയുണ്ടോ?", kn: "ಪರಿಹಾರ ನಿಧಿ: ನಾನು ಅರ್ಹನೇ?" },
    steps: {
      en: ["Open Relief Fund from the menu.", "Am I eligible? shows each rule with ✓ or ✕.", "To apply, give a written application to a GCC admin."],
      ml: ["മെനുവിൽ നിന്ന് സഹായ നിധി തുറക്കുക.", "എനിക്ക് അർഹതയുണ്ടോ? എന്നതിൽ ഓരോ നിബന്ധനയും ✓ / ✕ ആയി കാണാം.", "അപേക്ഷിക്കാൻ രേഖാമൂലമുള്ള അപേക്ഷ ഒരു ജിസിസി അഡ്മിന് നൽകുക."],
      kn: ["ಮೆನುವಿನಿಂದ ಪರಿಹಾರ ನಿಧಿ ತೆರೆಯಿರಿ.", "ನಾನು ಅರ್ಹನೇ? ನಲ್ಲಿ ಪ್ರತಿ ನಿಯಮ ✓ / ✕ ಆಗಿ ಕಾಣುತ್ತದೆ.", "ಅರ್ಜಿ ಸಲ್ಲಿಸಲು ಲಿಖಿತ ಅರ್ಜಿಯನ್ನು ಜಿಸಿಸಿ ಅಡ್ಮಿನ್‌ಗೆ ನೀಡಿ."],
    },
  },
  {
    id: "request", role: "member", icon: "MessageSquare", page: "/Requests",
    words: "request complaint help question suggestion",
    title: { en: "Ask for help or send a request", ml: "സഹായം ചോദിക്കുക / അപേക്ഷ അയയ്ക്കുക", kn: "ಸಹಾಯ ಕೇಳಿ / ವಿನಂತಿ ಕಳುಹಿಸಿ" },
    steps: {
      en: ["Open Profile and tap Help.", "Choose the kind (question, complaint, suggestion) and type your message.", "See the answer under My requests (Open and Done tabs)."],
      ml: ["പ്രൊഫൈൽ തുറന്ന് Help തൊടുക.", "തരം തിരഞ്ഞെടുത്ത് (ചോദ്യം, പരാതി, നിർദ്ദേശം) സന്ദേശം ടൈപ്പ് ചെയ്യുക.", "മറുപടി My requests-ൽ കാണാം (Open, Done ടാബുകൾ)."],
      kn: ["ಪ್ರೊಫೈಲ್ ತೆರೆದು Help ಒತ್ತಿ.", "ವಿಧ ಆಯ್ಕೆಮಾಡಿ (ಪ್ರಶ್ನೆ, ದೂರು, ಸಲಹೆ) ಸಂದೇಶ ಟೈಪ್ ಮಾಡಿ.", "ಉತ್ತರ My requests ನಲ್ಲಿ ಕಾಣುತ್ತದೆ (Open, Done ಟ್ಯಾಬ್‌ಗಳು)."],
    },
  },

  // ── Admins ────────────────────────────────────────────────────────────────
  {
    id: "approve", role: "admin", icon: "BadgeCheck", page: "/Review",
    words: "approve reject check payment proof screenshot pending verify undo skip",
    title: { en: "Check payments (approve or reject)", ml: "പേയ്മെന്റുകൾ പരിശോധിക്കുക (അംഗീകരിക്കുക / നിരസിക്കുക)", kn: "ಪಾವತಿಗಳನ್ನು ಪರಿಶೀಲಿಸಿ (ಅನುಮೋದಿಸಿ / ತಿರಸ್ಕರಿಸಿ)" },
    steps: {
      en: ["Open Admin area → Check payments. One payment at a time, oldest first, screenshot big.", "Check the money is in the bank. Tap Approve. No reference number? Tap how you checked (bank statement, bank app, SMS…).", "Or tap Reject and pick a reason; the member reads it. Skip leaves it for later.", "Changed your mind? Tap Undo within 6 seconds.", "You cannot approve a payment you made, entered, collected or moved back; it waits for another admin."],
      ml: ["അഡ്മിൻ ഏരിയ → Check payments തുറക്കുക. ഓരോന്നായി, പഴയത് ആദ്യം, സ്ക്രീൻഷോട്ട് വലുതായി.", "പണം ബാങ്കിൽ എത്തിയോ എന്ന് നോക്കി Approve തൊടുക. റഫറൻസ് നമ്പർ ഇല്ലെങ്കിൽ എങ്ങനെ പരിശോധിച്ചു എന്ന് തൊടുക (ബാങ്ക് സ്റ്റേറ്റ്മെന്റ്, ബാങ്ക് ആപ്പ്, SMS…).", "അല്ലെങ്കിൽ Reject തൊട്ട് കാരണം തിരഞ്ഞെടുക്കുക; അംഗം അത് വായിക്കും. Skip പിന്നീടത്തേക്ക് മാറ്റിവയ്ക്കും.", "മനസ്സ് മാറിയോ? 6 സെക്കൻഡിനുള്ളിൽ Undo തൊടുക.", "നിങ്ങൾ ഉണ്ടാക്കിയതോ ചേർത്തതോ വാങ്ങിയതോ തിരിച്ചയച്ചതോ ആയ പേയ്മെന്റ് നിങ്ങൾക്ക് അംഗീകരിക്കാനാവില്ല; മറ്റൊരു അഡ്മിൻ ചെയ്യും."],
      kn: ["ಅಡ್ಮಿನ್ ಪ್ರದೇಶ → Check payments ತೆರೆಯಿರಿ. ಒಂದೊಂದಾಗಿ, ಹಳೆಯದು ಮೊದಲು, ಸ್ಕ್ರೀನ್‌ಶಾಟ್ ದೊಡ್ಡದಾಗಿ.", "ಹಣ ಬ್ಯಾಂಕ್‌ಗೆ ಬಂದಿದೆಯೇ ನೋಡಿ Approve ಒತ್ತಿ. ರೆಫರೆನ್ಸ್ ಸಂಖ್ಯೆ ಇಲ್ಲವೇ? ಹೇಗೆ ಪರಿಶೀಲಿಸಿದಿರಿ ಒತ್ತಿ (ಬ್ಯಾಂಕ್ ಸ್ಟೇಟ್‌ಮೆಂಟ್, ಬ್ಯಾಂಕ್ ಆ್ಯಪ್, SMS…).", "ಅಥವಾ Reject ಒತ್ತಿ ಕಾರಣ ಆಯ್ಕೆಮಾಡಿ; ಸದಸ್ಯರು ಅದನ್ನು ಓದುತ್ತಾರೆ. Skip ನಂತರಕ್ಕೆ ಬಿಡುತ್ತದೆ.", "ಮನಸ್ಸು ಬದಲಾಯಿತೇ? 6 ಸೆಕೆಂಡುಗಳಲ್ಲಿ Undo ಒತ್ತಿ.", "ನೀವು ಮಾಡಿದ, ನಮೂದಿಸಿದ, ಸಂಗ್ರಹಿಸಿದ ಅಥವಾ ಹಿಂದಕ್ಕೆ ಕಳುಹಿಸಿದ ಪಾವತಿಯನ್ನು ನೀವು ಅನುಮೋದಿಸಲಾಗದು; ಇನ್ನೊಬ್ಬ ಅಡ್ಮಿನ್ ಮಾಡುತ್ತಾರೆ."],
    },
  },
  {
    id: "record", role: "admin", icon: "HandCoins", page: "/Challans", shot: "/guide/money-received.jpg",
    words: "record money received cash collected admin entry upi bank cheque new payment",
    title: { en: "Record money a member gave or sent you", ml: "അംഗം തന്നതോ അയച്ചതോ ആയ പണം രേഖപ്പെടുത്തുക", kn: "ಸದಸ್ಯರು ಕೊಟ್ಟ ಅಥವಾ ಕಳುಹಿಸಿದ ಹಣ ದಾಖಲಿಸಿ" },
    steps: {
      en: ["Open Payments, tap New payment, then Another member's payment.", "Search the member (name, MEM-0012 or phone). Choose monthly fee or donation, then the months (several months become one payment).", "Did the member give the money to you? Yes, cash in my hand / No, they sent it (UPI, bank transfer, cheque…).", "For UPI, bank or cheque add the screenshot or cheque photo (required). The reference number is optional.", "Check the one-line summary and save. Another admin checks and approves it."],
      ml: ["പേയ്മെന്റുകൾ തുറന്ന് New payment, പിന്നെ Another member's payment തൊടുക.", "അംഗത്തെ തിരയുക (പേര്, MEM-0012 അല്ലെങ്കിൽ ഫോൺ). മാസവരിയോ സംഭാവനയോ, പിന്നെ മാസങ്ങൾ തിരഞ്ഞെടുക്കുക (പല മാസങ്ങൾ ഒരൊറ്റ പേയ്മെന്റാകും).", "പണം നിങ്ങളുടെ കയ്യിൽ തന്നോ? Yes, cash in my hand / No, they sent it (UPI, ബാങ്ക് ട്രാൻസ്ഫർ, ചെക്ക്…).", "UPI, ബാങ്ക്, ചെക്ക് എന്നിവയ്ക്ക് സ്ക്രീൻഷോട്ടോ ചെക്കിന്റെ ഫോട്ടോയോ നിർബന്ധം. റഫറൻസ് നമ്പർ ഐച്ഛികം.", "ഒറ്റവരി സംഗ്രഹം പരിശോധിച്ച് സേവ് ചെയ്യുക. മറ്റൊരു അഡ്മിൻ പരിശോധിച്ച് അംഗീകരിക്കും."],
      kn: ["ಪಾವತಿಗಳು ತೆರೆದು New payment, ನಂತರ Another member's payment ಒತ್ತಿ.", "ಸದಸ್ಯರನ್ನು ಹುಡುಕಿ (ಹೆಸರು, MEM-0012 ಅಥವಾ ಫೋನ್). ಮಾಸಿಕ ಶುಲ್ಕ ಅಥವಾ ದೇಣಿಗೆ, ನಂತರ ತಿಂಗಳುಗಳು ಆಯ್ಕೆಮಾಡಿ (ಹಲವು ತಿಂಗಳು ಒಂದೇ ಪಾವತಿ).", "ಹಣ ನಿಮ್ಮ ಕೈಗೆ ಕೊಟ್ಟರೇ? Yes, cash in my hand / No, they sent it (UPI, ಬ್ಯಾಂಕ್ ವರ್ಗಾವಣೆ, ಚೆಕ್…).", "UPI, ಬ್ಯಾಂಕ್ ಅಥವಾ ಚೆಕ್‌ಗೆ ಸ್ಕ್ರೀನ್‌ಶಾಟ್ ಅಥವಾ ಚೆಕ್ ಫೋಟೋ ಕಡ್ಡಾಯ. ರೆಫರೆನ್ಸ್ ಸಂಖ್ಯೆ ಐಚ್ಛಿಕ.", "ಒಂದು ಸಾಲಿನ ಸಾರಾಂಶ ಪರಿಶೀಲಿಸಿ ಉಳಿಸಿ. ಇನ್ನೊಬ್ಬ ಅಡ್ಮಿನ್ ಪರಿಶೀಲಿಸಿ ಅನುಮೋದಿಸುತ್ತಾರೆ."],
    },
  },
  {
    id: "own-payment", role: "admin", icon: "Wallet", page: "/Challans",
    words: "my own payment admin fee self donation pay myself",
    title: { en: "Pay my own fee (admins)", ml: "എന്റെ സ്വന്തം വരി അടയ്ക്കുക (അഡ്മിൻമാർ)", kn: "ನನ್ನ ಸ್ವಂತ ಶುಲ್ಕ ಪಾವತಿಸಿ (ಅಡ್ಮಿನ್‌ಗಳು)" },
    steps: {
      en: ["Open Payments, tap New payment, then My own payment.", "Choose My monthly fee or My donation to a campaign, then the months or the amount.", "Choose how you paid and add the screenshot. Cash? Give it to another admin; they record it for you.", "It goes to another admin to approve, like any member's payment."],
      ml: ["പേയ്മെന്റുകൾ തുറന്ന് New payment, പിന്നെ My own payment തൊടുക.", "My monthly fee അല്ലെങ്കിൽ My donation to a campaign, പിന്നെ മാസങ്ങളോ തുകയോ തിരഞ്ഞെടുക്കുക.", "എങ്ങനെ അടച്ചു എന്ന് തിരഞ്ഞെടുത്ത് സ്ക്രീൻഷോട്ട് ചേർക്കുക. പണമായാണെങ്കിൽ മറ്റൊരു അഡ്മിന് നൽകുക; അവർ രേഖപ്പെടുത്തും.", "ഏത് അംഗത്തിന്റേതും പോലെ മറ്റൊരു അഡ്മിൻ അംഗീകരിക്കും."],
      kn: ["ಪಾವತಿಗಳು ತೆರೆದು New payment, ನಂತರ My own payment ಒತ್ತಿ.", "My monthly fee ಅಥವಾ My donation to a campaign, ನಂತರ ತಿಂಗಳುಗಳು ಅಥವಾ ಮೊತ್ತ ಆಯ್ಕೆಮಾಡಿ.", "ಹೇಗೆ ಪಾವತಿಸಿದಿರಿ ಆಯ್ಕೆಮಾಡಿ ಸ್ಕ್ರೀನ್‌ಶಾಟ್ ಸೇರಿಸಿ. ನಗದು? ಇನ್ನೊಬ್ಬ ಅಡ್ಮಿನ್‌ಗೆ ಕೊಡಿ; ಅವರು ದಾಖಲಿಸುತ್ತಾರೆ.", "ಯಾವುದೇ ಸದಸ್ಯರ ಪಾವತಿಯಂತೆ ಇನ್ನೊಬ್ಬ ಅಡ್ಮಿನ್ ಅನುಮೋದಿಸುತ್ತಾರೆ."],
    },
  },
  {
    id: "move-back", role: "admin", icon: "RotateCcw", page: "/Challans",
    words: "move back revert correct approved wrong date amount proof history approve again",
    title: { en: "Correct an approved payment (move back)", ml: "അംഗീകരിച്ച പേയ്മെന്റ് തിരുത്തുക (തിരിച്ചയയ്ക്കുക)", kn: "ಅನುಮೋದಿತ ಪಾವತಿ ಸರಿಪಡಿಸಿ (ಹಿಂದಕ್ಕೆ ಕಳುಹಿಸಿ)" },
    steps: {
      en: ["Open Payments, open the payment's menu (⋮) and tap Move back for checking.", "Tap what is wrong (Wrong date, Proof problem, Wrong amount…) and write a short note.", "Fix it (change the date, add new proof…). The old values are kept in History.", "Another admin approves it again; whoever moved it back or changed it cannot. The member gets a CORRECTED receipt.", "Waiting ones are listed in Unfinished payments; admins are reminded after 7 days."],
      ml: ["പേയ്മെന്റുകൾ തുറന്ന് പേയ്മെന്റിന്റെ മെനു (⋮) തുറന്ന് Move back for checking തൊടുക.", "എന്താണ് തെറ്റ് എന്ന് തൊടുക (Wrong date, Proof problem, Wrong amount…), ചെറിയ കുറിപ്പ് എഴുതുക.", "തിരുത്തുക (തീയതി മാറ്റുക, പുതിയ തെളിവ് ചേർക്കുക…). പഴയ വിവരങ്ങൾ History-യിൽ സൂക്ഷിക്കും.", "മറ്റൊരു അഡ്മിൻ വീണ്ടും അംഗീകരിക്കും; തിരിച്ചയച്ചയാളോ മാറ്റിയയാളോ പറ്റില്ല. അംഗത്തിന് CORRECTED രസീത് ലഭിക്കും.", "കാത്തിരിക്കുന്നവ Unfinished payments-ൽ കാണാം; 7 ദിവസത്തിനു ശേഷം അഡ്മിൻമാരെ ഓർമ്മിപ്പിക്കും."],
      kn: ["ಪಾವತಿಗಳು ತೆರೆದು ಪಾವತಿಯ ಮೆನು (⋮) ತೆರೆದು Move back for checking ಒತ್ತಿ.", "ಏನು ತಪ್ಪು ಎಂದು ಒತ್ತಿ (Wrong date, Proof problem, Wrong amount…), ಚಿಕ್ಕ ಟಿಪ್ಪಣಿ ಬರೆಯಿರಿ.", "ಸರಿಪಡಿಸಿ (ದಿನಾಂಕ ಬದಲಿಸಿ, ಹೊಸ ಪುರಾವೆ ಸೇರಿಸಿ…). ಹಳೆಯ ಮಾಹಿತಿ History ಯಲ್ಲಿ ಉಳಿಯುತ್ತದೆ.", "ಇನ್ನೊಬ್ಬ ಅಡ್ಮಿನ್ ಮತ್ತೆ ಅನುಮೋದಿಸುತ್ತಾರೆ; ಹಿಂದಕ್ಕೆ ಕಳುಹಿಸಿದವರು ಅಥವಾ ಬದಲಿಸಿದವರು ಆಗದು. ಸದಸ್ಯರಿಗೆ CORRECTED ರಸೀದಿ ಬರುತ್ತದೆ.", "ಕಾಯುತ್ತಿರುವವು Unfinished payments ನಲ್ಲಿ ಇರುತ್ತವೆ; 7 ದಿನಗಳ ನಂತರ ಅಡ್ಮಿನ್‌ಗಳಿಗೆ ನೆನಪಿಸಲಾಗುತ್ತದೆ."],
    },
  },
  {
    id: "made-together", role: "admin", icon: "Layers", page: "/Challans",
    words: "undo mistake many separate challans one by one join cancel months together",
    title: { en: "Undo months made one by one by mistake", ml: "അബദ്ധത്തിൽ ഓരോന്നായി ഉണ്ടാക്കിയ മാസങ്ങൾ ശരിയാക്കുക", kn: "ತಪ್ಪಿ ಒಂದೊಂದಾಗಿ ಮಾಡಿದ ತಿಂಗಳುಗಳನ್ನು ಸರಿಪಡಿಸಿ" },
    steps: {
      en: ["Open Payments and open the menu (⋮) of any one of those payments.", "Tap Join the months made together into one payment: one payment number, one proof for all.", "Or tap Cancel all made together and write a reason (it is logged).", "This works only while nothing has been paid on them."],
      ml: ["പേയ്മെന്റുകൾ തുറന്ന് അവയിലൊന്നിന്റെ മെനു (⋮) തുറക്കുക.", "Join the months made together into one payment തൊടുക: ഒരു പേയ്മെന്റ് നമ്പർ, എല്ലാത്തിനും ഒരു തെളിവ്.", "അല്ലെങ്കിൽ Cancel all made together തൊട്ട് കാരണം എഴുതുക (രേഖപ്പെടുത്തും).", "അവയിൽ ഒന്നും അടച്ചിട്ടില്ലെങ്കിൽ മാത്രമേ ഇത് പറ്റൂ."],
      kn: ["ಪಾವತಿಗಳು ತೆರೆದು ಅವುಗಳಲ್ಲಿ ಯಾವುದಾದರೂ ಒಂದರ ಮೆನು (⋮) ತೆರೆಯಿರಿ.", "Join the months made together into one payment ಒತ್ತಿ: ಒಂದು ಪಾವತಿ ಸಂಖ್ಯೆ, ಎಲ್ಲಕ್ಕೂ ಒಂದು ಪುರಾವೆ.", "ಅಥವಾ Cancel all made together ಒತ್ತಿ ಕಾರಣ ಬರೆಯಿರಿ (ದಾಖಲಾಗುತ್ತದೆ).", "ಅವುಗಳಲ್ಲಿ ಏನೂ ಪಾವತಿಯಾಗದಿದ್ದರೆ ಮಾತ್ರ ಇದು ಸಾಧ್ಯ."],
    },
  },
  {
    id: "remind", role: "admin", icon: "BellRing", page: "/AdminArea",
    words: "remind owe dues unpaid notification whatsapp everyone",
    title: { en: "Remind everyone who owes", ml: "അടയ്ക്കാനുള്ള എല്ലാവരെയും ഓർമ്മിപ്പിക്കുക", kn: "ಬಾಕಿ ಇರುವ ಎಲ್ಲರಿಗೂ ನೆನಪಿಸಿ" },
    steps: {
      en: ["Open Admin area → Remind everyone who owes.", "Choose who: owing 1, 2, 3 or 6+ months. See the list first.", "Tap Send: each gets an app notification (once a day at most).", "Those without app notifications get a WhatsApp button each; it opens your WhatsApp with the message typed."],
      ml: ["അഡ്മിൻ ഏരിയ → Remind everyone who owes തുറക്കുക.", "ആരെ: 1, 2, 3 അല്ലെങ്കിൽ 6+ മാസം അടയ്ക്കാനുള്ളവർ. ആദ്യം പട്ടിക കാണുക.", "Send തൊടുക: ഓരോരുത്തർക്കും ആപ്പ് അറിയിപ്പ് (ദിവസം ഒരിക്കൽ മാത്രം).", "ആപ്പ് അറിയിപ്പില്ലാത്തവർക്ക് ഓരോ വാട്സ്ആപ്പ് ബട്ടൺ; സന്ദേശം ടൈപ്പ് ചെയ്ത നിലയിൽ നിങ്ങളുടെ വാട്സ്ആപ്പ് തുറക്കും."],
      kn: ["ಅಡ್ಮಿನ್ ಪ್ರದೇಶ → Remind everyone who owes ತೆರೆಯಿರಿ.", "ಯಾರಿಗೆ: 1, 2, 3 ಅಥವಾ 6+ ತಿಂಗಳ ಬಾಕಿ. ಮೊದಲು ಪಟ್ಟಿ ನೋಡಿ.", "Send ಒತ್ತಿ: ಪ್ರತಿಯೊಬ್ಬರಿಗೂ ಆ್ಯಪ್ ಸೂಚನೆ (ದಿನಕ್ಕೆ ಒಮ್ಮೆ ಮಾತ್ರ).", "ಆ್ಯಪ್ ಸೂಚನೆ ಇಲ್ಲದವರಿಗೆ ಪ್ರತಿಯೊಬ್ಬರಿಗೂ ವಾಟ್ಸಾಪ್ ಬಟನ್; ಸಂದೇಶ ಟೈಪ್ ಆದಂತೆ ನಿಮ್ಮ ವಾಟ್ಸಾಪ್ ತೆರೆಯುತ್ತದೆ."],
    },
  },
  {
    id: "outreach", role: "admin", icon: "MessageCircle", page: "/MemberOutreach",
    words: "not using app invite activate whatsapp login never signed in data fix phone missing",
    title: { en: "Invite members who don't use the app", ml: "ആപ്പ് ഉപയോഗിക്കാത്ത അംഗങ്ങളെ ക്ഷണിക്കുക", kn: "ಆ್ಯಪ್ ಬಳಸದ ಸದಸ್ಯರನ್ನು ಆಹ್ವಾನಿಸಿ" },
    steps: {
      en: ["Open Admin area → Reach every member.", "Not using the app: members with no login yet, and those who never opened it.", "Tap WhatsApp next to a name: your WhatsApp opens with the app link and their member ID typed. Just send.", "Data to fix: members with no phone, no monthly fee, a shared phone or no name. Tap one to correct it."],
      ml: ["അഡ്മിൻ ഏരിയ → Reach every member തുറക്കുക.", "Not using the app: ഇതുവരെ ലോഗിൻ ഇല്ലാത്തവരും ഒരിക്കലും തുറക്കാത്തവരും.", "പേരിനടുത്തുള്ള WhatsApp തൊടുക: ആപ്പ് ലിങ്കും അംഗ ഐഡിയും ടൈപ്പ് ചെയ്ത നിലയിൽ നിങ്ങളുടെ വാട്സ്ആപ്പ് തുറക്കും. അയച്ചാൽ മതി.", "Data to fix: ഫോൺ, മാസവരി, പേര് ഇല്ലാത്തവരും ഒരേ ഫോൺ പങ്കിടുന്നവരും. തിരുത്താൻ ഒന്ന് തൊടുക."],
      kn: ["ಅಡ್ಮಿನ್ ಪ್ರದೇಶ → Reach every member ತೆರೆಯಿರಿ.", "Not using the app: ಇನ್ನೂ ಲಾಗಿನ್ ಇಲ್ಲದವರು ಮತ್ತು ಎಂದೂ ತೆರೆಯದವರು.", "ಹೆಸರಿನ ಪಕ್ಕದ WhatsApp ಒತ್ತಿ: ಆ್ಯಪ್ ಲಿಂಕ್ ಮತ್ತು ಸದಸ್ಯ ಐಡಿ ಟೈಪ್ ಆದಂತೆ ನಿಮ್ಮ ವಾಟ್ಸಾಪ್ ತೆರೆಯುತ್ತದೆ. ಕಳುಹಿಸಿದರೆ ಸಾಕು.", "Data to fix: ಫೋನ್, ಮಾಸಿಕ ಶುಲ್ಕ ಅಥವಾ ಹೆಸರು ಇಲ್ಲದವರು, ಒಂದೇ ಫೋನ್ ಹಂಚಿಕೊಂಡವರು. ಸರಿಪಡಿಸಲು ಒಂದನ್ನು ಒತ್ತಿ."],
    },
  },
  {
    id: "quick-search", role: "admin", icon: "Search", page: null,
    words: "search find member payment utr phone challan number card call whatsapp",
    title: { en: "Find a member or payment fast", ml: "അംഗത്തെയോ പേയ്മെന്റിനെയോ വേഗം കണ്ടെത്തുക", kn: "ಸದಸ್ಯ ಅಥವಾ ಪಾವತಿಯನ್ನು ಬೇಗ ಹುಡುಕಿ" },
    steps: {
      en: ["Tap the search icon at the top of any page.", "Type a name, member ID, phone, payment number or UTR.", "Tap a member to open their card: what they owe, last payment, Call, WhatsApp, Statement, Record payment.", "Tapping any member's name in Payments, Members or Unfinished opens the same card."],
      ml: ["ഏത് പേജിലും മുകളിലുള്ള തിരയൽ ഐക്കൺ തൊടുക.", "പേര്, അംഗ ഐഡി, ഫോൺ, പേയ്മെന്റ് നമ്പർ അല്ലെങ്കിൽ UTR ടൈപ്പ് ചെയ്യുക.", "അംഗത്തെ തൊട്ടാൽ കാർഡ് തുറക്കും: അടയ്ക്കാനുള്ളത്, അവസാന പേയ്മെന്റ്, Call, WhatsApp, Statement, Record payment.", "പേയ്മെന്റുകൾ, അംഗങ്ങൾ, Unfinished എന്നിവിടങ്ങളിൽ ഏത് പേര് തൊട്ടാലും ഇതേ കാർഡ് തുറക്കും."],
      kn: ["ಯಾವುದೇ ಪುಟದ ಮೇಲಿನ ಹುಡುಕಾಟ ಐಕಾನ್ ಒತ್ತಿ.", "ಹೆಸರು, ಸದಸ್ಯ ಐಡಿ, ಫೋನ್, ಪಾವತಿ ಸಂಖ್ಯೆ ಅಥವಾ UTR ಟೈಪ್ ಮಾಡಿ.", "ಸದಸ್ಯರನ್ನು ಒತ್ತಿದರೆ ಕಾರ್ಡ್ ತೆರೆಯುತ್ತದೆ: ಬಾಕಿ, ಕೊನೆಯ ಪಾವತಿ, Call, WhatsApp, Statement, Record payment.", "ಪಾವತಿಗಳು, ಸದಸ್ಯರು, Unfinished ನಲ್ಲಿ ಯಾವುದೇ ಹೆಸರು ಒತ್ತಿದರೂ ಇದೇ ಕಾರ್ಡ್ ತೆರೆಯುತ್ತದೆ."],
    },
  },
  {
    id: "member-requests", role: "admin", icon: "Inbox", page: "/Review",
    words: "requests photo details change approve reject member new members",
    title: { en: "Answer member requests (photo, details)", ml: "അംഗങ്ങളുടെ അപേക്ഷകൾക്ക് മറുപടി (ഫോട്ടോ, വിവരങ്ങൾ)", kn: "ಸದಸ್ಯರ ವಿನಂತಿಗಳಿಗೆ ಉತ್ತರಿಸಿ (ಫೋಟೋ, ವಿವರಗಳು)" },
    steps: {
      en: ["Open Admin area → Check payments and tap the Requests tab.", "One request at a time: see the change (e.g. the new photo).", "Tap Approve, or Reject with a reason. Undo works for 6 seconds; Skip leaves it.", "The New members tab lists sign-ups waiting for approval."],
      ml: ["അഡ്മിൻ ഏരിയ → Check payments തുറന്ന് Requests ടാബ് തൊടുക.", "ഓരോ അപേക്ഷയായി: മാറ്റം കാണുക (ഉദാ: പുതിയ ഫോട്ടോ).", "Approve തൊടുക, അല്ലെങ്കിൽ കാരണത്തോടെ Reject. 6 സെക്കൻഡ് Undo ഉണ്ട്; Skip മാറ്റിവയ്ക്കും.", "New members ടാബിൽ അംഗീകാരം കാത്തിരിക്കുന്ന പുതിയ അംഗങ്ങൾ."],
      kn: ["ಅಡ್ಮಿನ್ ಪ್ರದೇಶ → Check payments ತೆರೆದು Requests ಟ್ಯಾಬ್ ಒತ್ತಿ.", "ಒಂದೊಂದಾಗಿ: ಬದಲಾವಣೆ ನೋಡಿ (ಉದಾ: ಹೊಸ ಫೋಟೋ).", "Approve ಒತ್ತಿ, ಅಥವಾ ಕಾರಣದೊಂದಿಗೆ Reject. 6 ಸೆಕೆಂಡು Undo ಇದೆ; Skip ಬಿಡುತ್ತದೆ.", "New members ಟ್ಯಾಬ್‌ನಲ್ಲಿ ಅನುಮೋದನೆಗೆ ಕಾಯುತ್ತಿರುವ ಹೊಸ ಸದಸ್ಯರು."],
    },
  },
  {
    id: "add-member", role: "admin", icon: "UserPlus", page: "/Members",
    words: "add new member invite register",
    title: { en: "Add a new member", ml: "പുതിയ അംഗത്തെ ചേർക്കുക", kn: "ಹೊಸ ಸದಸ್ಯರನ್ನು ಸೇರಿಸಿ" },
    steps: {
      en: ["Open Members and tap Add Member.", "Fill in the name, phone, monthly fee and join date.", "Save. The member ID is given automatically.", "Send them an invite so they can sign in."],
      ml: ["അംഗങ്ങൾ തുറന്ന് Add Member തൊടുക.", "പേര്, ഫോൺ, മാസവരി, ചേർന്ന തീയതി നൽകുക.", "Save. അംഗ ഐഡി സ്വയം ലഭിക്കും.", "സൈൻ ഇൻ ചെയ്യാൻ അവർക്ക് ഒരു ക്ഷണം അയയ്ക്കുക."],
      kn: ["ಸದಸ್ಯರು ತೆರೆದು Add Member ಒತ್ತಿ.", "ಹೆಸರು, ಫೋನ್, ಮಾಸಿಕ ಶುಲ್ಕ, ಸೇರಿದ ದಿನಾಂಕ ತುಂಬಿ.", "Save. ಸದಸ್ಯ ಐಡಿ ಸ್ವಯಂ ಸಿಗುತ್ತದೆ.", "ಸೈನ್ ಇನ್ ಮಾಡಲು ಅವರಿಗೆ ಆಹ್ವಾನ ಕಳುಹಿಸಿ."],
    },
  },
  {
    id: "find-member", role: "admin", icon: "Search", page: "/Members",
    words: "find search member filter phone country registered",
    title: { en: "Find members", ml: "അംഗങ്ങളെ കണ്ടെത്തുക", kn: "ಸದಸ್ಯರನ್ನು ಹುಡುಕಿ" },
    steps: {
      en: ["Open Members and type a name, ID, phone or city.", "Tap Filters for status, registered, country, phone code or number.", "Remove a filter by tapping ✕ on its chip."],
      ml: ["അംഗങ്ങൾ തുറന്ന് പേര്, ഐഡി, ഫോൺ അല്ലെങ്കിൽ നഗരം ടൈപ്പ് ചെയ്യുക.", "നില, രജിസ്ട്രേഷൻ, രാജ്യം, ഫോൺ കോഡ്/നമ്പർ എന്നിവയ്ക്ക് Filters തൊടുക.", "ഫിൽട്ടർ മാറ്റാൻ അതിന്റെ ✕ തൊടുക."],
      kn: ["ಸದಸ್ಯರು ತೆರೆದು ಹೆಸರು, ಐಡಿ, ಫೋನ್ ಅಥವಾ ನಗರ ಟೈಪ್ ಮಾಡಿ.", "ಸ್ಥಿತಿ, ನೋಂದಣಿ, ದೇಶ, ಫೋನ್ ಕೋಡ್/ಸಂಖ್ಯೆಗೆ Filters ಒತ್ತಿ.", "ಫಿಲ್ಟರ್ ತೆಗೆಯಲು ಅದರ ✕ ಒತ್ತಿ."],
    },
  },
  {
    id: "statement", role: "admin", icon: "UserRound", page: "/Reports?view=member", shot: "/guide/statement.jpg",
    words: "statement report member paid due pdf whatsapp excel share",
    title: { en: "Share a member's statement", ml: "അംഗത്തിന്റെ സ്റ്റേറ്റ്മെന്റ് അയയ്ക്കുക", kn: "ಸದಸ್ಯರ ವಿವರ ಹಂಚಿಕೊಳ್ಳಿ" },
    steps: {
      en: ["Open Reports and tap One member.", "Search the member and tap their name.", "See paid, waiting and due months in colours.", "Tap Download PDF, Share on WhatsApp, Print or Excel."],
      ml: ["റിപ്പോർട്ടുകൾ തുറന്ന് ഒരു അംഗം തൊടുക.", "അംഗത്തെ തിരഞ്ഞ് പേര് തൊടുക.", "അടച്ചതും കാത്തിരിക്കുന്നതും ബാക്കിയുമായ മാസങ്ങൾ നിറങ്ങളിൽ കാണാം.", "PDF, വാട്ട്സ്ആപ്പ്, പ്രിന്റ് അല്ലെങ്കിൽ എക്സൽ തൊടുക."],
      kn: ["ವರದಿಗಳು ತೆರೆದು ಒಬ್ಬ ಸದಸ್ಯ ಒತ್ತಿ.", "ಸದಸ್ಯರನ್ನು ಹುಡುಕಿ ಹೆಸರು ಒತ್ತಿ.", "ಪಾವತಿಸಿದ, ಕಾಯುತ್ತಿರುವ, ಬಾಕಿ ತಿಂಗಳುಗಳು ಬಣ್ಣಗಳಲ್ಲಿ ಕಾಣುತ್ತವೆ.", "PDF, ವಾಟ್ಸಾಪ್, ಮುದ್ರಣ ಅಥವಾ ಎಕ್ಸೆಲ್ ಒತ್ತಿ."],
    },
  },
  {
    id: "dues", role: "admin", icon: "AlertCircle", page: "/Reports?view=dues",
    words: "dues not paid owe remind whatsapp list",
    title: { en: "See who has not paid, and remind them", ml: "അടയ്ക്കാത്തവരെ കാണുക, ഓർമ്മിപ്പിക്കുക", kn: "ಪಾವತಿಸದವರನ್ನು ನೋಡಿ, ನೆನಪಿಸಿ" },
    steps: {
      en: ["Open Reports and tap Who has not paid.", "Choose filters, e.g. Not paid for at least 3 months.", "Tap Remind on WhatsApp next to a member, or download the list."],
      ml: ["റിപ്പോർട്ടുകൾ തുറന്ന് അടയ്ക്കാത്തവർ തൊടുക.", "ഫിൽട്ടർ തിരഞ്ഞെടുക്കുക, ഉദാ: കുറഞ്ഞത് 3 മാസം അടയ്ക്കാത്തവർ.", "അംഗത്തിന് അരികിലെ വാട്ട്സ്ആപ്പിൽ ഓർമ്മിപ്പിക്കുക തൊടുക, അല്ലെങ്കിൽ പട്ടിക ഡൗൺലോഡ് ചെയ്യുക."],
      kn: ["ವರದಿಗಳು ತೆರೆದು ಪಾವತಿಸದವರು ಒತ್ತಿ.", "ಫಿಲ್ಟರ್ ಆಯ್ಕೆಮಾಡಿ, ಉದಾ: ಕನಿಷ್ಠ 3 ತಿಂಗಳು ಪಾವತಿಸದವರು.", "ಸದಸ್ಯರ ಪಕ್ಕದ ವಾಟ್ಸಾಪ್‌ನಲ್ಲಿ ನೆನಪಿಸಿ ಒತ್ತಿ, ಅಥವಾ ಪಟ್ಟಿ ಡೌನ್‌ಲೋಡ್ ಮಾಡಿ."],
    },
  },
  {
    id: "payments-report", role: "admin", icon: "FileSpreadsheet", page: "/Reports?view=payments",
    words: "payments report excel csv pdf export year chart download all",
    title: { en: "Download a payments report", ml: "പണമടയ്ക്കൽ റിപ്പോർട്ട് ഡൗൺലോഡ് ചെയ്യുക", kn: "ಪಾವತಿಗಳ ವರದಿ ಡೌನ್‌ಲೋಡ್ ಮಾಡಿ" },
    steps: {
      en: ["Open Reports and tap All payments.", "Choose When, Status, Type and other filters first.", "Check the totals, then tap Excel, CSV, PDF or Year chart."],
      ml: ["റിപ്പോർട്ടുകൾ തുറന്ന് എല്ലാ പണമടയ്ക്കലുകളും തൊടുക.", "ആദ്യം എപ്പോൾ, നില, തരം തുടങ്ങിയ ഫിൽട്ടറുകൾ തിരഞ്ഞെടുക്കുക.", "ആകെത്തുക നോക്കി എക്സൽ, CSV, PDF അല്ലെങ്കിൽ വർഷ ചാർട്ട് തൊടുക."],
      kn: ["ವರದಿಗಳು ತೆರೆದು ಎಲ್ಲಾ ಪಾವತಿಗಳು ಒತ್ತಿ.", "ಮೊದಲು ಯಾವಾಗ, ಸ್ಥಿತಿ, ವಿಧ ಮುಂತಾದ ಫಿಲ್ಟರ್ ಆಯ್ಕೆಮಾಡಿ.", "ಒಟ್ಟು ನೋಡಿ, ನಂತರ ಎಕ್ಸೆಲ್, CSV, PDF ಅಥವಾ ವರ್ಷದ ಚಾರ್ಟ್ ಒತ್ತಿ."],
    },
  },
  {
    id: "relief-claim", role: "admin", icon: "HandHeart", page: "/Relief?tab=new",
    words: "relief claim create approve paid death illness retirement",
    title: { en: "Make and approve a relief claim", ml: "സഹായ അപേക്ഷ ചേർക്കുക, അംഗീകരിക്കുക", kn: "ಪರಿಹಾರ ಅರ್ಜಿ ಮಾಡಿ, ಅನುಮೋದಿಸಿ" },
    steps: {
      en: ["Open Relief Fund, tab New claim.", "Pick the member and the reason; check the rules shown.", "Add who receives it and upload the papers, then Send for approval.", "Three other admins approve. Then tap Mark as paid."],
      ml: ["സഹായ നിധി തുറന്ന് പുതിയ അപേക്ഷ ടാബ്.", "അംഗത്തെയും കാരണവും തിരഞ്ഞെടുത്ത് കാണിക്കുന്ന നിബന്ധനകൾ നോക്കുക.", "സ്വീകരിക്കുന്നയാളെ ചേർത്ത് രേഖകൾ അപ്‌ലോഡ് ചെയ്ത് അംഗീകാരത്തിന് അയയ്ക്കുക.", "മറ്റ് മൂന്ന് അഡ്മിൻമാർ അംഗീകരിക്കും. പിന്നെ Mark as paid തൊടുക."],
      kn: ["ಪರಿಹಾರ ನಿಧಿ ತೆರೆದು ಹೊಸ ಅರ್ಜಿ ಟ್ಯಾಬ್.", "ಸದಸ್ಯ ಮತ್ತು ಕಾರಣ ಆಯ್ಕೆಮಾಡಿ; ತೋರಿಸಿದ ನಿಯಮಗಳನ್ನು ನೋಡಿ.", "ಸ್ವೀಕರಿಸುವವರನ್ನು ಸೇರಿಸಿ ದಾಖಲೆ ಅಪ್‌ಲೋಡ್ ಮಾಡಿ ಅನುಮೋದನೆಗೆ ಕಳುಹಿಸಿ.", "ಇತರ ಮೂವರು ಅಡ್ಮಿನ್‌ಗಳು ಅನುಮೋದಿಸುತ್ತಾರೆ. ನಂತರ Mark as paid ಒತ್ತಿ."],
    },
  },
  {
    id: "banner", role: "admin", icon: "Image", page: "/Banners", shot: "/guide/banner.jpg",
    words: "banner festival occasion picture login dashboard eid",
    title: { en: "Show a banner for an occasion", ml: "ഒരു വിശേഷത്തിന് ബാനർ കാണിക്കുക", kn: "ಸಂದರ್ಭಕ್ಕೆ ಬ್ಯಾನರ್ ತೋರಿಸಿ" },
    steps: {
      en: ["Open Banners and tap New banner.", "Upload a wide picture and give it a title (and a message if you like).", "Tick where it shows and choose how long (e.g. 3 days).", "Tap Create banner. It hides by itself when it ends."],
      ml: ["ബാനറുകൾ തുറന്ന് New banner തൊടുക.", "വീതിയുള്ള ചിത്രം അപ്‌ലോഡ് ചെയ്ത് തലക്കെട്ട് നൽകുക (വേണമെങ്കിൽ സന്ദേശവും).", "എവിടെ കാണിക്കണമെന്ന് ടിക്ക് ചെയ്ത് എത്ര ദിവസം എന്ന് തിരഞ്ഞെടുക്കുക (ഉദാ: 3 ദിവസം).", "Create banner തൊടുക. സമയം കഴിഞ്ഞാൽ സ്വയം മറയും."],
      kn: ["ಬ್ಯಾನರ್‌ಗಳು ತೆರೆದು New banner ಒತ್ತಿ.", "ಅಗಲವಾದ ಚಿತ್ರ ಅಪ್‌ಲೋಡ್ ಮಾಡಿ ಶೀರ್ಷಿಕೆ ನೀಡಿ (ಬೇಕಾದರೆ ಸಂದೇಶವೂ).", "ಎಲ್ಲಿ ತೋರಿಸಬೇಕು ಎಂದು ಟಿಕ್ ಮಾಡಿ, ಎಷ್ಟು ದಿನ ಎಂದು ಆಯ್ಕೆಮಾಡಿ (ಉದಾ: 3 ದಿನ).", "Create banner ಒತ್ತಿ. ಸಮಯ ಮುಗಿದಾಗ ತಾನೇ ಮರೆಯಾಗುತ್ತದೆ."],
    },
  },
  {
    id: "announce", role: "admin", icon: "Megaphone", page: "/Notifications?compose=1",
    words: "announcement message send notify everyone meeting reminder template",
    title: { en: "Send a message to everyone", ml: "എല്ലാവർക്കും സന്ദേശം അയയ്ക്കുക", kn: "ಎಲ್ಲರಿಗೂ ಸಂದೇಶ ಕಳುಹಿಸಿ" },
    steps: {
      en: ["Open Admin area → Send a message.", "Tap a ready-made message (Fee reminder, Meeting, New campaign, Thank you…) or write your own.", "Replace the words in [brackets]. Choose Everyone or Admins only.", "Tap Send. The Sent tab has Send again and Delete for everyone."],
      ml: ["അഡ്മിൻ ഏരിയ → Send a message തുറക്കുക.", "തയ്യാറാക്കിയ സന്ദേശം തൊടുക (Fee reminder, Meeting, New campaign, Thank you…) അല്ലെങ്കിൽ സ്വന്തമായി എഴുതുക.", "[ബ്രാക്കറ്റിലെ] വാക്കുകൾ മാറ്റുക. Everyone അല്ലെങ്കിൽ Admins only തിരഞ്ഞെടുക്കുക.", "Send തൊടുക. Sent ടാബിൽ Send again, Delete for everyone എന്നിവയുണ്ട്."],
      kn: ["ಅಡ್ಮಿನ್ ಪ್ರದೇಶ → Send a message ತೆರೆಯಿರಿ.", "ಸಿದ್ಧ ಸಂದೇಶ ಒತ್ತಿ (Fee reminder, Meeting, New campaign, Thank you…) ಅಥವಾ ನೀವೇ ಬರೆಯಿರಿ.", "[ಬ್ರಾಕೆಟ್‌ನಲ್ಲಿರುವ] ಪದಗಳನ್ನು ಬದಲಿಸಿ. Everyone ಅಥವಾ Admins only ಆಯ್ಕೆಮಾಡಿ.", "Send ಒತ್ತಿ. Sent ಟ್ಯಾಬ್‌ನಲ್ಲಿ Send again ಮತ್ತು Delete for everyone ಇವೆ."],
    },
  },
  {
    id: "reset-requests", role: "admin", icon: "KeyRound", page: "/admin/requests?tab=password",
    words: "password reset request whatsapp link member forgot",
    title: { en: "Help a member who forgot the password", ml: "പാസ്‌വേഡ് മറന്ന അംഗത്തെ സഹായിക്കുക", kn: "ಪಾಸ್‌ವರ್ಡ್ ಮರೆತ ಸದಸ್ಯರಿಗೆ ಸಹಾಯ" },
    steps: {
      en: ["Open Admin area → Requests, tab Password Resets.", "Check the name and phone, then tap Approve.", "Tap the WhatsApp button: the message with the link is ready, just send it."],
      ml: ["അഡ്മിൻ ഏരിയ → Requests തുറന്ന് Password Resets ടാബ്.", "പേരും ഫോണും നോക്കി Approve തൊടുക.", "വാട്ട്സ്ആപ്പ് ബട്ടൺ തൊടുക: ലിങ്കുള്ള സന്ദേശം തയ്യാർ, അയച്ചാൽ മതി."],
      kn: ["ಅಡ್ಮಿನ್ ಪ್ರದೇಶ → Requests ತೆರೆದು Password Resets ಟ್ಯಾಬ್.", "ಹೆಸರು ಮತ್ತು ಫೋನ್ ನೋಡಿ Approve ಒತ್ತಿ.", "ವಾಟ್ಸಾಪ್ ಬಟನ್ ಒತ್ತಿ: ಲಿಂಕ್ ಇರುವ ಸಂದೇಶ ಸಿದ್ಧ, ಕಳುಹಿಸಿದರೆ ಸಾಕು."],
    },
  },
  {
    id: "who-is-who", role: "admin", icon: "Contact", page: "/AdminArea",
    words: "who is who admin code a12 e7 executive superadmin staff list",
    title: { en: "Who is who (admin codes)", ml: "ആരാണ് ആര് (അഡ്മിൻ കോഡുകൾ)", kn: "ಯಾರು ಯಾರು (ಅಡ್ಮಿನ್ ಕೋಡ್‌ಗಳು)" },
    steps: {
      en: ["Open Admin area and scroll to Who is who.", "Every superadmin, admin and executive with their code (A12, E7), name and role.", "History and reports show \"admin (A12)\"; look the code up here."],
      ml: ["അഡ്മിൻ ഏരിയ തുറന്ന് Who is who വരെ സ്ക്രോൾ ചെയ്യുക.", "എല്ലാ സൂപ്പർ അഡ്മിൻ, അഡ്മിൻ, എക്സിക്യൂട്ടീവ് എന്നിവരും അവരുടെ കോഡ് (A12, E7), പേര്, പദവി എന്നിവയോടെ.", "History-യിലും റിപ്പോർട്ടുകളിലും \"admin (A12)\" എന്ന് കാണാം; കോഡ് ഇവിടെ നോക്കുക."],
      kn: ["ಅಡ್ಮಿನ್ ಪ್ರದೇಶ ತೆರೆದು Who is who ವರೆಗೆ ಸ್ಕ್ರೋಲ್ ಮಾಡಿ.", "ಎಲ್ಲಾ ಸೂಪರ್ ಅಡ್ಮಿನ್, ಅಡ್ಮಿನ್ ಮತ್ತು ಎಕ್ಸಿಕ್ಯೂಟಿವ್ ಅವರ ಕೋಡ್ (A12, E7), ಹೆಸರು ಮತ್ತು ಪಾತ್ರದೊಂದಿಗೆ.", "History ಮತ್ತು ವರದಿಗಳಲ್ಲಿ \"admin (A12)\" ಎಂದು ಇರುತ್ತದೆ; ಕೋಡ್ ಇಲ್ಲಿ ನೋಡಿ."],
    },
  },
  {
    id: "audit", role: "admin", icon: "Shield", page: "/AuditLogs",
    words: "audit log history who changed what setting settings",
    title: { en: "See who changed what", ml: "ആര് എന്ത് മാറ്റി എന്ന് കാണുക", kn: "ಯಾರು ಏನು ಬದಲಿಸಿದರು ನೋಡಿ" },
    steps: {
      en: ["Open Admin area → Audit logs.", "Use Who, Area, Action and When to narrow it down.", "Tap an entry to see what changed, before → after.", "For a setting: tap History next to it in Settings to see who changed it, from what to what."],
      ml: ["അഡ്മിൻ ഏരിയ → Audit logs തുറക്കുക.", "ആര്, മേഖല, പ്രവൃത്തി, എപ്പോൾ എന്നിവ ഉപയോഗിച്ച് ചുരുക്കുക.", "ഒരു എൻട്രി തൊട്ടാൽ മുമ്പും ശേഷവുമുള്ള മാറ്റം കാണാം.", "ഒരു സെറ്റിംഗിന്: സെറ്റിംഗ്സിൽ അതിനടുത്തുള്ള History തൊട്ടാൽ ആര്, എന്തിൽ നിന്ന് എന്തിലേക്ക് മാറ്റി എന്ന് കാണാം."],
      kn: ["ಅಡ್ಮಿನ್ ಪ್ರದೇಶ → Audit logs ತೆರೆಯಿರಿ.", "ಯಾರು, ಕ್ಷೇತ್ರ, ಕ್ರಿಯೆ, ಯಾವಾಗ ಬಳಸಿ ಕಡಿಮೆ ಮಾಡಿ.", "ಒಂದು ನಮೂದನ್ನು ಒತ್ತಿದರೆ ಮೊದಲು → ನಂತರದ ಬದಲಾವಣೆ ಕಾಣುತ್ತದೆ.", "ಸೆಟ್ಟಿಂಗ್‌ಗೆ: ಸೆಟ್ಟಿಂಗ್ಸ್‌ನಲ್ಲಿ ಅದರ ಪಕ್ಕದ History ಒತ್ತಿದರೆ ಯಾರು, ಯಾವುದರಿಂದ ಯಾವುದಕ್ಕೆ ಬದಲಿಸಿದರು ಕಾಣುತ್ತದೆ."],
    },
  },
  {
    id: "health", role: "superadmin", icon: "Activity", page: "/SystemHealth",
    words: "system health backup google drive version server app update duplicates scheduler",
    title: { en: "Check backups and system health (superadmins)", ml: "ബാക്കപ്പും സിസ്റ്റം ആരോഗ്യവും പരിശോധിക്കുക (സൂപ്പർ അഡ്മിൻ)", kn: "ಬ್ಯಾಕಪ್ ಮತ್ತು ಸಿಸ್ಟಮ್ ಆರೋಗ್ಯ ಪರಿಶೀಲಿಸಿ (ಸೂಪರ್ ಅಡ್ಮಿನ್)" },
    steps: {
      en: ["Open Admin area → System health.", "Green is fine, amber needs a look, red needs action. Each line says how to fix it.", "Check the last backup and its Google Drive copy.", "App vs server version: red when the app is 2+ days older than the server, meaning the website was not updated."],
      ml: ["അഡ്മിൻ ഏരിയ → System health തുറക്കുക.", "പച്ച ശരി, മഞ്ഞ ശ്രദ്ധിക്കണം, ചുവപ്പ് നടപടി വേണം. എങ്ങനെ ശരിയാക്കാം എന്ന് ഓരോ വരിയിലുമുണ്ട്.", "അവസാന ബാക്കപ്പും അതിന്റെ ഗൂഗിൾ ഡ്രൈവ് കോപ്പിയും പരിശോധിക്കുക.", "ആപ്പ് / സെർവർ പതിപ്പ്: ആപ്പ് സെർവറിനെക്കാൾ 2+ ദിവസം പഴയതാണെങ്കിൽ ചുവപ്പ്; വെബ്സൈറ്റ് അപ്ഡേറ്റ് ആയിട്ടില്ല എന്നർത്ഥം."],
      kn: ["ಅಡ್ಮಿನ್ ಪ್ರದೇಶ → System health ತೆರೆಯಿರಿ.", "ಹಸಿರು ಸರಿ, ಹಳದಿ ಗಮನಿಸಿ, ಕೆಂಪು ಕ್ರಮ ಬೇಕು. ಹೇಗೆ ಸರಿಪಡಿಸಬೇಕು ಎಂದು ಪ್ರತಿ ಸಾಲಿನಲ್ಲಿದೆ.", "ಕೊನೆಯ ಬ್ಯಾಕಪ್ ಮತ್ತು ಅದರ ಗೂಗಲ್ ಡ್ರೈವ್ ಪ್ರತಿ ಪರಿಶೀಲಿಸಿ.", "ಆ್ಯಪ್ / ಸರ್ವರ್ ಆವೃತ್ತಿ: ಆ್ಯಪ್ ಸರ್ವರ್‌ಗಿಂತ 2+ ದಿನ ಹಳೆಯದಾದರೆ ಕೆಂಪು; ವೆಬ್‌ಸೈಟ್ ಅಪ್‌ಡೇಟ್ ಆಗಿಲ್ಲ ಎಂದರ್ಥ."],
    },
  },
];
