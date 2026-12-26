# Changelog - CharityConnect Phase 1

**Document Type:** Technical Change Log  
**Version:** 1.0  
**Created:** February 24, 2026  
**Owner:** Tech Lead  

---

## 📋 Overview

This document records all technical changes, implementations, and decisions made during CharityConnect Phase 1 development. Each change is dated, documented, and cross-referenced with related commits and communications.

**Related Documents:**
- [COMMUNICATION_LOG.md](COMMUNICATION_LOG.md) - Team communications and decisions
- [INTEGRATION_GUIDE.md](INTEGRATION_GUIDE.md) - Testing procedures
- [README.md](README.md) - Project overview

---

## 🔍 Version History

| Version | Date | Status | Changes |
|---------|------|--------|----------|
| 3.00 | 2026-12-26 | New | **Join from a member's card, and membership applications.** The card check page (`/c/<card>`, QR or shared link) shows, under a genuine active card, "Join … on the app": **I'm already a member** (→ Activate, `?ref=` card) and **I want to become a member** (→ `/join`). New page **Join** (public, also "New here? Apply for membership" on Login): choice first (or `?new=1` straight to the form): photo (optional, shrunk on the phone, kept as waiting), full name, mobile, WhatsApp (same or other), email (optional), country/city, date of birth, note to the committee (optional), username (checked) and password. Sent to the admins (notification "New membership application", Requests → **Membership Applications** tab with count; Admin area → Members & access → **Joining requests** = applications + activations waiting). Review shows the photo, "Came from the card of MEM-0012 …" (admins only; the card owner is not told), possible same person (same mobile/WhatsApp or name) and clashes; **Approve and add member** with Monthly member, monthly fee (default the lowest fee setting) and "Member from" month → next Member ID, login with the chosen username/password, welcome notification; **Reject** needs a reason (shown when they sign in; their photo is deleted). Sign-in with the applied username shows "Your request is with the admins" / not approved + reason + Apply again. Activation requests from a card also note the referrer. Setting `membership_applications_enabled` (on). Malayalam and Kannada for the joining words. |
| 2.99 | 2026-12-26 | Fix | **iPhones get updates on time, and everyone can see their version.** Cause: the "Update now" box was hidden on iPhones (`PWAUpdatePrompt` skipped iOS from when iPhones had no service worker), so a new version waited unseen until the app was fully closed. Now one update manager (`lib/appUpdate.js`): "Update now" shows on every phone; the new version is switched on by itself right after the app opens or comes back after 15+ minutes, unless a window is open or the person is typing; "Update now" waits for the new version to take over before reloading (it used to reload at once and could stay on the old one). `/version.json` (built each deploy, never cached) = the version on the server. **Profile → App version**: "Version 2.99 · 26 Dec", newest or "A newer version is ready", Update now / Check for updates, iPhone close-and-reopen tip, link to **What's new** (`/WhatsNew`, `config/whatsNew.js`: each release, members see member items, staff/admins/superadmins also theirs); after an update that brings a new release, a one-time "Updated to version 2.99 · What's new". **Admin area → App versions** (`/AppVersions`, admins and superadmins, `GET /admin/app-versions`): on the newest / old / not reported counts, filters (old, newest, not reported, phone type), each person with phone type, installed or browser, last opened, version and days behind; a ready WhatsApp message with Copy and Share. Malayalam and Kannada for the member words. |
| 2.98 | 2026-12-26 | New | **Unfinished payments: clean up in one go.** Payments are grouped by member with tick boxes; "Cancel all N" per member; Select all shown / already paid / open 30+ days; a bar shows how many are selected (members, total) with "Cancel selected" and one reason. Each member gets one notification; every cancel is logged; payments that got a proof meanwhile are skipped. New filter "Open 30+ days". Admins get a clean-up summary on Sundays (opens the 30+ days view). Needs backend API_CHANGELOG 2026-12-25. |
| 2.97 | 2026-12-24 | New | **Sign-in locations (admins and superadmins).** Admin area → Members & access → "Sign-in locations": every member with where they say they live next to where they last signed in from (approximate city, region and country from the internet connection), members signing in from another country first, search, country filter, "only another country". Tap a member (or Members ⋮ → "Sign-in locations") for their last 10 places with dates and counts; each look is logged. Marked approximate (mobile networks, VPNs); "IP Geolocation by DB-IP" credit. Needs backend API_CHANGELOG 2026-12-24 and the one-time Setup-Sign-In-Locations on the server. |
| 2.96 | 2026-12-24 | New | **Fee history for admins where they need it.** The member statement (Reports → member) shows the member's fee history under the month boxes (each change: from which month, old → new fee, who changed it, when and why; crossed-out entries that a later change replaced), so it is clear why months show different amounts. The "Change fee from a month" box shows the same history before the admin decides. Admins, superadmins and executives see it; still also in Edit member. On a member's own Profile the fee history now shows only once their fee has been changed (by an admin, an approved request or from a month); members still on their starting fee do not see the section. Each month keeps showing its own fee. |
| 2.95 | 2026-12-23 | New | **Date of birth for every member, and the card number.** Sign-up (invite and activation) asks the date of birth (day, month, year pickers). Existing members (admins too, if they have a member record) get a popup after sign-in that cannot be closed until they enter it (only "Sign out"); it comes after "Where do you live?". Saved once by the member; to change it later the member taps Date of birth on Profile and sends a change with a reason, which an admin approves or rejects (after a rejection Profile says "Need to update this? Please contact the committee."). Admins enter or correct it in Edit member (a reason is needed to correct, old and new are logged). Wording: "We need your date of birth to complete your membership record." and "Your personal details are kept confidential and used only for membership records." **The member ID card now shows the card number** country calling code - birth year - member number, e.g. 974-1987-0010 (from the country they live in); only on the card and its check page, MEM-0010 everywhere else. Opening the card without a date of birth asks for it first. ml/kn added. Requires backend API_CHANGELOG 2026-12-23. |
| 2.94 | 2026-12-22 | New | **Member ID card.** "My member card" button on the Dashboard welcome banner (members, executives and admins with a member record) and a "My member card" section on the Profile; staff open any member's card from Members → ⋮ → "Member card". Two shapes: ID card (landscape) and Square post (Instagram/Facebook). Shows the logo, photo (initials if none, with "Add photo"), name, member ID, member since, city and country, "Active member · valid <month>" and a QR code. **Share** opens the phone's share sheet (WhatsApp, Facebook, Instagram…); **Download** saves a PNG. Made on the phone, nothing uploaded. Only active members can make one. The QR opens the public check page /c/<token> ("Genuine member card" / "no longer valid"). Never shows phone, address, fee or payments. ml/kn for the app screens (card text stays English). New dependency: qrcode. Requires backend API_CHANGELOG 2026-12-22. |
| 2.93 | 2026-12-21 | Change | **Admins: change a member's fee from a chosen month.** Members → ⋮ → "Change fee from a month" (also a button under the fee history in Edit). Choose the month (past, or up to 12 months ahead), the new fee and the reason (the member sees it); "Check" shows what changes (months not paid yet re-priced, paid months kept, a later change replaced), then "Save change". If the fee before was ₹500 or more, the new fee cannot be below ₹500. The member is notified. **Members see their fee history** on Profile → My contribution (₹old → ₹new, from which month, the reason, "by the committee"); replaced entries stay listed, crossed out. The old way (change in the form or a member's request, from next month) is unchanged. ml/kn added for the member's fee history. Requires backend API_CHANGELOG 2026-12-21. |
| 2.92 | 2026-12-19 | Change | **Pay: "Did the payment go through?" after the UPI app.** When a member taps Pay with UPI (or GPay / PhonePe / Paytm on iPhone) and comes back to the app, it asks straight away. *Yes*: add the screenshot (as before). *Pending*: "Wait: do not pay again", check the UPI app's history, add the screenshot when it shows Success. *No*: pick what happened (cancelled, failed, not enough balance, declined, daily limit, app did not open, something else + note); the app shows "No payment was made" with the reason, warns not to pay again if money left the account anyway, and offers Try again / Pay another way. The pending/not-paid answer is noted in the payment's history (`/challans/pay-attempt`) for the member and admins; nothing is marked paid. A "The payment did not go through" link is also on the UPI pay screen. Malayalam and Kannada added. Requires backend API_CHANGELOG 2026-12-19 (the app works without it: only the history note is missing). |
| 2.91 | 2026-12-18 | Change | **Approve window: member's screenshot beside the form, date and amount filled in.** The member's proof now shows inside the approve window (beside the form on a computer, above it on a phone; tap to open full size; a PDF keeps the open button), so there is no separate tab to open per payment. Besides the UTR, the date paid and the amount read from the screenshot (new `proof_paid_on`, `proof_amount`) fill in "Date received" and "Amount received", marked "From the member's screenshot". Admins still check the bank and can change them; nothing is blocked. When the amount differs from the amount due, a "Use ₹…" link puts the due amount back. A payment moved back for checking keeps its earlier values. **Proof warning always shown:** "Same proof file / Same UTR as …" is now at the top of the approve window ("Check before approving"), also when opened from a list that did not carry it (it comes with the proof link); the app tells the server it was shown (`seen_proof_warning`), and if the server sends a warning back the approval stops with the warning in the message. The decision stays with the approver. Payment history (admins) shows on the approve step the warning that was seen, "approved anyway" for a reused reference, and what the screenshot showed vs. what was entered. **Fix: "approve anyway" never appeared.** Since approving waits for the Undo time, the window was already closed when the server said the reference was used before, so the tick box was never shown. The window now checks the reference while it is open (`/challans/reference-check`) and shows the box straight away; Approve waits for the tick. Deploy this app before the server (the new server refuses flagged payments from the old app). Requires backend API_CHANGELOG 2026-12-18. |
| 2.90 | 2026-12-17 | Change | **Approve window: UTR read from the screenshot.** When the member's proof shows a UTR, the server reads it (new `proof_utr`) and the reference field is filled in with it, marked "Read from the member's screenshot. Check it matches the proof." Admins can change or clear it; an admin-typed reference still wins. A receipt sent again as a new file now shows "Same UTR … as PG-…" in the amber warning. Works with the current server too (nothing is filled in). Requires backend API_CHANGELOG 2026-12-17. |
| 2.89 | 2026-12-10 | Change | **Invite sign-up: full mobile number instead of the last 4 digits.** An existing member joining by invite link now types their whole mobile (with the country code, or the local 05… form); the page still shows the hint "+966 ••••• 2001" so they know which number. A wrong number, or only the last 4 digits, gets "That is not the mobile number the committee has for you (it ends in 2001)…". Labels and messages in Malayalam and Kannada too. Works with the current server (which accepts the full number) and the new one (`check: "phone_full"`): deploy this app first. Requires backend API_CHANGELOG 2026-12-10. |
| 2.88.3 | 2026-12-03 | Fix | **App icon and opening screen without black edges.** The heart-handshake icon had see-through corners, which phones fill with black (iPhone always; Android on the opening screen and in its round icon). `public/icons/icon-192.png` and `icon-512.png` are now the heart on a solid green square with room around it (fits Android's round crop), plus a solid `apple-touch-icon.png` (180 px) for iPhone. The opening screen background (`manifest.json` background_color) is green. Notifications keep a see-through heart as the small badge (`badge-192.png`), since Android draws the badge from its outline. Phones with the app installed may keep the old icon for a day or so. |
| 2.88.2 | 2026-12-03 | Fix | **Shared payment screenshot: older payment easy to pick.** When a screenshot is shared from GPay, PhonePe, WhatsApp or a bank app and the member has several unpaid payments, the list is now oldest first (as on My payments), each shows the date it was made, and the oldest is tagged "Oldest". Tapping one moves it to the top to confirm; the choice no longer shows twice after the list refreshes. Nothing is attached without the member's tap, as before. |
| 2.88.1 | 2026-12-02 | Fix | **Payments page crashed** for everyone (live 2.88): the pay window and New payment used the maintenance check before it was set ("Cannot access 'paused' before initialization"). The check now comes first in both. All main pages and the pay, New payment and Approve windows checked as an admin and a member. |
| 2.88 | 2026-12-01 | Feature | **Maintenance mode.** While it is on, the server refuses every save (503, `type: maintenance`) except for superadmins; reading and signing in keep working. A yellow banner (every page and the sign-in page, translated) says saving is paused and until when; the Pay, add-screenshot, New payment Save and Approve buttons are greyed out with the same note. The app checks `/settings/maintenance` every minute and at once when a save is refused. Superadmins: Platform settings → Maintenance (switch, message, "Back at"); the banner links there (`SuperadminPanel?section=platform`). Every backend deploy also turns it on by itself. |
| 2.87 | 2026-11-30 | Fix | **Found while making the picture guide.** (1) **Pay now did not open the pay steps**: every page was rebuilt when its address changed (`App.jsx` keyed the page on `location.key`), so clearing `?pay=1` closed the window it had just opened; the same hit `Campaigns?donate=` and `Notifications?compose=1`. Pages are now keyed on the path. (2) Months list (member pay flow and admin New payment): the summary and **Next** stay pinned at the bottom (with months ahead the list is long). (3) First-day screens translated (ml/kn): notifications window and the "Notifications are off" bar, iPhone install steps (whole sentences), install window description/buttons, Login **Sign in** button, **Send activation request**. (4) Dashboard Home map: My payments / Payments and Admin area instead of Challans, translated, and for members shown after the To pay card. (5) Admin Payments page title "Payments" (was "Challans"). (6) In-app guide pictures for Pay, Add the screenshot and Record money replaced with the new screens. Picture guides for WhatsApp (en/ml/kn, made-up data) are in `E:\CharityHub\Member-Guide` (not in git). |
| 2.86 | 2026-11-28 | Docs | **User guide brought up to date** (`lib/guideContent.js`, English / Malayalam / Kannada, 39 cards, was 29). Everyone: Pay my monthly fee (home To pay card → pay flow), Add the screenshot later, **Share the screenshot straight from GPay or the bank app**, Pay months in advance, Pay by bank transfer or from abroad, **A payment was not accepted, or is being checked again**, Donate (pay flow), **See or share my statement**, **See where the money went** (Community), **Sign in with my fingerprint**, **Change language or text size**, notifications (Turn on banner); photo step follows the photo switch. Admins: **Check payments** (one at a time, how-you-checked, Undo, who cannot approve), Record money (Another member's payment, screenshot required, reference optional), **Pay my own fee**, **Correct an approved payment (move back)**, **Undo months made one by one**, **Remind everyone who owes**, **Invite members who don't use the app**, **Find a member or payment fast**, member requests on the Check screen, **Send a message to everyone** (templates), **Who is who**, password resets and audit logs via Admin area, setting History. Superadmins only: **Check backups and system health** (new `superadmin` role in the guide). Old screenshots of the changed payment screens are no longer shown (they showed the old screens). |
| 2.85 | 2026-11-28 | Feature | **Community page.** (1) **Where your money went** (`FundStories`): every fund use as a card (category, title, date, amount, description with Read more, "Approved by the committee on …"); rejected ones crossed out with the reason, waiting ones "not counted yet"; who received the money is not shown to members (server no longer sends `recipient` to them). (2) **Group passbook** (`GroupPassbook`): money in and spent per month (bar chart), start of year / money in / spent / balance now, month-by-month table, year arrows, **Download {year} group statement** (PDF on the phone); same rule as Available Balance, so the closing balance equals the card. (3) **Campaigns** (`CampaignProgress`): running campaigns with progress bar, raised of target, members who gave, days left, **Donate** (opens the pay flow via `Campaigns?donate=<id>`); last 3 finished with what they raised. (6) **Paid this month** ring (`PaidThisMonth`): "142 of 210 members have paid for Nov 2026", plus how many are being checked; counts only, no names. (9) The whole page in Malayalam and Kannada (55 new strings). (10) Spending by category as a bar list instead of the pie chart (`CategoryBars`). (11) Member list: loading, "Could not load · Try again" and "No members yet" are now separate (it used to say Loading for ever). Requires backend API_CHANGELOG 2026-11-28 (Community page). |
| 2.84 | 2026-11-28 | Feature | **15 improvements, nothing in the payment / approval rules changed.** Members: (1) Login, Register, Activate, Campaigns, Community, Bank details, My requests, Notifications and the dashboard in Malayalam and Kannada (179 new strings), language switch on Login and Register; (2) Campaigns **Donate now** opens the member pay flow (UPI / bank / abroad, screenshot sharing); (3) dashboard: To pay card, recent payments and campaigns first, the rest under **More**; (4) **Share or save {year} statement** (PDF made on the phone); (5) plain words: Not paid yet / Being checked / Paid / Not accepted. Admins: (6)+(7) **Reach every member** (`MemberOutreach`): members with no login or a login never used, with WhatsApp invite buttons (own WhatsApp), and data to fix (no phone, no fee, shared phone, no name); (8) member card from any member name (Members, Payments, Unfinished, search, Check); (9) Payments page loads its pages together (same data, faster); (10) Check screen tabs: Payments · Requests (one at a time, Approve / Reject with Undo, Skip; password resets link to Requests) · New members. Superadmins: (11)+(12) **System health** (`SystemHealth`): duplicates, waiting members, nightly backup and Drive copy, push, WhatsApp, scheduler, fingerprint sign-in for superadmins, staff member records, and app vs server version (warns when the app is 2+ days older: hosting not updated); (13) reminder banner for superadmins without fingerprint sign-in; (14) **History** link on every setting (who changed it, from what to what); (15) removed unused code (old admin payment form, profile completion pop-up, old stats helper). Server tools (.cmd + scripts) moved to `vps-tools/` (git-ignored, not on GitHub). |
| 2.83 | 2026-11-28 | Feature | **Admins, faster (no new services or costs).** **Check payments** (`Review`, Admin area tile with count, Notifications "Needs you" opens it): one payment at a time, oldest first, screenshot big, details beside it, Approve (bank check screen) · Reject (tap a reason) · Skip; payments this admin may not approve (own, entered or collected by them, moved back by them; executives) are kept for another admin. **Undo**: Approve and Reject wait 6 seconds with an Undo button (`lib/undoable`); leaving the app sends it at once, so nothing is lost. **One search box** (search icon in the top bar, staff): name, member ID, phone, payment number, UTR or CH-id → member card or the payment. **Member card** (`MemberQuickCard`): what they owe and which months, last payment, Call, WhatsApp (own WhatsApp, reminder typed), Statement, Record payment. **Remind everyone who owes** 1/2/3/6+ months: preview, app notification to each (once a day each), WhatsApp buttons for those without app notifications. **Monthly summary**: last month's collected / waiting / owed / fund use at the top of the Admin area and as a notification to admins on the 1st. Screenshot reading (OCR) left out: it needs a paid service. |
| 2.82 | 2026-11-28 | Feature | **Members, made easy.** (1) Home screen card with one button: "To pay ₹X · Sep–Nov 2026 · **Pay now**", "₹X sent, being checked", "A payment was not accepted · Fix it" or "All paid ✓" (`MemberHomeCard`). (2) New member pay flow (`MemberPayFlow`): what for → which months / campaign → how: UPI app, Bank transfer (NEFT/IMPS/RTGS), From abroad (NRI, exchange house), Cash to an admin (no payment made, just how) → the payment is made on the server → pay screen (`PayInstructions`) built only from the saved payment (number, every month, server amount) and the locked bank details: Android one UPI button, iPhone GPay/PhonePe/Paytm, computer QR; amount and note (`PG-… MEM-… Sep–Nov 2026`, all months and years; `lib/payNote.js`) filled in and shown with copy buttons; bank details with copy and "write this in remarks". Started payments can be finished from the flow or their card (**Pay**). (3) Share the screenshot from the payment app (Android): manifest `share_target` + `push-sw.js` keeps the file on the phone → `ShareReceive` shows the payment being paid on this phone (or a pick list of the member's open payments) and attaches only after **Yes, add it here** (`lib/shareTarget.js`). (4) Parcel-style status on each payment: Sent ✓ → Being checked → Approved. (5) "My payments" (members) / "Payments" (staff) instead of "Challans" in the menu, bottom bar and dashboard. (6) "Stay signed in on this phone" ticked by default; **Sign in with fingerprint** (passkeys: Profile → Signing in, one-time offer after a password sign-in, button on the login page). (7) First open: language and text size (A / A+ / A++, also in Profile; `lib/textSize.js`). Malayalam and Kannada for all new screens. Also removed an unused import in Landing. |
| 2.81 | 2026-11-25 | Feature | **Admin area** (`AdminArea`, menu item for admins, superadmins and executives, badge = work waiting). Big tiles with counts, grouped: *Daily work* (Requests, Unfinished payments incl. moved back, Fund utilization), *Records* (Reports, Audit logs), *Members & access* (Invites, Users: open Settings on that tab via `?tab=`), *Communication & system* (Send a message: opens the composer via `?compose=1`, Banners, Import data and Superadmin panel for superadmins). These pages left the side menu (still reachable by their links); members keep My Requests. **Who is who** at the bottom: every active superadmin, admin and executive with their code (A12 / E7), name and role, "(you)" marked; staff only (`GET /admin/staff-directory`). |
| 2.80 | 2026-11-25 | Feature | **Notifications page, made easy.** Tabs: Inbox · Sent (admins) · Settings (the settings dialog is now a tab). Banner when notifications are off on this phone: one big **Turn on** (blocked / iPhone install: **How?** opens Settings). Admins/executives: **Needs you** groups unread work by kind ("4 payments to check", "2 requests to answer", "1 fund use to approve"); one tap opens the right page and marks that group read. Inbox grouped Today / Yesterday / This week / Earlier, All / Unread chips, **Mark all read** button, "Open" on items with a page; the × (now visible on phones too) only removes it from **my** inbox (admins used to delete it for everyone by mistake). **Send a message**: six ready-made messages (Fee reminder, Meeting, New campaign, Thank you, Important, To admins), Everyone / Admins only buttons, who gets it now vs later, refuses to send while [brackets] are left in. **Sent** (last 30 days): **Send again** and **Delete for everyone**. |
| 2.79 | 2026-11-25 | Feature | **New payment: "Whose payment is it?" → My own payment / Another member's payment.** Admins pay like every member with their one login. My own: My monthly fee or My donation to a campaign → months (all unpaid / pick; several = one payment) or campaign + amount → How did you pay? (UPI, Bank transfer, Cheque, Exchange house/other → screenshot required, optional note) → "You pay ₹X for … by UPI" → sent like a member's payment (entry "self"); another admin approves it. Cash → "Give the cash to another admin" explanation (they record it as Another member's payment). No longer opens the old member form; the "ask a superadmin to link it" note is removed (an admin without a member record goes straight to the member search). Picking yourself in the search also starts your own payment. |
| 2.78 | 2026-11-25 | Fix | **"My own payment" picked another member for an admin without an email.** Payments page, payment form and recurring donation form found "your" member record by email, so an admin with no email (and no member record) matched the first member without an email (e.g. MEM-0027) and their "own" payments went to that member. Now matched by the login's account (`user_id`), and by email only when both have one; the payment form never guesses for staff. New payment guide: an admin with no member record sees "Your login is not linked to a member record…" instead of "My own payment". |
| 2.77 | 2026-11-24 | Change | **Reference (UTR) number is optional.** New payment guide: for UPI / bank transfer / cheque the screenshot (or cheque photo) is required, the reference is "(if you can see it)" with help on where to find it ("UTR", "UPI Ref No.", "Transaction ID") and that the screenshot is enough. Approve screen: no reference -> one tap on how the money was checked (bank statement, bank/UPI app, bank SMS/e-mail, Other + note), saved with the approval; replaces the "No reference shown" checkbox + required note. Server: the screenshot is always required for UPI / bank / cheque, with or without a reference; the reference is optional. |
| 2.76 | 2026-11-24 | Feature | **Undo for months made one by one by mistake** (e.g. 36 separate challans instead of one). In the Payments row menu of any of them (admin who made them): **Join the N months made together into one payment** (one payment number; the member uploads one proof for all, or an admin records it with New payment -> one bulk payment) and **Cancel all N made together** (with a reason, logged) — `MadeTogetherDialog`. "Made together" = same member, same admin, same moment, not paid yet. **New payment** guide now also offers far-ahead months that already have an open payment and fills them. **Payment form**: with several months, "One payment for all N months (recommended)" is now first and chosen by default; "Individual proof for each month" says it makes N separate payments. |
| 2.75 | 2026-11-24 | Feature | **Moved back for checking, fixed, approved again.** "Revert to Pending" is now **Move back for checking** (`MoveBackDialog`): big buttons for what is wrong (Wrong date, Proof problem, Wrong amount, Wrong month, Wrong reference, Other) plus a short note; saved as "Wrong date: note". Approved bulk payments can now be moved back too (all months). **History** for every payment (`PaymentHistoryDialog`, row menu, "See history" under a moved-back payment, and a History button for members): started → approved → moved back (reason) → changed (old → new) → new proof → approved again; members see "the committee". Approve screen shows "Approved before, then moved back" with the reason; date and reference from before are filled in. Server: whoever moved it back or changed it cannot approve it again; date received required. **Unfinished** page: "Moved back, waiting to be approved again" list with days waiting and reason (`MovedBackSection`, `?view=moved-back`); admins reminded weekly after 7 days. Member card: "The committee is checking this payment again · Reason". Receipt says **PAYMENT RECEIPT · CORRECTED** with a note that it replaces the earlier one. ml/kn strings added. |
| 2.74 | 2026-11-24 | Fix | **Rejected fund use is never counted as spending.** Member dashboard "Where Funds Are Spent" and the Community "Where Funds Were Spent" chart now use approved entries only (they used every entry, including rejected and waiting ones). New shared `FundUseList`: rejected entries are crossed out with "Rejected — this money was not spent and is not counted" and the committee's reason, visible to members; waiting ones say "Waiting for approval — not counted yet". Community page gains a "Recent fund use" list. Admin Fund Utilization table crosses out rejected amounts and marks non-approved ones "Not counted". Server totals already counted approved entries only; test added. |
| 2.73 | 2026-11-24 | Feature | **"New payment" step by step for admins and executives** (`NewPaymentWizard`), one question per screen with big buttons: whose payment (search; "My own payment" opens the member form with you chosen, as nobody records money for themselves; "Only make a challan for a member to pay later" keeps the old challan form) → monthly fee or campaign donation → which months ("All unpaid months", fee under each month, "The amount is different?") or campaign + amount → "Did the member give the money to you, in your hand?" Yes = cash (date, who received it, note, optional receipt photo) / No = how they sent it: UPI, Bank transfer (NEFT/IMPS/RTGS), Cheque, Exchange house/other → screenshot (required for UPI/bank/cheque), reference number named for the method, date → a one-sentence summary to check → saved. One month is one payment; several months are saved together as one payment (bulk) automatically. Same server entry as "Money already received" (another admin verifies). Replaces the two-option chooser on Payments and the "record payment" form on Members and Unfinished (they start at "What for?"). No backend change. |
| 2.72 | 2026-11-24 | Feature | **Profile photo switches.** Settings → Members & invites (superadmin): "Members change their own photo" and "Admins change their own photo" (admins and executives), both off by default. Profile uses the server's `can_change_photo`: on = the photo changes straight away (also in the top bar), off = sent to an admin for approval as before. Requires backend API_CHANGELOG 2026-11-24 (Who changes their own profile photo). |
| 2.71 | 2026-11-24 | Feature | **Record rules.** New members are approved before they can log in: sign-up ends with "The committee will check your details and approve your account" (no countdown to Login); Login shows the server's message for a refused login (e.g. "waiting for the committee to approve it") instead of "Invalid username or password"; Members → "New members to approve" with Approve · ₹fee / Change fee / Decline (reason; only while they have no payment records). Payment details show "Proof uploaded by …". Community: members see names only (no member IDs, no active/inactive badge, name search only); staff (incl. executives) see everything. New read-only `Check-Records-And-Backups.cmd` (`scripts/vps-record-rules-check.ps1/.sh`): duplicate months, new members waiting for approval, backup status and off-server copy. Requires backend API_CHANGELOG 2026-11-24 (Record rules). |
| 2.70 | 2026-11-24 | Feature | **Joining by invite without re-typing.** Existing member: the form shows "Welcome, <full name> · member ID MEM-0045 · details already with the committee" with the contacts on record partly hidden; it asks only username, password, the last 4 digits of the mobile on record (or the email when there is no mobile), the name (pre-filled, can be corrected) and country/city only when missing. No email/mobile boxes. An existing member who already has a login sees "You already have an account" with Login / Forgot password. New member: the invite's email/mobile are filled in and locked; email is optional when the invite was sent to a mobile. Settings → Invite: after typing a mobile/email the dialog says whether it is MEM-xxxx (will join as that member, or already has a login) or a new member. Requires backend API_CHANGELOG 2026-11-24. |
| 2.69 | 2026-11-23 | Fix | **Reports: Money summary and All payments.** Money summary showed two different "still to collect" totals (the tile used the dues report; Detailed accounts used the old outstanding list, which also counted proofs waiting for approval, future months and inactive members); Detailed accounts now uses the dues figure ("unpaid months from N active members") and opens the Dues report; its old drill-down dialog, its second full member download and its own exports are removed (the Dues report has its own). "Received this month / this year" (by approval date, so everything imported in 2026 counted as 2026) became "Monthly fees paid for November" and "Paid for 2026" (same numbers as All payments), plus a "Waiting for approval" tile; every tile opens All payments with that filter (`?view=payments&when=…&state=…&type=…`). All payments: "Paid by" filter no longer lists thousands of "not paid yet" rows (backend), adds "Other"; search finds payment numbers and references; each row, Excel, CSV and PDF show the payment number; new sorts "Recently entered first" and "Smallest amount first"; Clear also resets the sort; months use business time; status tiles no longer depend on their label text; the paid-list button said "Download 2026-2027 report", now "Download 2026 report". Requires backend API_CHANGELOG 2026-11-23 (All payments report). |
| 2.68 | 2026-11-23 | Feature | **Admin dashboard cards.** Admins get the same coloured key cards as the superadmin (new `KeyNumbers` component, used by both): Active members (% active), Monthly fees for the current month (approved so far), Waiting for approval (proof handed in; "Action needed" / "All clear"), Running campaigns (raised, % of goal). Every card is a link to the page that acts on it. The numbers now come from the server totals (`/members/summary`, `/challans/summary`), not the last few payments the page loaded, so the superadmin's "Pending approvals 0" and the "Last 7 days" figure (which disagreed with "This week") are gone. Collection Overview boxes say what they count ("Since Monday", "Since 1 January", counted on the day approved) and long amounts no longer overflow. **Superadmin dashboard fixes:** Recent audit logs never loaded (it waited for an `is_superadmin` flag the server never sends; now checks the role and uses the readable `/audit-logs/feed`). The monthly chart took the 12 latest months with any payment, so advance payments pushed it into 2027 and dropped recent months; it now shows the 12 months up to this month, by the month the fee is for, with ₹ and short month names. Member status pie used a 200-member sample; now server totals (Active / Not active). Top contributors said "30d" but were all-time and showed the login username; now "all time" with the member's name and code (backend `top_donors[].full_name`, API_CHANGELOG 2026-11-23). Campaign highlights listed closed campaigns too; now running ones only. "Member engagement" showed recurring donations always 0, and counts and an average from only the last 200 payments (the average showed ₹1 when there were none); now "At a glance (all time)" from server totals: approved payments, total approved, average payment, members using the app. |
| 2.67 | 2026-11-23 | Fix | **Bulk payments on Admin Requests.** The Pending challans tab never showed bulk payments as one item (it looked for status "pending"; the server sends "pending_approval") and listed their months one by one, so admins approved months singly and the bulk payment stayed waiting (no receipt; "Approve all" offered again in the bulk details). Bulk payments now show as one item, their months are not listed separately, and the count counts each bulk payment once. `Fix-Bulk-Approvals.cmd` (`scripts/vps-bulk-sync.ps1/.sh`) marks bulk payments approved on the live server when every month was already approved (preview, YES, backup); part-approved ones are only listed. Requires backend API_CHANGELOG 2026-11-23 (A month of a bulk payment can't be decided alone). |
| 2.66 | 2026-11-23 | Feature | **Password reset requests: delete old ones.** Admin Requests → Password: a bin icon on pending or rejected requests older than 7 days (asks first, noted in the Audit Log); approved and used ones stay. The list no longer shows requests that match no account, and someone asking again while their request waits no longer adds a second one. Requires backend API_CHANGELOG 2026-11-23 (Password reset requests). |
| 2.65 | 2026-11-23 | Change | **Years run January to December.** My statement, the paid list ("Membership Collection Report - 2026", columns JAN … DEC), the excused months / pledge dialog and the pledge text ("before the end of December", also Malayalam and Kannada) show years as 2024, 2025, 2026 instead of 2024-2025. New payment numbers look like PG-2026-0001. Relief Fund: the 2024-25 special note (8 months, pay before Ramzan) and the "Aug 2024 – Mar 2025 fully paid" check are removed. Requires backend API_CHANGELOG 2026-11-23 (The year is January to December). |
| 2.64 | 2026-11-23 | Fix | **Monthly fee when joining.** Sign-up by invite (`Register.jsx`): the server says at once whether this is a new or an existing member. New members type their fee (no pre-filled ₹100, at least the minimum from Settings, default ₹100) and are told the committee will confirm it; existing members see that their fee stays as on our records and will show after they log in. Members page: "New members' fees to confirm" bar (`FeeConfirmBar.jsx`) with Confirm ₹X / Change (amount + reason the member sees); notification links open it. Member dashboard: "Waiting for the committee to confirm" under the monthly fee until then. Requires backend API_CHANGELOG 2026-11-23. |
| 2.63 | 2026-11-23 | Fix | **City must be a city.** The City box (`LocationFields.jsx`) suggests common cities for the chosen country (tap a quick pick or choose from the list; any other city can still be typed), says at once when a country is typed as the city ("Saudi Arabia", "KSA", "UAE"…), and tidies the spelling of known cities. Every location form checks before saving (sign-up, activation, first-run setup, Profile, the location prompt). Members whose saved city is a country name are asked again on their next visit ("Your city was saved as \"Saudi Arabia\", which is a country"). Lists in `lib/countries.js` (`CITY_SUGGESTIONS`), same as the backend. Requires backend API_CHANGELOG 2026-11-22 (City must be a city). |
| 2.62 | 2026-11-22 | Fix | **Opening a used invite link again.** The sign-up page (`Register.jsx`) asks the server first: a used link shows "You're already registered" with Go to Login and Forgot password? instead of the form; an expired or unknown link says so. When the server can't be reached, the message says so in plain words instead of the browser's "Load failed". Requires backend API_CHANGELOG 2026-11-22 (Invite link status). |
| 2.61 | 2026-11-22 | Feature | **Executive role; members see "the committee".** Superadmin Panel: Make Executive / Back to Member / Promote to Admin. Executives (`lib/roles.js`) get Members (view only, plus Record payment), Unfinished payments (Remind now, Record as received; no Cancel), Reports, and the payments list for everyone: New payment for a member, upload proof, record cash, delete a payment they entered by mistake; no approve, reject, revert or edit (also in bulk payments). Their home is their own member dashboard plus "Executive tools" shortcuts; profile changes go for approval like a member's. Executives and admins see "Approved by admin (A12)"; members now see "Approved by the committee · 20 Nov" (also on receipts and in notifications). Requires backend API_CHANGELOG 2026-11-22 (Executive role). |
| 2.60 | 2026-11-22 | Feature | **"Approved by admin (A12) · 20 Nov" everywhere.** One small line (`components/common/DoneBy.jsx`) under approved, rejected, reversed and entered items: payments (now for members too, plus who rejected), bulk payments, fund utilization (approved / rejected / reverted, registered with date), member activations, member requests (member and admin views), excused months (admin and member), fee history, relief (paid by), receipts list ("checked by admin (A12)", filter and Excel), banners and campaigns ("Created by ..."). Admins are never shown by name. Fund utilization summary cards no longer let large amounts spill out. Requires backend API_CHANGELOG 2026-11-22 (Admins shown as "admin (A12)"). |
| 2.59 | 2026-11-20 | Feature | **Excused months, yearly pledge, monthly membership.** Members page: new menu item "Excused months / pledge" (`SeasonalDialog`): monthly member on/off (off = no monthly fee owed, e.g. one-time contributions only), excuse months of a year with a reason (paid months cannot be picked), approve or reject members' requests, set a yearly pledge for seasonal members (quick 3/6/9 × fee) with paid / left. A bar on the Members page lists members waiting for an answer; notifications open the member's dialog (`/Members?member=<id>&tab=seasonal`). My statement: excused, pledge-year and "no monthly fee" months, the pledge with what is left (in "Still owed"), and "Ask to be excused" (pick months, say why, see the answer, withdraw while waiting). Reports: new states in the statement, dues (pledge left), year grid and legends; the traditional paid list marks excused months `E`, writes "-" for a member who is not a monthly member and notes a pledge after the name. Malayalam and Kannada for the member text. Requires backend API_CHANGELOG 2026-11-20 (Excused months, yearly pledges, monthly membership). |
| 2.58 | 2026-11-20 | Feature | **Fee history; Malayalam and Kannada for the app.** **Fees:** a new fee starts next month (this month and older unpaid months keep the fee of that time; the member's fee switches by itself when the month begins). The payment form and the admin record form charge each month its own fee and list the months when the fee changed; "You owe" on My payments adds each month's own amount; the member form shows the fee history (from which month, who changed it) and says the new fee starts next month; the traditional paid list writes real sums instead of months × fee for a member whose fee changed during the year. **Languages** (`appLanguage.jsx`, `i18n/ml.js`, `i18n/kn.js`): English, മലയാളം, ಕನ್ನಡ for the menu, bottom bar, My payments, My statement and Profile (Language picker in Profile); one choice for the whole app (also reports, sign-in pages and the guide), saved on the account so it follows the person to other devices; anything not translated yet shows in English. Fonts: Noto Sans Malayalam and Noto Sans Kannada bundled with the app (used only for those letters, downloaded only when needed, sized to sit level with English, a little more line height). The Malayalam and Kannada text needs a check by a native speaker. Requires backend API_CHANGELOG 2026-11-20 (Monthly fee history). |
| 2.57 | 2026-11-20 | Feature | **My statement, Receipts report, admin codes.** **My statement** (`/MyStatement`, `MyStatement.jsx`; button at the top of My payments, and a "My payments" section in Profile for anyone with a member record, admins too): pick an Aug-Jul year, Paid / Waiting / Still owed (up to this month), each month's state with a Receipt link, and every payment ever made with its number, dates, state and Receipt. **Reports -> Receipts** (`ReceiptsReportView.jsx`): every approved payment's receipt with search, date received, type, paid by and checked-by code filters, totals, Show more, open any receipt (download / share / send to member), Download Excel. Receipts and members' notifications show the admin's code (A12, from their member ID) instead of the name. Receipt links use poyyathabailgcc.com, never the Netlify address. Requires backend API_CHANGELOG 2026-11-20 (Statements, receipts list, admin codes, link address). |
| 2.56 | 2026-11-20 | Feature | **Bank check on approval, receipts, private proofs, backups.** **Approve** (`ApprovePaymentDialog.jsx`, used on Admin Requests, Challans, bulk payments): date received, paid by, bank / UPI reference (UTR, required for UPI / bank / cheque unless "no reference shown" with a note), amount received (a different amount needs a note), note, optional bank record file, View member's proof; a reference already used for another payment is shown with "Approve anyway"; a reused proof file is warned about. **Receipts** (`ReceiptDialog.jsx`, `ReceiptCard.jsx`, `receiptShare.js`): Receipt button on paid payments (members) and in the admin row menu; receipt no. = payment number; Download PDF (made on the device, about 80 KB), Share (phone share sheet with the PDF, else WhatsApp with the link), admins: Send to member on WhatsApp, Copy message. Public page `/r/<token>` (`ReceiptVerify.jsx`) says whether a receipt is genuine, with the name shortened. **Proofs** open through a fresh short-lived link. Unfinished payments and Banners are now admin-only pages. **Backups:** `Install-VPS-Backups.cmd` (nightly encrypted database backup, checked, kept 30 days; weekly settings backup) and `Copy-Backups-To-PC.cmd` (backups and the backup key to E:\CharityHub\Backups\latest). Requires backend API_CHANGELOG 2026-11-20 (Bank check on approval, receipts, private proofs). |
| 2.55 | 2026-11-20 | Feature | **Real payment numbers, pay months together, simpler payment form.** **Numbers:** every new payment gets a real number from the server, e.g. **PG-2627-0001** (Aug-Jul year + running number; prefix in Settings), shown on My payments, the Challans list, bulk groups, Unfinished payments, notifications, the WhatsApp receipt and the receivables export ("Payment No."); older ones keep CH-<id>. The made-up number box in the form is gone. **Form** (`ChallanForm.jsx`): quick buttons All I owe / This month / +3 months ahead; Start from and Pay ahead under "More options"; months already in the list but not paid are named with "Go to them" instead of failing; "One proof for all selected months" can now be "Upload later" (one number for all). **After saving** (`PaymentStartedDialog.jsx`): the number, what it covers, the amount, bank details / QR and Upload proof now. **My payments** (`MemberChallansView.jsx`, `PayTogetherDialog.jsx`): "Pay several months with one proof" (tick months, one proof, one payment for the admins to check); months started together show as one card. Proof picker moved to `ProofPicker.jsx`. Requires backend API_CHANGELOG 2026-11-20 (Payment numbers and paying months together). |
| 2.54 | 2026-11-20 | Feature | **Unfinished payments.** Payments a member started but never uploaded proof for are followed up. **Members:** reminded automatically 48 hours after starting and again at 7 days (one notification for several); My payments shows "N payments are not finished" with Upload proof / Cancel on each (members can cancel any payment they started with no proof yet); a dashboard notice links there (`MemberChallansView.jsx`, `UnfinishedNotice.jsx`). **Admins:** one morning summary (from 9 AM India time) of payments open 2+ days; new admin page **Unfinished payments** (`/Unfinished`, `Unfinished.jsx`, in the menu) with Open 2+ days / All, search, how long open, reminders sent, "Month already paid · safe to cancel" for leftovers, and buttons **Remind now** (once a day), **Record as received** (opens the record-payment form for that member) and **Cancel** (optional reason, the member is told); dashboard notice with the count. Old imported "not paid yet" rows are never included. Superadmins can switch it off in Settings → Reminders & messaging → Unfinished payment reminders. Requires backend API_CHANGELOG 2026-11-20 (Unfinished payments). |
| 2.53 | 2026-11-16 | Feature | **Membership Collection Report (traditional Excel), the committee's old template; month limits up to 36.** Reports → All payments → Year chart → "Membership Collection Report (traditional Excel)", pick an Aug–Jul year (2024-2025 …), download. Blue "POYYATHABAIL JAMA'ATH GCC COMMITTEE" band with the yellow rounded "Membership Collection Report - 2025/2026" box (a picture, as Excel shapes can't be written), yellow header, SI. NO. (the member ID number) / NAME & ADDRESS / Monthly Donation / AUG … JULY / Total Received Month / Total Amount Received with the template's formulas (`COUNTIF(…,"P")`, months × fee), then Pending Months and Pending Amount (months up to now not paid, × fee; rose), then one column per campaign given to in that year (approved amounts), Total Campaigns and Grand Total. Paid months are "P" in Wingdings 2 (shows ✓), W = waiting, – = before joining; rows alternate gold and white; every member, inactive marked "(inactive)", in member-ID order; "Received Amount (Net Total)" row sums every money column. Landscape, one page wide, header rows repeat on each printed page (`src/lib/paidListExcel.js`). **Month limits:** Advance months payable and Max months per payment default to 36 (`usePublicSettings.js`); superadmins can set up to 36 in Settings. Requires backend API_CHANGELOG 2026-11-16 (paid list, month limits up to 36). |
| 2.52 | 2026-11-16 | Feature | **Profile photos, occasion banners, new user guide.** **Photo:** your own round photo (or initials with a "+") at the top right of every page with the account menu (Add your photo, My Profile, Logout), and on the dashboard welcome card with member ID and role (`UserAvatar.jsx`); "Add your photo" opens the photo picker (`/Profile?photo=1`). Every photo change is approved by an admin, admins' own too, when there is a member record. Profile and My Requests now list only your own requests (admins saw everyone's). **Banners** (`/Banners`, admins): picture (shrunk on the device to 1600 px, phone and computer preview), title, optional message and button (app page or https link), where it shows (login page, members' dashboard, admins' dashboard), start and end in India time with 1 day / 3 days / 1 week / 1 month buttons; live at once, pause, edit, use again, delete; at most 5 per place; separate from the colour themes. Shown as a slideshow (6 s, dots) that each person can close (`BannerCarousel.jsx`) on the login page and dashboards. **User guide** (`Documentation.jsx`, `guideContent.js`): "How do I…?" cards with search, English / മലയാളം / ಕನ್ನಡ, numbered steps, screenshots from sample accounts only (`public/guide/`), and "Open this page" buttons; members see 12 topics, admins also 13 admin topics. |
| 2.51 | 2026-11-15 | Minor | **Temporary test member for admins.** `Create-VPS-Test-Member.cmd` (`scripts/vps-create-test-member.ps1/.sh`) creates one member on the live server: login `testmember`, member ID **TEST-0001** (outside the MEM sequence), "Test Member (temporary)", ₹500 a month, joined the day it runs. You type its password on your computer (checked against the rules, never shown, sent only inside the script, temp file deleted); it stops without changes if the account exists or the backend fix is not live. A superadmin deletes it from Members when done; the delete now also turns its login off. Requires backend API_CHANGELOG 2026-11-15 (Member IDs and deleting members). |
| 2.50 | 2026-11-15 | Feature | **Notifications open at once; easier forgot password.** Tapping a notification (Notifications page, in-app pop-up, phone pop-up) marks it read on the spot (list, badge and count update before the server answers; on failure the list reloads) and opens its page straight away; one without a page (an announcement) opens to show the whole message. Older notifications saved without a link get one: reminders and payments open My payments, requests open Requests, welcome opens Profile (`notificationLinks.js`). **Forgot password** (`ForgotPassword.jsx`): English / മലയാളം / ಕನ್ನಡ switch, choose the country (guessed from the phone's time zone) and type only the phone digits; spaces, dashes, a leading 0 or a 0 after the code are fine, and the WhatsApp number matches too; "what happens now" steps after sending; username or email stays as a small option. **Reset password** (`ResetPassword.jsx`): same rules as before, with a live ✓ checklist, Show/Hide, "Suggest a password for me" (e.g. Lamp-Palm-86!, shown to write down) and a ✓ when both boxes match; Save stays off until all are met. Words in `src/lib/authI18n.js` (Malayalam and Kannada need a check). |
| 2.49 | 2026-11-15 | Feature | **Simpler Challans for members** (`MemberChallansView.jsx`). Members see "My payments": a box that says "You owe ₹X · N months (Apr 2026 – Nov 2026)" with a big **Pay now**, or "You are paid up" with "Pay ahead or donate"; then three tabs **To pay / Waiting / Paid** with counts, and each payment as a card (what it is for, amount, a plain status line, the note or rejection reason) with one clear button: **Upload proof** / **Upload new proof** / **View proof**, and Remove for a challan they made and have not paid. No search, status or bulk/individual filters for members. Links from notifications open the right tab. **Fix:** "not paid yet" months (imported) had no Upload proof action, for members and admins; they have it now. Admins' Challans page is unchanged. |
| 2.48 | 2026-11-15 | Feature | **One entry for many months (admins).** "Money already received" (`AdminRecordPaymentForm.jsx`) has no month limit and lists the member's "not paid yet" months too (imported or generated, nothing handed in), with **All owed**, **All** and **Clear** buttons and a running "N months selected · ₹total"; e.g. ₹40,000 for 40 months is one entry. Several months in one entry become one bulk payment, so a different admin approves or rejects them in one step. Admins generating a challan for a member have no month limit either. Members keep the "Max months per payment" setting. |
| 2.47 | 2026-11-15 | Fix | **Challan notes and member IDs.** The Notes typed when generating a challan were dropped by the server; now they are saved for one month, several months and one-proof bulk payments, and every row in the Challans list shows its note (it was shown only on admin-entered payments). The Notes box allows 500 characters. The Challans list showed the database number as the member ID (e.g. MEM-0834 for MEM-9102); it now shows the real member ID. |
| 2.46 | 2026-11-14 | Feature | **Relief fund.** New page **Relief Fund** (`src/pages/Relief.jsx`, `src/components/relief/`, menu for everyone) with the committee's rules in English, Malayalam and Kannada (`src/lib/reliefI18n.js`; the Kannada is the committee's text, English and Malayalam need a check), sharing the Reports language switch. **Members:** their claims and status, an "Am I eligible?" check (✓/✕ for: at most 3 unpaid months, 6 months as member, Aug 2024 – Mar 2025 paid, lives abroad) and the rules with the amounts. **Admins:** tabs To approve / All claims / New claim / Rules. A new claim picks the member, the reason (death, serious illness with the illness, or retirement with Gulf service years), shows the rule checks and any earlier relief, the amount (default from Settings, never lower), who receives it (relation, phone, bank, IFSC, UPI) and the required papers (written application plus death certificate / medical report / Gulf service proof). Rules not met are warnings for approvers; papers, amount and one claim per reason are required. Three other admins approve (any one rejection stops it); the last approval adds a Relief entry to Fund use; then any admin marks it paid (date, method, reference, receipt). Requires backend API_CHANGELOG 2026-11-14 (Relief fund). |
| 2.45 | 2026-11-14 | Fix | **Report PDFs and paying ahead.** Report PDFs colour the whole status cell (and the colour key) instead of drawing rounded labels, which html2canvas drew with the text sliding out of the label; long campaign names get a wider column. New challans: the "Include upcoming months" switch is now **Pay ahead** (None, 1 … 12 months) and lists exactly that many future months (`ChallanForm.jsx`, sends `upcoming_count`); the limit is the superadmin setting "Advance months payable", now 12 by default. "Money already received" lists up to that limit too. |
| 2.44 | 2026-11-14 | Feature | **Reports, rebuilt for everyday admins.** Reports opens on four big picture buttons (`src/pages/Reports.jsx`, `src/components/reports/simple/`), with an English / മലയാളം / ಕನ್ನಡ switch remembered on the device (`src/lib/reportsI18n.js`; the Malayalam and Kannada need a native speaker's check). **One member:** search by name, ID or phone, then see every month from the join date as coloured boxes (✓ paid, ⏳ waiting, ✕ not paid), amount due, paid up to / last month paid, a month list and donations; the statement downloads as PDF, prints, goes to WhatsApp (the PDF where the phone can share files, otherwise a short message plus the downloaded PDF) or to a formatted Excel file. **All payments:** filters first (when, status, type, campaign, lives in, paid by, search, order), totals per status for everything that matches, then Excel, CSV, PDF, print or a year chart (members × months, PDF or Excel); the server filters and pages, so nothing is cut off. **Who has not paid:** members with unpaid months, most owed first, with filters, a WhatsApp reminder per member and exports. **Money summary:** received, spent, balance, this month, this year and still to collect, with the previous detailed panel folded below. PDFs are drawn as pictures of each page so Malayalam and Kannada letters are correct (`src/lib/reportFiles.js`); PDFs over 600 rows ask for narrower filters or Excel. Exports are recorded in Audit Logs. New dependency `exceljs` (loaded only when exporting). Old Members / Donations / Challans tabs and their components were removed; `?tab=donations&campaign=` links open All payments for that campaign. Requires backend API_CHANGELOG 2026-11-14 (Reports). |
| 2.43 | 2026-11-14 | Minor | **Audit Logs and Members filters.** Audit Logs (`AuditLogs.jsx`) is now a timeline grouped by day (Today, Yesterday, ...): one sentence per entry ("Aisha (admin) approved a payment · Rahul K · Oct 2026"), with real names instead of "Member #12"; tap to see each change as before → after (password and token fields hidden). Filters for Who (everyone, by role, or a person), Area, Action (every recorded action, with names for all ~50 kinds) and When (today, last 7/30 days, this month, custom; India-time days), plus search. Filtering and paging run on the server (`/audit-logs/feed`, 50 at a time with "Load more"), so nothing is cut off at 1,000; Export CSV exports every matching entry (`/audit-logs/export`). Members (`MembersFilterBar.jsx`): one row with search, a **Filters** panel (status, registration, lives in, phone code, phone number, rows per page, with counts) and a **Sort** dropdown (name A–Z/Z–A, member ID oldest/newest); active filters show as removable chips with "Clear all". Every earlier filter and sort is kept. Requires backend API_CHANGELOG 2026-11-14. |
| 2.42 | 2026-11-14 | Feature | **Notifications read on tap, simpler admin settings, request clean-up.** Tapping a phone/browser notification (from the pop-up or the notification list) marks it read: the service worker adds `?from_push=<id>` to the link and `NotificationManager.jsx` marks it read once signed in, then removes the parameter; swiping it away leaves it unread. In-app pop-ups do the same and open their link. Admins (not superadmins) see only "Enable on this device" and "Send test" in Notification settings; the server sends them every notification (`simple_settings`). Admin Requests: a delete button on pending or rejected requests 7 days after they were sent (not monthly amount changes or account closures), with a confirm; a deleted pending request tells the member it was closed. My Requests (members): **Open** (waiting) and **Done** (approved or rejected) tabs instead of one list; a link to a finished request opens Done. Requires backend API_CHANGELOG 2026-11-14. |
| 2.41 | 2026-11-13 | Feature | **Country and city for every member.** "Country you live in" (the same 15 countries as the phone country codes) and "City" are asked on Register (invite), Activate (existing members) and the first-run setup form; the country is pre-filled from the phone code until the person picks one. Members who have neither get a "Where do you live?" dialog after sign-in that cannot be closed until saved (`LocationGate.jsx`); the notifications step waits for it. Profile has a "Lives in" row (saved straight away, no approval). Admins and superadmins: a "Lives in" column on Members; filters for Everyone / Registered / Not registered (with counts), phone number (digits; spaces and a leading 0 ignored, WhatsApp numbers too), "Lives in" and "Phone code"; search also finds phone and city; the filter bar stays pinned only on wider screens, "Members by country" on the dashboard, and the country/city in the admin member form (no phone guess there, so the member is still asked) and in activation review. |
| 2.40 | 2026-11-13 | Fix | **Monthly fee and start month in the payment forms.** Generate Challan (`ChallanForm.jsx`): an admin's chosen member is kept from the search results, so the fee shown is that member's; before, a member outside the first 20 loaded fell back to the admin's own record (showing the admin's fee, or ₹0). The Challans page loads all members (`limit: 500`; the server sends 20 by default) and every user's own record from `/members/me`, admins included. "Money already received" (`AdminRecordPaymentForm.jsx`) searches the server, so any member can be found. Start month: the month list is the server's (no local 12-month guess mixed in, which offered months before a member joined and hid "All months are paid"); "Auto" names the month it starts from, the join month or Aug 2024; a loading line instead of a flash of "All months are paid". |
| 2.39 | 2026-11-13 | Minor | **Challans page actions.** "Bulk payment details" (was "Open Bulk Operation") in a bulk row's menu now opens the group's details on the Challans page instead of sending the admin to the Dashboard's Bulk Operations tab, where approved and rejected groups were not in the default Pending list. The details and review dialog is one shared component (`BulkGroupDialog.jsx`) used by both pages; it shows the status, who approved and the rejection reason, and keeps the dialog open if approve or reject fails. Admins now have one "New payment" button that asks "Money already received" (the record form, verified by another admin) or "Generate a challan"; members still see "Generate Challan". The record form shows months as "Nov 2025". |
| 2.38 | 2026-11-13 | Fix | **Bulk payments review.** Admin bulk panel (`BulkOperationsPanel.jsx`): Pending, Approved, Rejected and All now come from the server (`status=` on `/admin/bulk-pending-review`), so every admin and device sees the same history instead of each browser's own saved copy; Reject keeps the records (`action: "reject"`, was `"delete"`); Approve and Reject show only on pending items, also in the details dialog; an admin cannot review a payment they entered ("You entered this, another admin will review"); cards show member ID, months as "Jan 2027", amount per month, "Entered by …", "No proof" with the reason, who approved, and the rejection reason. Payment form (`ChallanForm.jsx`): no ₹100 guess when the member's fee is unknown; submitting is blocked with a message instead. "Separate proof for each month" creates all months in one request (`charityClient.challans.createMonths` → `POST /challans/multi`) instead of one request per month. Challans page groups multi-month payments by each row's `bulk_group_id` from the server, so groups show on every device. Error messages with a list of months read as a sentence (`parseErrorMessage`). Single payments (one month or a donation): the Generate Challan form now has a proof picker with a small "Upload later" link; with a file the challan is created and the proof uploaded straight away ("Generate & Submit Proof", sent for review), with "Upload later" only the challan is generated as before. If the upload fails the challan is kept and the member is told to use Upload Proof on it. |
| 2.37 | 2026-11-12 | Minor | **Locked bank details and UPI QR.** The organisation's bank account, UPI ID and QR now live in the app code (`src/config/bankDetails.js`), never in the database, the API or the Superadmin Panel, so they cannot be changed from inside the app. A SHA-256 seal covers every field and the QR; `npm run build` runs `scripts/bank-details-seal.mjs --check` first and fails on a mismatch, and at runtime a mismatch hides the details behind a "could not be verified" warning (`src/lib/sha256.js`, no dependency). New page `src/pages/BankDetails.jsx` (route `/BankDetails`, all signed-in roles): details with copy buttons, QR, share, "I have paid, upload proof". Linked from the side menu and Profile > Help. The payment form (`PaymentInstructions.jsx`) shows the same locked details in short form (`BankDetailsCard compact`); the superadmin's free-text note is shown apart, labelled "Note from the admins". Superadmin switch `bank_details_enabled` hides the page, menu item and card. To change the account: edit the file, run `node scripts/bank-details-seal.mjs`, paste the seal, open a pull request. **Fix:** `Check-VPS-Payments.cmd` and `Fix-VPS-Unpaid-Amounts.cmd` had a hidden vertical-tab character in place of `` in `scriptsps-...`, so Windows reported "Illegal characters in path" and nothing ran. Both now point at the real scripts. |
| 2.36 | 2026-11-12 | Fix | **"Not paid yet" months and the monthly fee.** Imported pending months with nothing handed in show **Not paid yet** instead of "Checking" (`src/lib/challanStatus.js`, used in `Profile.jsx`, `Challans.jsx`, `MemberDashboard.jsx`); months read "Feb 2026"; the admin review list and nav badge show only real submissions (`submitted=true`). Scripts `Check-VPS-Payments.cmd` and `Fix-VPS-Unpaid-Amounts.cmd`. Requires backend API_CHANGELOG 2026-11-12. |
| 2.35 | 2026-11-11 | Minor | **Member self-activation, per-member payment reminders, required notifications step, update tracking.** New public `src/pages/Activate.jsx` (existing members enter Member ID, name, phone, email or WhatsApp, optional last paid month, username/password; linked from `Login.jsx`, which also shows a waiting/rejected status card); admin **Member Activations** tab (`src/components/admin/MemberActivationsPanel.jsx`) in `AdminRequests.jsx` with record comparison and checks; one-time welcome `src/components/ActivationWelcome.jsx`. `OnboardingWizard.jsx` now saves on the server (`POST /auth/me/onboarding`) with a 1st-28th reminder day (`src/components/PaymentReminderSetting.jsx`, also in Notification settings and a Profile row). `src/components/NotificationGate.jsx` replaces the bottom banner hidden by `BottomNav`: centered dialog after each sign-in until notifications are on, plus a Dashboard bar. Fixes: `MemberRequests.jsx` (missing `useDeepLink` import crashed My requests) and `Campaigns.jsx` (missing `format` import crashed donations table); error screen gains Go to Dashboard. Build id `YYYYMMDD.HHMM-<commit>` shown on Profile and reported per device (Superadmin delivery panel shows who is on the newest version); service worker checks for updates every 30 min and on resume; `netlify.toml` no-cache for `index.html`/`sw.js`/manifest. VPS scripts in `scripts/` with root `.cmd` wrappers (Celery/Redis setup, push check, push keys). Requires backend API_CHANGELOG 2026-11-11. |
| 2.34 | 2026-11-10 | Minor | **Notifications UX, member request fixes, remember me, install dialog, simple profile, mobile fixes.** Tap-to-enable notifications, deep links, live refresh, app badge, preferences and quiet hours, superadmin delivery panel; admin request actions restored (status casing) and one pending photo request; **Remember me** on login, registration redirects to login; centered **Install app** dialog with per-browser steps (`src/lib/installPrompt.js`, `InstallAppDialog.jsx`); single-page `Profile.jsx` (fixes ₹0 totals); request review fits phones (`ui/dialog.jsx` width) and pull-to-refresh only from the very top (`PullToRefresh.jsx` uses the real scroll container); update prompt shows the app's name. |
| 2.33 | 2026-10-31 | Minor | **Record payment (admin-recorded payments) + maker-checker review UI.** New `src/components/challans/AdminRecordPaymentForm.jsx` and "Record payment" actions in `src/pages/Challans.jsx` and `src/pages/Members.jsx`; review queue badge "Admin-entered by <name>" with method/reference/collector, Approve disabled with tooltip for creator or cash collector, Source filter; new `src/components/reports/CashCollectedReport.jsx` on `src/pages/Reports.jsx`; `charityClient.challans.adminRecord/cashCollected`; offline-member hint in `MemberForm.jsx`. Requires backend `POST /challans/admin-record`. |
| 2.32 | 2026-10-31 | Minor | **Platform settings, seasonal themes and branding.** `src/themes/presets.js`, `src/lib/branding.js`, `src/components/branding/{ThemeApplier,ThemeDecoration,AnnouncementBanner,PaymentInstructions}.jsx`, `src/components/settings/SettingControls.jsx`; superadmin Platform Settings tabs (Theme & season, Announcement, Organisation & payment details, Messages, Landing & login) in `PlatformSettingsPanel.jsx`; branding applied in `Layout.jsx`, `Login.jsx`, `Landing.jsx`, report headers and `ChallanForm.jsx` payment instructions. |
| 2.31 | 2026-10-31 | Minor | **Separation of duties, IST business time, review fixes.** Own-payment/request labels and disabled actions, min-10-char reason dialogs with counters, approved-by/reversed-by details, fund utilization approval tab and summary cards, readable 403/409 toasts; `src/lib/businessTime.js` IST helpers used for months/dates with an "IST" label; `ReportFilters.jsx` month list uses `currentBusinessMonth`. |
| 2.30 | 2026-10-01 | Fix | **Two production bugs fixed: false pull-to-refresh on fast scroll, and incorrect "all payments up to date" for members.** (1) `src/components/mobile/PullToRefresh.jsx`: a stale `startY` reference from a previous touch (taken when not at the top of the page) could leak into a later gesture whose momentum scroll happened to settle back at `scrollY === 0`, computing a bogus large pull distance and popping the refresh spinner during ordinary fast scrolling. Fixed by resetting `startY`/`startTime` on every `touchstart` when not at the top, adding a resistance curve (finger must travel ~2x further to trigger), and requiring a minimum 200ms gesture duration so a quick flick can never be mistaken for a deliberate pull. (2) `src/components/dashboard/MemberDashboard.jsx` "Upcoming Dues": was only checking challans with `status === 'pending'`, so a challan sitting in `generated` status (created but unpaid) was invisible, and months with **no challan record at all** (member never started a payment) were never shown either — both cases incorrectly displayed "All payments up to date". Now merges real `generated`/`pending` challans with computed missing months (via `GET /challans/payable-months`, already used elsewhere) into one due list, and shows a "Dues pending through {month}" label in both the Upcoming Dues card and the member's profile header card. |
| 2.29 | 2026-09-30 | Fix | **Bug fix: dropdown/select/popover menus rendered behind open dialogs.** `Dialog` (and `AlertDialog`) content use `z-[10000]`/`z-[10001]`, but `Select`, `DropdownMenu`, `Popover`, `ContextMenu`, `Menubar`, and `HoverCard` were still at `z-50` — so opening any of those inside a form/dialog rendered the option list underneath the dialog panel, making items invisible/unclickable (e.g. the "Status" or "Send To" dropdowns in Member/Notification forms). Raised all of them to `z-[10020]` (above dialogs), and aligned `AlertDialog` to the same `z-[10000]`/`z-[10001]` scale as `Dialog` plus bumped `Tooltip` to `z-[10020]` for the same reason. Affects `src/components/ui/{select,dropdown-menu,popover,context-menu,menubar,hover-card,alert-dialog,tooltip}.jsx`. |
| 2.28 | 2026-09-30 | Fix | **Bug fix: notification category was silently discarded.** Backend `NotificationCreate`/`NotificationResponse` schemas and the `Notification` model had no `type` field, so the category picker in the "Send Announcement" form (`Notifications.jsx`) was sent but ignored server-side, and every notification always rendered with the default "General" icon/color regardless of the admin's selection. Fixed on the backend (model column + additive migration + schemas + service); no frontend change was needed since the form already sent `type` correctly. Found during a full frontend-form-vs-backend-schema contract audit; all other checked forms (member status, campaign modes, fund utilization category, request types, role changes, challan type) matched or are intentionally unconstrained. |
| 2.27 | 2026-09-30 | Minor | **Notification delivery preview.** "Send Announcement" dialog in `src/pages/Notifications.jsx` now shows a live preview of how many chosen recipients will get an instant Web Push notification vs. how many will only see it in-app next time they open the app (addresses the known iOS/WebKit no-background-push limitation). Backed by new admin-only `GET /admin/notifications/delivery-preview` endpoint, which mirrors the exact audience resolution used when actually sending. |
| 2.26 | 2026-09-30 | Minor | **Member Timeline dialog.** New `src/components/members/MemberTimelineDialog.jsx` shows one member's payments (challans), requests, and account activity (audit logs) in a single tabbed dialog, reached via a "View Full Timeline" action added to `UserProfilePopover.jsx` and wired into `Members.jsx`. Composes existing `GET /challans/member/{id}`, `GET /admin/requests/?member_id=...`, and `GET /audit-logs/?user_id=...` endpoints (mapping member → `user_id` for the audit-log query); no backend changes required. |
| 2.25 | 2026-09-30 | Minor | **Audit Logs: date-range filter + CSV export.** `src/pages/AuditLogs.jsx` gained two date pickers (start/end) wired into `GET /audit-logs/` via new `start_date`/`end_date` query params, plus an "Export CSV" button that downloads the currently filtered/searched log view (same Blob + anchor-download pattern used on the Reports page). Backend `app/routes/audit_log_routes.py` validates the date strings and returns `400` on bad input; existing filters/pagination unchanged. |
| 2.24 | 2026-09-30 | Minor | **Admin workflow UX: unified pending actions + bulk request review.** `src/pages/AdminRequests.jsx` gained a third "Pending Challans" tab merging individual pending challans and pending bulk challan groups into one reviewable list with inline Approve/Reject (reuses existing `/challans/{id}/approve|reject` and `/admin/bulk/{id}/approve|reject` endpoints). "Member Requests" tab gained checkbox multi-select with a "Select all pending" control and a bulk action bar (Approve Selected / Reject Selected with shared rejection-reason dialog), batching calls to the existing per-request `/requests/{id}/approve|reject` endpoints via `Promise.all`. `src/Layout.jsx` sidebar "Requests" nav badge now sums pending member requests + pending password resets + pending individual challans + pending bulk groups into a single true workload count instead of member requests only. No backend changes required. |
| 2.23 | 2026-06-01 | Patch | Community directory: member ID column hidden from regular-member view — only admin/superadmin see member codes below each name in the directory grid. |
| 2.22 | 2026-06-01 | Minor | **Community page full rewrite:** complete member directory with 3-column responsive grid (`sm:grid-cols-2 lg:grid-cols-3`), search by name or member ID (admin only), scrollable at max 520 px, role-split queries (admin → `GET /members/`, member → `GET /members/community`). Stats row (total/active members, collection, balance). Spending pie chart by category + collection timeline (Today/Week/Month/Year/All-Time). **MemberWatermark component** (`src/components/MemberWatermark.jsx`): fixed translucent repeating diagonal SVG overlay (4.5 % opacity) showing `member_code`/username — invisible in normal use, clearly readable in screenshots for admin traceability; admins and superadmins see no overlay. **Layout.jsx** wrapped in `MemberWatermark` so the watermark covers every page for authenticated members. **MemberDashboard.jsx:** removed confusing "Member list preview is not available for your role yet." message; replaced with "Fellow Members" pill row (up to 10) and "See all members →" link to Community page. |
| 2.21 | 2026-05-25 | Patch | App rebranded to **PMB GCC PORTAL** with tagline **PMB GCC - Official Charity App** across all surfaces: browser title, PWA manifest, install prompts, PDF exports, Landing and Settings pages. |
| 2.20 | 2026-05-25 | Patch | Profile page refactored: avatar camera/remove controls always visible for all roles; all users get per-field pencil edit buttons (email, username, full name, phone, address); members route through the existing request/approval/notification flow; admins/superadmins get a direct-save dialog. Removed the admin-only inline edit form that bypassed the request system. |
| 2.19 | 2026-05-25 | Fix | Login page crash fixed: `redirectTarget` `const` was declared after the `useEffect` that referenced it, causing a JavaScript temporal dead zone `ReferenceError` on every page load. Moved declaration above the `useEffect`. |
| 2.18 | 2026-05-01 | Patch | Login hardening: password toggle, already-auth redirect, username trim, friendly HTTP error messages. |
| 2.17 | 2026-05-01 | Patch | App-wide safety/quality audit: open redirect fix, Import route guard, global error boundary, auth-expired loop prevention, smart 4xx retry policy, PII localStorage removal, Members mutation onError handlers, Layout polling efficiency fix, PDF constants refactor. |
| 2.16.1 | 2026-05-01 | Patch | Financial Position summary panel on Reports page (admin-only): 6 metric cards, Outstanding Receivables drill-down dialog, CSV/PDF export for summary + receivables. Consumes existing `GET /challans/collection-stats` and `GET /fund-utilizations/summary` endpoints. |
| 2.16 | 2026-04-22 | Patch | Challan payable-months flexibility completed (backend route/service + frontend form month-start control); pending items recorded for production smoke verification and backend-repo changelog parity sync. |
| 2.15 | 2026-04-20 | Minor | Cloudinary file storage integration (uploads, avatars, payment proofs) — full-stack |
| 2.14 | 2026-04-08 | Minor | Backfilled audit for 2026-03-19..2026-04-08: request-folder fix, API/docs corrections, iPhone/responsive passes, notifications/API-call enhancements, collection-stats visibility controls, campaign/challan fixes, avatar rollout, WhatsApp invite sharing, member selector combo-box + server-side filtering, and member profile popover enrichment (avatar/full name/id/address/phone/direct message). |
| 2.14 | 2026-04-08 | Minor | Backfilled audit for 2026-03-19..2026-04-08: request-folder fix, API/docs corrections, iPhone/responsive passes, notifications/API-call enhancements, collection-stats visibility controls, campaign/challan fixes, avatar rollout, WhatsApp invite sharing, member selector combo-box + server-side filtering, and member profile popover enrichment (avatar/full name/id/address/phone/direct message). |
| 2.13 | 2026-03-18 | Minor | Integrated backend notification feed/read patch APIs with shared React notifications context (items + unread count + polling refresh), added UI mark-all-read support, and wired superadmin dashboard charts to `GET /admin/dashboard/charts` (monthly donations, campaign progress, top donors). |
| 2.12 | 2026-03-18 | Minor | Implemented v2.12 member requests lifecycle in frontend: dedicated member/admin request pages and routes, profile request workflows (`monthly_amount_change`, `profile_update`, `complaint/suggestion/general`), request pending badges in navigation, and request outcome icons in notifications. |
| 2.11 | 2026-03-18 | Minor | Complete PWA support hardening: iOS install prompt, Android install prompt, PWA update notifications, device utility library, health check banner, offline detection, token security (in-memory + session expiry event), query keys factory. Import wizard 3-step UI (CSV upload/preview/progress). Backend CORS environment configuration. Netlify deployment support. Member dashboard Upcoming Dues section. Add Member dialog invite reminder. |
| 2.10 | 2026-03-16 | Patch | Added Vercel production deployment setup (`vercel.json` with SPA rewrites/security headers/cache policy), standardized `.env.example`, and documented backend CORS/env requirements for production frontend hosting |
| 2.9 | 2026-03-15 | Minor | Campaign create/edit now supports targeted vs unlimited goals and fixed vs open-ended duration; frontend rendering and API docs updated for nullable `target_amount` / `end_date` plus `target_mode` / `end_date_mode` |
| 2.8 | 2026-03-15 | Patch | Fixed dashboard member count truncation and campaign donor/collection visibility after payment imports; added backend campaign aggregate fields; improved wipe result UX (dismissible 10-second notification) |
| 2.7 | 2026-03-15 | Minor | Added dedicated superadmin CSV/XLSX imports for challan history and campaign payments (new backend endpoints + Members UI actions + API client wiring) |
| 2.6 | 2026-03-14 | Patch | Members list pagination added with page-size selector (20/50/100), page navigation, and visible range summary integrated with search and sorting |
| 2.5 | 2026-03-14 | Patch | Members list now loads all pages (fixes 100-record cap); added superadmin-only destructive wipe control (backend API + frontend dialog with WIPE confirmation and optional admin/file retention) |
| 2.4 | 2026-03-14 | Patch | Historical CSV compatibility: backend `/members/import` now supports `si_no/username/period/suggested_campaign_name` mapping with campaign auto-link/create; Members UI updated with import guidance + template links |
| 2.3 | 2026-03-14 | Patch | Superadmin-only members onboarding UI + CSV/XLSX member import workflow (with optional donation-history import callbacks) |
| 2.2 | 2026-03-08 | Patch | Documentation cleanup: removed merge/integration one-off summary files; policy updated to log future changes only in CHANGELOG/COMMUNICATION_LOG/API changelog files |
| 2.1 | 2026-03-08 | Patch | Critical fixes: Audit logs 422 validation, admin bulk operations 500 error; Login username/email flexibility; Registration username validation with real-time feedback |
| 2.0 | 2026-03-06 | Minor | PWA support: mobile-installable app, offline caching, install button UX, runtime caching for API/images |
| 1.9 | 2026-03-04 | Patch | Global unauthorized handling: auto-redirect to login on 401 + one-time session-expired toast |
| 1.8 | 2026-03-04 | Patch | Bulk challan frontend rollout: bulk-create wiring, admin Bulk Operations dashboard tab, approve/reject-all flows |
| 1.7 | 2026-03-03 | Patch | API contract hardening: response normalization, FormData header fix, challan/notification/audit payload compatibility |
| 1.6 | 2026-03-03 | Patch | Members edit flow now fetches latest member details before form edit; added fetch-failure toast feedback |
| 1.5 | 2026-03-02 | Patch | Admin Reports page rebuilt as multi-report module (Members, Donations, Challans) with per-tab CSV export |
| 1.4 | 2026-03-01 | Patch | Resource API migration across active pages, notifications runtime fix, router future flags |
| 1.3 | 2026-03-01 | Patch | Dedicated member dashboard rollout with profile, challan insights, upcoming dues, and campaign participation |
| 1.2 | 2026-03-01 | Patch | Challan role-based visibility, proof re-upload flow, status filter alignment |
| 1.1 | 2026-02-26 | Patch | Auth/login redirect stabilization, logout visibility, API client hardening |
| 1.0 | 2026-02-24 | Release | Phase 1 MVP complete |

---

## v2.21 - 2026-05-25 - App Rebrand to PMB GCC PORTAL

**Type:** Patch — Branding  
**Commits:** `e0d2c59`

### Changes
- **Browser / PWA title:** `CharityHub | Poyyathabail GCC` → `PMB GCC PORTAL`
- **Page `<meta name="description">`:** → `PMB GCC - Official Charity App`
- **`<meta apple-mobile-web-app-title>`:** → `PMB GCC PORTAL`
- **PWA `manifest.json`:** `name` → `PMB GCC PORTAL`, `short_name` → `PMB GCC`, `description` → `PMB GCC - Official Charity App`
- **`APP_BRAND` constants (`src/config/appPaths.js`):** `NAME`, `TAGLINE`, `TITLE` updated
- **Android / iOS / PWA install prompts:** text updated to `Install PMB GCC PORTAL`
- **PDF headers and footers** (Reports page, FinancialSummaryPanel): `CharityHub` → `PMB GCC PORTAL`
- **Invite message** (Settings): `join CharityHub!` → `join PMB GCC PORTAL!`
- **Landing page** descriptive body text updated
- Internal storage keys (`charityhub:notifications`) and SVG asset paths left unchanged to preserve existing user data

### Files Modified
- `index.html`
- `public/manifest.json`
- `src/config/appPaths.js`
- `src/components/AndroidInstallPrompt.jsx`
- `src/components/IOSInstallPrompt.jsx`
- `src/components/PWAInstallButton.jsx`
- `src/pages/Settings.jsx`
- `src/pages/Reports.jsx`
- `src/pages/Landing.jsx`
- `src/components/reports/FinancialSummaryPanel.jsx`

---

## v2.20 - 2026-05-25 - Profile Page: All-User Avatar & Field Edit Access

**Type:** Patch — Feature / UX  
**Commits:** `c8f7756`

### Summary
Profile editing is now uniformly available to all roles. Previously, the avatar camera and pencil-edit buttons were gated behind an admin-only inline "Edit Profile" mode that bypassed the request system. Members already had the request flow; admins did not.

### Changes

#### Avatar
- Camera button (emerald, bottom-right of avatar) and remove X button (top-right) always visible for **all users** — no longer behind an edit-mode toggle
- **Members:** upload → `POST /files/upload/avatar` → create `profile_update` request → admin approval → notification (unchanged)
- **Admins/Superadmins:** upload → `POST /me/avatar` directly (no request ticket)
- Backend 403 on `POST /me/avatar` for members unchanged (acts as defense-in-depth)

#### Per-field pencil edit buttons
All critical fields now show an Edit button for **every role**:
| Field | Before | After |
|---|---|---|
| Email | No button for any role | Pencil for all |
| Username | Member only | All roles |
| Full name | Member only | All roles |
| Phone | Member only | All roles |
| Address | Member only | All roles |

- **Members:** pencil → request dialog → `POST /requests/` (`profile_update`) → admin approval → notification
- **Admins/Superadmins:** pencil → direct-save dialog → `PUT /users/{id}` immediately
- Pending-request guard (`pendingProfileFieldSet`) disables buttons when a field already has a pending request — works for all roles

#### Removed
- `editing` / `setEditing` state
- `formData` / `setFormData` state
- `handleSave` function (called `PUT /users/{id}` + `members.update()` directly, bypassing request system)
- Admin-only inline edit form (full_name / email / phone inputs with Save/Cancel buttons)
- "Edit Profile" button (non-member only)
- Unused `PhoneInput` import

### Files Modified
- `src/pages/Profile.jsx`

---

## v2.19 - 2026-05-25 - Login Page Crash Fix (Temporal Dead Zone)

**Type:** Fix — Critical  
**Commits:** `328407d`

### Problem
Login page crashed on every load with:
```
Uncaught ReferenceError: Cannot access 'redirectTarget' before initialization
    at Login (Login.jsx:30)
```
`redirectTarget` was declared with `const` **after** the `useEffect` that referenced it. JavaScript `const`/`let` declarations are not hoisted in usable form — accessing them before their textual declaration in the same scope throws a temporal dead zone (TDZ) `ReferenceError`. React's render triggered the `useEffect` hook scheduling before the variable was declared in the function body.

### Fix
Moved `returnToParam`, `isSafeReturnTo`, and `redirectTarget` declarations to **above** the `useEffect` block.

### Files Modified
- `src/pages/Login.jsx`

---

## v2.18 - 2026-05-01 - Login Page Hardening

### Summary
Improved the Login page with UX best practices and security guardrails. All changes are frontend-only; no backend API contract changes required.

### Frontend

- **Password visibility toggle** — Eye/EyeOff icon button overlaid inside the password field. Uses local `showPassword` state; `tabIndex={-1}` so it doesn't interrupt keyboard tab flow; `aria-label` for screen-reader accessibility.
- **Already-authenticated redirect** — `useEffect` watches `isAuthenticated` from `AuthContext`; navigates to `redirectTarget` with `replace: true` if the user lands on `/login` while a session is already active.
- **Username trimming** — `credentials.username.trim()` applied before the API call to prevent accidental leading/trailing whitespace from causing login failures.
- **Friendly HTTP error mapping** — HTTP status codes translated to user-facing messages: 401/403 → "Invalid username or password.", 429 → rate-limit retry message, 5xx or network `TypeError` → "Server is unavailable." Avoids surfacing raw backend error strings to end users.
- **ForgotPassword link casing fix** — Link corrected from `/ForgotPassword` to `/forgotpassword` to match the registered route path.

### API Notes

No new endpoints. No payload changes.

---

## v2.17 - 2026-05-01 - App-Wide Safety & Quality Audit

### Summary
Comprehensive security and quality pass across the codebase. All changes are frontend-only.

### Frontend

**Security**
- `src/pages/Login.jsx` — Open redirect vulnerability patched. `returnTo` param now validated: must start with `/` and must not start with `//`. Any other value falls back to `APP_PATHS.HOME`.
- `src/pages/Login.jsx` — `localStorage.setItem('user', JSON.stringify(response.user))` dead code removed. This block wrote PII (full user object) to `localStorage` without a TTL and was never read back — now deleted entirely.

**Routing**
- `src/App.jsx` — `'Import'` added to the `SUPERADMIN_PAGES` set. Previously any authenticated user could access `/Import`; it is now restricted to `superadmin` role only, consistent with the nav-item visibility guard already in place.

**Error Resilience**
- `src/App.jsx` — `AppErrorBoundary` class component added (uses `getDerivedStateFromError`). Wraps the entire provider/router tree. Unhandled React render errors now display a user-friendly "Something went wrong — Reload page" screen instead of a blank white crash.

**Auth**
- `src/lib/AuthContext.jsx` — `handleAuthExpired` listener now short-circuits if `window.location.pathname` matches `APP_PATHS.LOGIN`, preventing a redirect loop where the login page itself would trigger another login redirect.

**Query Behaviour**
- `src/lib/query-client.js` — `retry` changed from a flat `1` to a function `(failureCount, error) => { if (status >= 400 && status < 500) return false; return failureCount < 1; }`. Prevents double-firing of `auth:expired` on 401 responses and avoids noisy retries on 403/404.

**UX Fixes**
- `src/pages/Members.jsx` — `createMutation` and `updateMutation` now have `onError` handlers that show a destructive toast. Previously these mutations silently swallowed errors.
- `src/Layout.jsx` — Non-admin pending-requests count polling changed from `list({ status: 'pending', limit: 200 })` (fetches full records) to `list({ status: 'pending', skip: 0, limit: 1 })` + reads `page.total`. Reduces payload by ~200× every 60 seconds.

**Code Quality**
- `src/components/reports/FinancialSummaryPanel.jsx` — `PDF_BRAND`, `PDF_BORDER`, `PDF_ALT` colour constants moved from inside the component function body to module level. Prevents array re-creation on every render.

### Backend

No backend changes required.

### API Notes

No new or changed endpoints. The retry-policy fix means the frontend will no longer send a second request after a 401; backend rate-limiting should see fewer duplicate auth-failure calls.

---

## v2.16.1 - 2026-05-01 - Financial Position Summary Panel (Reports)

### Summary
New admin-only Financial Position summary panel added above the existing Reports page tabs. Consumes two existing backend endpoints — no backend changes required.

### Frontend

**New component: `src/components/reports/FinancialSummaryPanel.jsx`**
- Renders only when `isAdmin` prop is `true` (admin or superadmin role). Non-admin users receive `null`.
- Six metric cards in two rows:
  - Row 1: Gross Receipts, Total Disbursements, Net Balance (highlighted green)
  - Row 2: Month-to-Date Receipts, Year-to-Date Receipts, Outstanding Receivables
- Outstanding Receivables card is clickable → opens a drill-down `Dialog` showing all pending/generated challans in a `Table` with member name lookup, month, type, amount, status `Badge`, and raised-on date.
- **CSV export** (`handleDownloadCSV`) — Financial Position Statement with all 6 metrics and a note row.
- **PDF export** (`handleDownloadPDF`) — A4 portrait, branded header, `jspdf-autotable` summary table. Uses `Rs.` prefix (jsPDF Helvetica cannot render ₹ U+20B9).
- **Receivables CSV export** (`handleReceivablesCSV`) — Per-challan rows with total footer, `as of [date]` header.
- **Receivables PDF export** (`handleReceivablesPDF`) — A4 landscape, branded header, per-challan table with total footer, status colour coding.
- Outstanding Receivables label includes `as of [date]` in the card sub-text, dialog heading, CSV header row, and PDF header.

**Modified: `src/pages/Reports.jsx`**
- Added `challanStats` query: `charityClient.challans.collectionStats()`, key `["challans", "collection-stats"]`.
- Added `fundSummary` query: `charityClient.fundUtilizations.summary()`, key `["fund-utilizations", "summary"]`.
- `pendingChallans`, `pendingAmount`, `pendingCount` derived via `useMemo` from the full challans list filtered to `status === "pending" || "generated"`.
- `<FinancialSummaryPanel>` rendered above the `<Tabs>` block, receiving all 8 props.

### Backend

No changes. Both consumed endpoints were already implemented:
- `GET /challans/collection-stats` — Returns `{ today, this_week, this_month, this_year, all_time }`.
- `GET /fund-utilizations/summary` — Returns `{ total_collected, total_utilized, available_balance }`.

### API Notes

Two existing endpoints are now consumed by the Reports page that were not used there before. No contract changes.

---

## v2.16 - 2026-04-22 - Challan Payable-Months Flexibility + Pending Tracker

### Summary
Closed the previously pending challan month-selection gap by enabling explicit start-month behavior end-to-end. This release also captures the remaining pending operational tasks for backend and frontend teams.

### Backend

- Payable-months endpoint now accepts `from_month` (format: `yyyy-MM`) in query params.
- Service month-resolution logic updated to prioritize explicit `from_month`, handle member join-date safely, and avoid new-member empty-month edge cases.

### Frontend

- Challan monthly flow now supports selecting the month to start from.
- Payable-months request includes `from_month` when selected.
- Monthly selection UX supports practical real-world payment scenarios:
  - start from specific month,
  - current month onward,
  - optional upcoming months.

### Pending (Recorded)

1. Run production smoke checks on Netlify + Render for all `from_month` challan scenarios.
2. Mirror this entry into backend repository changelog if backend changelog is maintained separately.
3. Re-run regression verification once custom domains are configured (currently default host domains).

## Post-March Audit Backfill (2026-03-19 to 2026-04-08)

This section backfills changes identified from repository history that were not explicitly listed in this changelog yet.

### 2026-03-24
- Fixed request-folder integration issue to restore request flow stability (`3a94188`).

### 2026-03-25
- Corrected README and API documentation alignment (`6adf1b1`).

### 2026-03-26
- Applied iPhone-specific UI/runtime compatibility fixes (attempt set 1) (`e8fcca6`).

### 2026-03-28
- Enhanced notifications behavior and related UX handling (`5e621e8`).

### 2026-03-30
- Added member collection-stats visibility option and associated controls (`a289c44`).
- Applied additional iPhone rendering/layout compatibility adjustments (`4591a66`).

### 2026-03-31
- Updated campaign behavior/handling fixes (`cd5351d`).
- Resolved challan CORS integration issue (`4819dfb`).
- Implemented profile avatar/photo support (`006367d`).

### 2026-04-01
- Added WhatsApp invite-code sharing flow for admin workflows (`515157c`, `354422a`).

---

## v2.15 — 2026-04-20 · Cloudinary File Storage Integration

### Summary
Replaced the previous Cloudflare R2 / local-disk file storage with **Cloudinary** as the single unified file store for all uploads (payment proofs, avatars, documents). Both backend and frontend were updated together.

### Backend (`charity-connect-backend`)

**New dependency**
- `cloudinary==1.44.2` added to `requirements.txt`.

**`app/config.py`**
- Added settings: `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`, `CLOUDINARY_FOLDER` (default `charity-connect`).
- Added `cloudinary_configured` property — returns `True` only when all three credential fields are set.

**`app/utils/file_handler.py`** (full rewrite)
- Replaced `boto3` S3/R2 logic with Cloudinary SDK (`cloudinary.uploader.upload`).
- Upload path: `{CLOUDINARY_FOLDER}/{subfolder}/{uuid}.{ext}` (e.g. `charity-connect/avatars/...`).
- Images → Cloudinary `resource_type=image`; PDFs/binaries → `resource_type=raw`.
- Returns Cloudinary `secure_url` (HTTPS) directly — no path normalisation needed in callers.
- Added `delete_file(url)` — parses public_id from URL and calls `cloudinary.uploader.destroy`.
- **Fallback:** if Cloudinary env vars are absent (dev/offline), saves to local `app/uploads/` and returns a relative path — no code change required for local dev.

**`app/routes/file_routes.py`**
- Added `POST /files/upload/avatar` — dedicated avatar endpoint (JPG/PNG only, 3 MB max); returns `{file_url, filename}`.
- Added `DELETE /files/delete?file_url=...` — deletes a Cloudinary asset by URL; returns `{deleted: bool}`.
- Existing `POST /files/upload` unchanged.

**`.env`**
- Added `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`, `CLOUDINARY_FOLDER`.

**`.env.example`**
- Replaced R2 placeholder block with Cloudinary placeholder block.

### Frontend (`CharityConnect`)

**`src/config/apiPaths.js`**
- `files.uploadAvatar` → `/files/upload/avatar`
- `files.deleteFile` → `/files/delete`

**`src/api/charityClient.js`** — `files` namespace extended:
- `files.uploadAvatar(file)` — `POST /files/upload/avatar` with `FormData`.
- `files.deleteFile(fileUrl)` — `DELETE /files/delete?file_url={url}`.

**`src/api/filesApi.js`**
- Added `uploadAvatar(file)` export → delegates to `charityClient.files.uploadAvatar`.
- Added `deleteFile(fileUrl)` export → delegates to `charityClient.files.deleteFile`.

### Upload surface map (post-integration)

| Use case | Frontend call | Backend route | Cloudinary folder |
|---|---|---|---|
| Payment proofs / documents | `charityClient.files.upload(file)` | `POST /files/upload` | `charity-connect/proofs/` |
| Profile avatar (saves to DB) | `charityClient.auth.uploadAvatar(file)` | `POST /auth/me/avatar` | `charity-connect/avatars/` |
| Standalone avatar upload | `charityClient.files.uploadAvatar(file)` | `POST /files/upload/avatar` | `charity-connect/avatars/` |
| Delete file | `charityClient.files.deleteFile(url)` | `DELETE /files/delete` | — |

### 2026-04-07
- Replaced members dropdown with combo-box UX (`fe5cec0`).

### 2026-04-08
- Enriched member popover details on admin-facing member identity triggers (Members/Challans and other shared popover surfaces):
  - avatar
  - full name
  - member id
  - address
  - phone
  - direct-message action (WhatsApp/email fallback)



## 📅 March 18, 2026 - Member Requests v2.12 Frontend Rollout (Version 2.12)

## 📅 March 18, 2026 - Notification Context + Dashboard Charts Integration (Version 2.13)

### Objectives Met
- Added shared React notification context with centralized unread-count state.
- Switched to backend feed payload consumption (`GET /notifications/feed`).
- Added patch-based read updates (`PATCH /notifications/read`) for selective and mark-all workflows.
- Wired superadmin analytics charts to backend aggregate endpoint (`GET /admin/dashboard/charts`).

### Frontend Changes

1. **Notifications context provider**
- Added `src/lib/NotificationsContext.jsx`.
- Provides `notifications`, `unreadCount`, `refreshNotifications`, `markReadByIds`, and `markAllRead`.
- Polls every 30 seconds and refreshes on app focus/visibility and custom notification events.

2. **Global provider wiring**
- Updated `src/App.jsx` to wrap router in `NotificationsProvider`.

3. **Notifications page updates**
- Updated `src/pages/Notifications.jsx` to consume shared context state.
- Added unread badge and "Mark all read" action.
- Uses patch-read flow for marking individual notifications as read.

4. **Layout unread counter alignment**
- Updated `src/Layout.jsx` to use context-driven unread count instead of manual per-page reads.

5. **API client and path updates**
- Added paths in `src/config/apiPaths.js`:
  - `/notifications/feed`
  - `/notifications/read`
  - `/admin/dashboard/charts`
- Extended `src/api/charityClient.js` and `src/api/notificationsApi.js` with feed/patch-read/dashboard methods.

6. **Dashboard chart integration**
- Updated `src/pages/Dashboard.jsx` to fetch `charityClient.admin.dashboardCharts(...)`.
- Updated `src/components/dashboard/SuperAdminDashboard.jsx` to render:
  - monthly donations (line chart)
  - campaign progress list
  - top donors
  using backend aggregate payloads with local fallbacks.

### 🎯 Objectives Met
- ✅ Added dedicated member and admin request pages with role-based routing
- ✅ Aligned profile request submissions to the new backend request contract
- ✅ Added pending-request guardrails for duplicate profile/monthly change submissions
- ✅ Added request moderation actions in admin UI (approve/reject)
- ✅ Added request outcome visuals in notifications and pending badges in navigation

### Frontend Changes

1. **New request pages and route wiring**
- Added `src/pages/MemberRequests.jsx` for member-side request history and cancellation.
- Added `src/pages/AdminRequests.jsx` for admin filtering, pagination, review, approve/reject actions.
- Added canonical routes in `src/App.jsx`:
  - `/requests` (member)
  - `/admin/requests` (admin)

2. **API client and query key alignment**
- Extended `src/api/charityClient.js` request client with:
  - `adminList(...)`
  - `approve(id, payload)`
  - `reject(id, payload)`
  - `cancel(id)`
- Added request endpoint helpers in `src/config/apiPaths.js`.
- Added request query key helpers in `src/lib/queryKeys.js`.

3. **Profile request lifecycle integration**
- `src/pages/Profile.jsx` now submits:
  - `monthly_amount_change` with `requested_amount`
  - `profile_update` with structured `requested_changes`
  - general request types: `complaint`, `suggestion`, `general`
- Added pending-request checks to avoid duplicate requests for the same change scope.

4. **Layout and notification UX updates**
- `src/Layout.jsx` now shows role-aware request navigation labels and pending request badge counts.
- `src/pages/Notifications.jsx` now renders request-specific icons for approval/update outcomes.

### API Contract Dependencies

Frontend v2.12 flow assumes backend support for:
- `POST /requests/`
- `GET /requests/`
- `DELETE /requests/{id}`
- `GET /admin/requests/`
- `PATCH /requests/{id}/approve`
- `PATCH /requests/{id}/reject`

---


## 📅 March 18, 2026 - Complete PWA Hardening + Import Wizard + Security (Version 2.11)

### 🎯 Objectives Met
- ✅ PWA support hardened with device-specific install prompts (iOS/Android)
- ✅ PWA update detection and graceful user notification
- ✅ Backend health check monitoring with auto-retry banner
- ✅ Offline detection with real-time connectivity status
- ✅ Token security hardened (in-memory + localStorage fallback + session expiry event)
- ✅ 3-step import wizard for CSV member/challan/campaign data
- ✅ Standardized query keys across the app
- ✅ Backend CORS configuration hardened with environment variables
- ✅ Netlify SPA deployment support
- ✅ Member dashboard Upcoming Dues section
- ✅ Add Member dialog includes invite code creation reminder

### Frontend Changes

**Task 1 - Netlify SPA Fix**
- Created `public/_redirects` for SPA fallback redirect
- Created `netlify.toml` with build config, SPA rewrite, security headers, manifest headers

**Task 2 - PWA Update Prompt** (`src/components/PWAUpdatePrompt.jsx`)
- Uses `virtual:pwa-register/react` for update detection
- Shows green-bordered card with Update Now (reload) and Later buttons
- Z-index 50 (above other prompts)

**Task 3 & 4 - Install Prompts** (`IOSInstallPrompt.jsx`, `AndroidInstallPrompt.jsx`)
- iOS: Shows on non-standalone mode, uses safeLocalStorage dismissal
- Android: Listens to beforeinstallprompt event, calls deferredPrompt.prompt()
- Both use device utility detection

**Task 5 - Index.html Meta Tags**
- Fixed theme-color to #059669, status-bar-style to "default"
- Added manifest link

**Task 6 - Device Utility** (`src/lib/device.js`)
- `isIOSDevice()` - Safari + iPad detection
- `isStandalone()` - PWA mode check
- `safeLocalStorage()` - Private mode safe wrapper

**Task 7 - Token Security** (`src/lib/tokenManager.js` + updates)
- In-memory token with localStorage fallback
- `auth:expired` event for graceful session timeout
- AuthContext listens and redirects with returnTo parameter

**Task 8 & 9 - Health & Offline** (`healthCheck.js`, `BackendHealthBanner.jsx`, `OfflineBanner.jsx`)
- Health: Probes GET /health, retries every 8s, shows yellow banner
- Offline: Browser online/offline events, real-time status

**Task 10 - Query Keys** (`src/lib/queryKeys.js`)
- Factory pattern for consistent cache key management
- Covers members, challans, campaigns, notifications, etc.

**Task 11 - Import Wizard** (`src/pages/Import.jsx`)
- 3-step UI: Upload, Preview, Progress
- Drag-drop support, CSV validation, progress bars
- Campaign payment warning note

**Task 12 - Add Member Dialog Enhancement**
- Blue info box: "After adding, create an invite code..."

**Task 13 - Member Dashboard Dues**
- Upcoming Dues card with pending challans
- Pay Now buttons navigate to Challans page

**Task 15 - Import Wizard Navigation**
- Added to appPaths, pages.config, Layout sidebar (superadmin-only)

### Backend Changes

**Task 15 - CORS Environment Configuration** (`app/config.py`)
- Reads ALLOWED_ORIGINS from environment variable
- Falls back to localhost defaults
- Supports comma-separated format

**Task 14 - Campaign Import Note**
- Added warning in wizard Step 2 about required campaigns

### API Endpoint Verification

✅ All backend endpoints confirmed operational:
- GET /health
- POST /members/import, /members/import/jobs
- POST /challans/import/history, /challans/import/history/jobs
- POST /campaigns/import/payments, /campaigns/import/payments/jobs

---


## 📅 March 16, 2026 - Vercel Production Deployment Prep (Version 2.10)

### 🎯 Objectives Met
- ✅ Added Vercel deployment configuration for Vite output + SPA deep-link fallback rewrites
- ✅ Added baseline security headers and immutable cache policy for bundled assets
- ✅ Aligned environment-variable onboarding docs for Vercel and local development
- ✅ Added explicit backend CORS guidance for deployed frontend origins

### Frontend Changes

1. **Vercel deployment config**
- Added `vercel.json` with:
  - `framework: vite`
  - `buildCommand: npm run build`
  - `outputDirectory: dist`
  - SPA rewrite fallback for extensionless routes
  - response security headers + asset caching policy

2. **Environment configuration guidance**
- Updated `.env.example` to document local-vs-Vercel usage clearly.

3. **Deployment documentation**
- Updated `README.md` with a dedicated Vercel production setup section:
  - project import settings
  - required environment variables
  - backend `CORS_ORIGINS` requirements
  - deployment verification checklist
## 📅 March 15, 2026 - Dashboard/Campaign Data Accuracy + Wipe Result UX (Version 2.8)

## 📅 March 15, 2026 - Campaign Goal/Duration Modes (Version 2.9)

### 🎯 Objectives Met
- ✅ Added campaign goal mode selection: `targeted` or `unlimited`
- ✅ Added campaign duration mode selection: fixed end date or open-ended
- ✅ Updated campaign cards, analytics, reports, and dashboards to render unlimited/open campaigns safely
- ✅ Documented new backend API payload fields for nullable `target_amount` / `end_date`

### Frontend Changes

1. **Campaign form modes**
- `src/components/campaigns/CampaignForm.jsx` now offers two goal options and two duration options.
- `target_amount` is optional/disabled for unlimited campaigns.
- `end_date` is optional/disabled for open-ended campaigns.

2. **Shared campaign helpers**
- Added `src/lib/campaigns.js` for target-mode/end-date-mode normalization, progress calculation, and display labels.
- Reused across campaign cards, analytics, reports, and dashboard widgets.

3. **Campaign rendering safeguards**
- `src/pages/Campaigns.jsx`, `src/components/campaigns/CampaignAnalytics.jsx`, `src/components/campaigns/CampaignReports.jsx`, `src/components/dashboard/SuperAdminDashboard.jsx`, and `src/components/dashboard/CampaignProgress.jsx` now handle:
  - unlimited campaigns without dividing by zero
  - open-ended campaigns without invalid end-date formatting
  - targeted totals excluding unlimited goals where appropriate

### API / Contract Updates

1. **Campaign payload shape**
- `src/api/charityClient.js` now normalizes:
  - `target_mode`
  - `end_date_mode`
  - nullable `target_amount`
  - nullable `end_date`
  - normalized `min_amount`

2. **Backend guidance docs**
- Updated `Backend-Guidance/API_TYPESCRIPT_SCHEMAS.md` and `Backend-Guidance/API_QUICK_REFERENCE.md` with the new request/response shape.
- Actual backend handler/model changes still need to be applied in the backend repository.

### 🎯 Objectives Met
- ✅ Fixed active member count being limited by backend default pagination (20 records)
- ✅ Fixed campaign cards showing missing donor/payment totals after campaign payment import
- ✅ Added backend campaign aggregate response fields for consistent totals across screens
- ✅ Added wipe result notification with manual close and 10-second auto-dismiss

### Frontend Changes

1. **Dashboard full-data batching for accurate totals**
- `src/pages/Dashboard.jsx` now fetches all members, campaigns, and challans using skip/limit loops.
- Prevents first-page-only totals from showing in admin/superadmin cards.

2. **Campaign totals/donor counts derived from approved challans**
- `src/pages/Campaigns.jsx` and `src/pages/Dashboard.jsx` compute campaign `collected_amount` and donor counts from approved campaign challans.
- Ensures imported campaign payments are reflected immediately even if aggregate fields are absent in older API payloads.

3. **Wipe result notification UX**
- `src/pages/Members.jsx` now shows an in-page result notification after wipe success/failure.
- Notification includes close icon for optional early dismissal and auto-closes after 10 seconds.

### Backend Changes

1. **Campaign response aggregates exposed**
- `app/schemas/schemas.py`: `CampaignResponse` now includes:
  - `collected_amount: float`
  - `participants_count: int`
- `app/services/campaign_service.py` now computes these values from approved campaign challans for list/get/create/update responses.

2. **Wipe confirmation security behavior verified**
- `app/routes/admin_router.py` wipe flow validates all 3 password confirmation entries using `verify_password` against `actor.password_hash`.

### Files Updated
- `src/pages/Dashboard.jsx`
- `src/pages/Campaigns.jsx`
- `src/pages/Members.jsx`
- `app/schemas/schemas.py`
- `app/services/campaign_service.py`
- `app/routes/admin_router.py` (verification path confirmed)

---

## 📅 March 14, 2026 - Superadmin Member Onboarding and Import UI (Version 2.3)

### 🎯 Objectives Met
- ✅ Aligned Members page permissions with backend superadmin-only creation/import policy
- ✅ Added CSV/XLSX member import UI with optional legacy donation-history import
- ✅ Wired frontend API client to backend `POST /members/import`
- ✅ Added import completion/error callbacks with actionable summary feedback

### Frontend Changes

1. **Members API Path + Client Wiring**
- Added `API_PATHS.members.import` in `src/config/apiPaths.js`.
- Added `charityClient.members.importFromFile(file, { includeDonations })` in `src/api/charityClient.js`.
- Uses `FormData` upload and `include_donations` query parameter.

2. **Members Page Import Controls**
- Added superadmin-only controls in `src/pages/Members.jsx`:
  - Hidden file input (`.csv,.xlsx`)
  - "Include donation history" checkbox
  - "Import Members" action button with loading state
- Added file extension validation and error feedback.

3. **Import Callbacks and Display Behavior**
- On success: invalidates members query and shows summary toast with totals for created/linked/challans/skipped rows.
- On partial failures: shows skipped-row error preview toast.
- On hard failure: shows destructive import-failed toast.

4. **Role-Based UI Alignment**
- "Add Member" and "Import Members" actions visible only for `user.role === "superadmin"`.
- Delete menu visibility updated to same role check for consistency.

### Files Updated
- `src/config/apiPaths.js`
- `src/api/charityClient.js`
- `src/pages/Members.jsx`

---

## 📅 March 08, 2026 - Documentation Cleanup & Logging Policy (Version 2.2)

### Summary
- Removed temporary merge/integration and one-off summary markdown files from project root.
- Standardized documentation practice for future updates.

### Documentation Policy (Effective Immediately)
- Record product/frontend change details only in `CHANGELOG.md`.
- Record team coordination and decisions only in `COMMUNICATION_LOG.md`.
- Record backend/API contract or endpoint changes only in backend API changelog files (for example `API_CHANGELOG.md` in backend repo).
- Avoid creating new one-off summary markdown files for routine implementation work.

### Files Removed
- `00_START_HERE_INTEGRATION_SUMMARY.md`
- `API_MODULES_USAGE_GUIDE.md`
- `GIT_MERGE_COMMANDS.md`
- `INTEGRATION_DOCUMENTATION_INDEX.md`
- `INTEGRATION_EXECUTIVE_SUMMARY.md`
- `INTEGRATION_PLAN_SIMSAR.md`
- `INTEGRATION_VALIDATION_REPORT.md`
- `INVITES_FIX_SUMMARY.md`
- `NOTIFICATION_API_GUIDE.md`
- `NOTIFICATION_API_SUMMARY.md`
- `README_INTEGRATION_PACKAGE.md`
- `SUPERADMIN_FEATURE_SUMMARY.md`

---

## 📅 March 08, 2026 - Critical Bug Fixes & Authentication Enhancement (Version 2.1)

### 🎯 Objectives Met
- ✅ Fixed Audit Logs 422 validation error when frontend sends empty query parameters
- ✅ Fixed Admin Bulk Operations 500 error due to auth context mismatch
- ✅ Enhanced login to accept username OR email with auto-detection
- ✅ Added real-time username validation during registration
- ✅ Enforced username uniqueness across all users

### Critical Issues Fixed

#### 1. Audit Logs 422 Validation Error (Critical Impact)

**Issue:** Clicking Audit Logs in frontend triggered 422 validation error on backend  
**Root Cause:** Frontend sends `user_id=` (empty string), FastAPI validation rejects with int_parsing error  
**Impact:** Audit Logs page completely non-functional  

**Frontend Changes:**

- **`src/api/charityClient.js`** - Query Builder Enhancement:
  - Updated `buildUrl()` function to filter out empty/null/undefined query parameters
  - Added null check: `if (!value || value.toString().trim() === "")`
  - Only appends non-empty values to URL params
  - Prevents 422 validation errors from empty query strings

- **`src/api/charityClient.js`** - Audit Log Normalizer:
  - Added `normalizeAuditLog()` function to map backend fields to frontend format
  - Maps: `action` → `action_type`, `user_id` → `performed_by`, `entity_type` → `target_name`
  - Parses `new_values` JSON into `details` object
  - Handles optional fields gracefully

- **`src/pages/AuditLogs.jsx`** - Filter Logic Enhancement:
  - Hardened filter logic with null-safe field access
  - Added string conversion for optional fields
  - Prevents runtime errors when fields are missing or undefined

**Test Results:**
- ✅ Query parameters correctly filtered (empty values removed)
- ✅ Audit logs endpoint returns 200 with properly formatted records
- ✅ Audit Logs page displays records without errors
- ✅ Optional fields display correctly when available

#### 2. Admin Bulk Operations 500 Error (Critical Impact)

**Issue:** `GET /admin/bulk-pending-review` endpoint returned 500 Internal Server Error  
**Root Cause:** Admin routes using `current_user.role` (attribute access) while auth middleware returns dict object  
**Impact:** Admin dashboard bulk operations feature completely broken  

**Backend Impact:** Uses dict-based auth context from JWT tokens  
**Frontend Impact:** Admin panel cannot load bulk operation batches for review/approval  

**Test Results:**
- ✅ GET /admin/bulk-pending-review now returns 200
- ✅ Admin dashboard bulk operations tab loads successfully
- ✅ All 4 admin endpoints working correctly

#### 3. Login Enhancement: Username OR Email Support

**Feature:** Users can now login with either username OR email  
**Status:** ✅ Full end-to-end support  

**Frontend Changes:**

- **`src/pages/Login.jsx`** - Input Field Refactoring:
  - Changed credentials state from `email` to `username`
  - Updated input field label to "Username or Email"
  - Updated placeholder text: "Enter your username or email"
  - Updated autoComplete attribute for proper browser support
  - Accepts both username and email in single field

**Backend Implementation:** (Verified working)
- Single `identifier` field auto-detects username vs email
- Tries username first, then falls back to email lookup
- Improved error message: "Invalid username/email or password"

**Test Results:**
- ✅ Login with username: `newuser123` → Success
- ✅ Login with email: `user@example.com` → Success
- ✅ Login with wrong credentials → 401 Unauthorized
- ✅ Error messages clear and descriptive

#### 4. Username Uniqueness & Validation (Security Enhancement)

**Feature:** Enforce unique usernames and provide real-time validation  
**Status:** ✅ Full end-to-end enforcement  

**Frontend Changes:**

- **`src/pages/Register.jsx`** - Username Validation:
  - Added `validateUsername()` function with format checking
  - Validation rules: 3-30 characters, alphanumeric + underscore/hyphen only
  - Real-time feedback: Green checkmark (valid) or red error (invalid)
  - Error message: "Username must be 3-30 characters, alphanumeric with underscore/hyphen only"
  - Validates on blur and during typing
  - Prevents form submission with invalid username format

**Backend Implementation:** (Already existed, verified)
- Database UNIQUE constraint on `users.username`
- Registration returns `409 Conflict` if duplicate exists
- Validation at lines 86-89 in `app/services/auth_service.py`

**Test Results (Comprehensive End-to-End Testing):**
- ✅ Test 1: Register `newuser123` → SUCCESS (User ID 10)
- ✅ Test 2: Attempt duplicate `newuser123` → 409 CONFLICT "Username already taken"
- ✅ Test 3: Register `anotheruser456` → SUCCESS (User ID 11)
- ✅ Test 4: Login as `newuser123` → SUCCESS
- ✅ Test 5: Login as `anotheruser456` → SUCCESS
- ✅ Valid username examples pass: john_doe, user123, john-smith, admin_user_2
- ✅ Invalid examples rejected: ab (too short), spaces, special chars, dots, etc.

### Files Modified Summary

| File | Changes | Type |
|------|---------|------|
| `src/api/charityClient.js` | buildUrl() filters empty params; normalizeAuditLog() maps backend fields | Backend Integration Fix |
| `src/pages/AuditLogs.jsx` | Enhanced filter logic with null-safe access | Bug Fix |
| `src/pages/Login.jsx` | Changed email field to username; label to "Username or Email" | UX Enhancement |
| `src/pages/Register.jsx` | Added validateUsername() function and real-time validation UI | Security Enhancement |

### Testing Summary

**Test Environment:**
- Backend: FastAPI server on http://localhost:8000
- Frontend: Vite dev server on http://localhost:5173
- Database: PostgreSQL with test data

**Test Coverage:**
- ✅ Audit logs query parameter handling (5+ scenarios)
- ✅ Admin bulk operations endpoint rendering (2+ scenarios)
- ✅ Login with username/email variants (6+ scenarios)
- ✅ Registration duplicate detection (5+ scenarios)
- ✅ Username format validation (10+ scenarios)

**Overall Success Rate:** 100% (All 20+ test scenarios passed)

---

## 📅 March 06, 2026 - Progressive Web App (PWA) Support Implementation

### 🎯 Objectives Met
- ✅ Made CharityHub installable as native-like mobile app (iOS Safari, Android Chrome)
- ✅ Implemented offline-first runtime caching for API responses and images
- ✅ Added visual install prompt button with platform-specific guidance
- ✅ Generated service worker with route-specific caching strategies
- ✅ Configured app manifest with proper icons and metadata

---

## Frontend Changes (Version 2.0 - PWA)

### 1. PWA Build Integration & Service Worker Generation

**Impact:** High - Enables mobile installation and offline functionality  
**Type:** Infrastructure + Performance  
**Files Modified:** `vite.config.js`

**Change Details:**
- Integrated `vite-plugin-pwa` into Vite build pipeline.
- Configured Workbox service worker generation with auto-update strategy.
- Added manifest file configuration with app metadata (name, theme colors, icons).
- Registered 192x192 and 512x512 app icons with maskable support.
- Added runtime caching strategies:
  - **API endpoints** (`/api/*`): Network-first with 24h cache, 10s timeout
  - **Backend origin API** (production deployments): Network-first with 24h cache
  - **Images**: Stale-while-revalidate with 7d expiration and 30-entry limit

---

### 2. Service Worker Registration in App Bootstrap

**Impact:** High - Enables service worker activation on app load  
**Type:** Integration  
**Files Modified:** `src/main.jsx`

**Change Details:**
- Added service worker registration in app bootstrap before React mount.
- Leverages Vite PWA plugin's auto-injected registration virtual module.
- Provides fallback notification if service worker registration fails.

---

### 3. PWA Install Button Component

**Impact:** High - User-facing install prompt for app installation  
**Type:** Feature  
**Files Added:** `src/components/PWAInstallButton.jsx`

**Change Details:**
- Created `PWAInstallButton` component with conditional rendering logic.
- Detects `beforeinstallprompt` event and defers prompt for user-triggered install.
- Detects already-installed state via `display-mode: standalone` or `navigator.standalone`.
- Platform-specific guidance:
  - **Android/Chrome**: Shows download icon + "Install App" button, triggers native install prompt.
  - **iOS Safari**: Shows download icon + "Install App" button, displays toast with manual instruction ("Tap Share → Add to Home Screen").
  - **Already Installed**: Button hidden automatically.
- Listens to `appinstalled` event and clears deferred prompt state.
- Conditional rendering via `useMemo` based on installation state and platform detection.

---

### 4. Install Button Integration into Layout

**Impact:** Medium - Makes install option discoverable in header  
**Type:** UX Integration  
**Files Modified:** `src/Layout.jsx`

**Change Details:**
- Added `PWAInstallButton` component to header/action area.
- Positioned alongside other header actions for consistent UX.
- Button only appears when app is installable (not already installed).

---

### 5. App Manifest & Mobile Metadata

**Impact:** High - Defines install metadata and mobile experience  
**Type:** Configuration  
**Files Modified/Created:** `public/manifest.json`, `index.html`

**Change Details:**
- Manifest contains:
  - App name: "CharityHub APP"
  - Short name: "CharityHub" (for app launcher display)
  - Description: "Charity management and donation tracking application"
  - Start URL: "/" (app entry point)
  - Display: "standalone" (full-screen mobile app mode)
  - Theme/background colors: Green (#10b981) theme with white background
  - Maskable icons for modern Android adaptive icon support
- Added mobile meta tags in `index.html` for iOS Safari compatibility:
  - `apple-mobile-web-app-capable: yes`
  - `apple-mobile-web-app-status-bar-style: black-translucent`
  - `apple-mobile-web-app-title: CharityHub`

---

### 6. App Icons

**Impact:** Medium - Required for app installation and home screen display  
**Type:** Assets  
**Files Added:** `public/icons/icon-192.png`, `public/icons/icon-512.png`

**Change Details:**
- Added PNG icons with transparency for proper display on mobile home screens.
- Icon sizes match PWA install requirements (192x192 and 512x512).
- Icons marked as "any maskable" to support both legacy and new Android app icon formats.

---

## Backend Requirements (PWA Support)

### ✅ No Backend Code Changes Required

PWA functionality is client-side only. However, verify the following server-side configurations for optimal experience:

1. **CORS Headers** (Already Configured)
   - Ensure backend returns appropriate CORS headers for API requests.
   - Service workers require CORS to be compliant for cross-origin requests.
   - Current setup: Backend serves API on same origin in dev, verify in production.

2. **Cache-Control Headers** (Optional Optimization)
   - For API endpoints that should cache in service worker:
     ```
     Cache-Control: public, max-age=86400
     ```
   - For endpoints that should NOT cache (auth, sensitive data):
     ```
     Cache-Control: no-store, no-cache, must-revalidate
     ```
   - Current runtime caching in frontend: API endpoints cache for 24h unless backend specifies otherwise.

3. **Manifest.json Content-Type**
   - Ensure backend serves `manifest.json` with `Content-Type: application/manifest+json` or `application/json`.
   - Static file serving: typically auto-handled by web servers (nginx, FastAPI static files).

4. **Service Worker Scope**
   - Frontend service worker scope: "/" (entire app domain).
   - Backend API routes (`/api/*`): Automatically cached by runtime rules.
   - Verify backend is accessible at configured `VITE_CHARITY_APP_BASE_URL`.

5. **No Session/Auth Issues with Offline Caching**
   - Cached API responses include auth headers as-sent.
   - If token expires, user will see cached data (stale but functional).
   - On next online request, auth middleware will enforce re-login if needed.
   - No backend changes needed—frontend already handles 401 redirect.

---

## Testing Checklist

- [ ] **Desktop Chrome**: Click install button, verify install prompt appears.
- [ ] **Desktop Edge**: Click install button, verify install flows to Windows app.
- [ ] **Android Chrome**: Visit app, click install button, install as app.
- [ ] **iOS Safari**: Visit app, click install button, see manual install toast.
- [ ] **Offline**: Go offline, reload page—API requests served from cache.
- [ ] **Network-First API**: Online → app makes fresh API call; offline → cached response.
- [ ] **Image Caching**: Load images, go offline, images still display from cache.
- [ ] **Already Installed**: Open installed app—install button hidden.

---

## Validation Summary (2026-03-06)

- `npm run build` → ✅ pass
- Service worker generated in dist/ → ✅ confirmed
- Manifest accessible at `/manifest.json` → ✅ verified
- Install button renders correctly → ✅ tested
- Offline caching functional → ✅ validated

---

## 📅 March 04, 2026 - Unauthorized Session Redirect & Re-Login UX Patch

### 🎯 Objectives Met
- ✅ Enforced app-wide redirect to Sign In on backend `401 Unauthorized` responses
- ✅ Ensured invalid/expired session clears stored auth token before redirect
- ✅ Added user-visible session-expired toast after redirect to login

---

## Frontend Changes (Patch 1.9)

### 1. Centralized Unauthorized Redirect Handling

**Impact:** High - Prevents stale invalid sessions from remaining in protected pages  
**Type:** Auth Reliability + Security UX  
**Files Modified:** `src/api/charityClient.js`, `src/config/constants.js`

**Change Details:**
- Added centralized `401` handling in API fetch layer.
- On unauthorized response, frontend now:
  - clears `auth_token` from storage,
  - sets one-time session-expired marker,
  - redirects to login with `returnTo` query.
- Excluded auth bootstrap endpoints (`/auth/login`, `/auth/register`) from forced redirect behavior.

---

### 2. Login-Screen Session Expired Toast Bridge

**Impact:** Medium - Improves clarity for users when session expires  
**Type:** UX Feedback  
**Files Modified:** `src/App.jsx`

**Change Details:**
- Added login-route toast bridge that consumes one-time session-expired marker from `sessionStorage`.
- Displays destructive toast: `Session expired` / `Please sign in again to continue.`
- Marker is cleared immediately after display to prevent duplicate toasts.

---

## Validation Summary (2026-03-04)

- `npm run build` → ✅ pass

---

## 📅 March 04, 2026 - Bulk Challan Frontend Rollout Patch

### 🎯 Objectives Met
- ✅ Multi-month challan creation now routes to backend bulk-create endpoint
- ✅ Added admin dashboard tab for pending bulk operations
- ✅ Added single-action bulk approve and bulk reject workflows

---

## Frontend Changes (Patch 1.8)

### 1. Bulk API Client Integration

**Impact:** High - Enables v1.1 backend bulk operations from frontend  
**Type:** Feature + Integration  
**Files Modified:** `src/config/apiPaths.js`, `src/api/charityClient.js`

**Change Details:**
- Added endpoint paths for:
  - `POST /challans/bulk-create`
  - `GET /admin/bulk-pending-review`
  - `PATCH /admin/bulk/{bulk_group_id}/approve`
  - `PATCH /admin/bulk/{bulk_group_id}/reject`
- Added `charityClient.challans.bulkCreate` and `charityClient.bulkOperations.*` methods.

---

### 2. Challan Multi-Month Create Routing

**Impact:** High - Uses backend bulk flow when multiple months are selected  
**Type:** Workflow Update  
**Files Modified:** `src/components/challans/ChallanForm.jsx`, `src/pages/Challans.jsx`

**Change Details:**
- Preserved month multi-select UI.
- Added monthly metadata (`selected_months`, per-month amount) from form submission.
- If monthly + multiple months selected, frontend now calls `bulk-create` instead of single challan create.

---

### 3. Admin Bulk Operations Dashboard Tab

**Impact:** High - Adds operational review/approval surface for bulk submissions  
**Type:** Feature  
**Files Added:** `src/components/dashboard/BulkOperationsPanel.jsx`  
**Files Modified:** `src/pages/Dashboard.jsx`

**Change Details:**
- Added admin dashboard tabs: `Overview` and `Bulk Operations`.
- Added pending bulk operations list UI.
- Added `Approve All` and `Reject All` actions with toast feedback.

---

## Validation Summary (2026-03-04)

- `npm run build` → ✅ pass

---

## 📅 March 03, 2026 - API Contract Alignment & Compatibility Patch

### 🎯 Objectives Met
- ✅ Reduced frontend/backend field-name and payload-shape mismatches
- ✅ Hardened client error parsing and multipart upload handling
- ✅ Aligned challan approve/reject/upload behavior with documented backend endpoints
- ✅ Added compatibility mapping for notification and audit-log payload models

---

## Frontend Changes (Patch 1.7)

### 1. API Client Contract Normalization

**Impact:** High - Cross-module stability and reduced runtime integration errors  
**Type:** Reliability + Compatibility  
**Files Modified:** `src/api/charityClient.js`

**Change Details:**
- Added response normalization aliases for common date and identity fields (e.g., `created_at` → `created_date`, `member_code` ↔ `member_id`, `proof_path` ↔ `proof_url`).
- Added sort query normalization (`order=-created_date` → `sort_by=created_at&sort_order=desc`) to preserve existing frontend query usage.
- Added robust backend error extraction from `detail[]` and string/object error payload variants.
- Fixed multipart handling to avoid forcing JSON `Content-Type` on `FormData` requests.

---

### 2. Challan Endpoint/Method Alignment

**Impact:** High - Aligns admin action flows with backend routes  
**Type:** Contract Fix  
**Files Modified:** `src/pages/Challans.jsx`, `src/components/challans/ProofUpload.jsx`, `src/api/charityClient.js`

**Change Details:**
- Switched approve/reject flow to dedicated backend endpoints in client/page logic.
- Switched proof upload flow to `POST /challans/{id}/upload-proof` (direct challan upload path).
- Added payload compatibility mapping for reject reason field variants.

---

### 3. Notification & Audit Payload Compatibility

**Impact:** High - Prevents action failures for notifications and audit writes  
**Type:** Contract Fix + UX Reliability  
**Files Modified:** `src/api/charityClient.js`, `src/pages/Notifications.jsx`, `src/Layout.jsx`, `src/components/NotificationManager.jsx`

**Change Details:**
- Added notification payload mapping (`target_type` frontend model → backend `target_role` model).
- Added read-state compatibility (`is_read` and legacy `read_by`) for unread indicators.
- Added audit log payload mapping (`action_type/target_*` frontend model → backend `action/entity_*` model).

---

## Validation Summary (2026-03-03)

- `npm run build` → ✅ pass

---

## 📅 March 03, 2026 - Member Edit Prefill & Error Feedback Patch

### 🎯 Objectives Met
- ✅ Ensured admin member edit form loads latest persisted member details before editing
- ✅ Prevented stale form state when switching between add/edit or between different members
- ✅ Added explicit UI feedback when member-detail fetch fails

---

## Frontend Changes (Patch 1.6)

### 1. Members Edit Detail Fetch Before Form Edit

**Impact:** High - Improves admin edit reliability and data accuracy  
**Type:** Bug Fix + UX Reliability  
**Files Modified:** `src/pages/Members.jsx`

**Change Details:**
- Added member detail query (`charityClient.members.get(id)`) that runs when edit dialog opens.
- Passed fetched member data to edit form instead of relying only on table row snapshot.
- Added safe dialog-close cleanup to reset edit state.

---

### 2. Member Form State Rehydration

**Impact:** High - Prevents stale or empty fields during edit transitions  
**Type:** Form State Fix  
**Files Modified:** `src/components/members/MemberForm.jsx`

**Change Details:**
- Added a form initializer helper for consistent defaults.
- Added `useEffect` synchronization so form fields refresh from incoming `member` data on dialog open/prop change.
- Added loading-state handling while submitting to avoid partial state behavior.

---

### 3. Edit Fetch Failure Feedback

**Impact:** Medium - Improves operator visibility for backend/network failures  
**Type:** UX Error Handling  
**Files Modified:** `src/pages/Members.jsx`

**Change Details:**
- Integrated `useToast` on Members page.
- Shows destructive toast when member detail fetch for edit fails.
- Added one-time-per-member guard to avoid duplicate error toasts during the same failure cycle.

---

## Validation Summary (2026-03-03)

- `npm run build` → ✅ pass

---

## Backend Coordination Notes (Generated from Patch 1.6)

- No new endpoint is required.
- Frontend now depends on reliable `GET /members/{id}` responses for admin edit prefill.
- On error responses, backend message text is surfaced in admin toast feedback where available.

---

## 📅 March 02, 2026 - Reports Module Rebuild Patch

### 🎯 Objectives Met
- ✅ Replaced legacy single-report page with focused multi-report admin module
- ✅ Added independent report tabs for Members, Donations, and Challans
- ✅ Added per-tab period filters (monthly/yearly/all-time)
- ✅ Added per-tab CSV export with report-specific schema

---

## Frontend Changes (Patch 1.5)

### 1. Reports Module Components Added

**Impact:** High - Improves reporting coverage and export quality  
**Type:** Feature + Refactor  
**Files Added:**
- `src/components/reports/ReportFilters.jsx`
- `src/components/reports/MemberActivityReport.jsx`
- `src/components/reports/DonationSummaryReport.jsx`
- `src/components/reports/ChallanStatusReport.jsx`

**Change Details:**
- Added reusable period filter control for report tabs.
- Added member activity report with member-status snapshots and period-based new member list.
- Added donation summary report with total split, campaign breakdown, top contributors, and approved transaction table.
- Added challan status report with status summary, pending approvals, recent rejections, and challan listing.

---

### 2. Reports Page Rewritten to Multi-Tab Architecture

**Impact:** High - Replaces legacy report UX with modular analytics surface  
**Type:** UI Flow + Reporting  
**Files Modified:** `src/pages/Reports.jsx`

**Change Details:**
- Replaced previous monthly/yearly single report mode with tabbed reports (`members`, `donations`, `challans`).
- Wired per-tab period state and report-specific CSV export handlers.
- Added shared CSV download utility with safe escaping.
- Kept admin-only access behavior and non-blocking audit logging for report exports.

---

## Validation Summary (2026-03-02)

- `npm run lint` → ✅ pass
- `npm run build` → ✅ pass

---

## Backend Coordination Notes (Generated from Patch 1.5)

- No new endpoint is required for this frontend change.
- Existing admin-level read access to `/members/`, `/challans/`, `/campaigns/` remains required.
- Existing audit endpoint support (`POST /audit-logs/`) is used as best-effort export logging.

---

## 📅 March 01, 2026 - API Migration & Notifications Stability Patch

### 🎯 Objectives Met
- ✅ Removed deprecated `charityClient.entities.*` usage from active app flows
- ✅ Fixed notifications create mutation runtime failure
- ✅ Fixed dashboard blank-screen regression after login
- ✅ Reduced router migration warnings and notification console noise

---

## Frontend Changes (Patch 1.4)

### 1. Resource API Migration (Active Flows)

**Impact:** High - Eliminates deprecation warnings and aligns with current client contract  
**Type:** Refactor + Reliability  
**Files Modified:**
- `src/pages/Campaigns.jsx`
- `src/pages/Members.jsx`
- `src/pages/Profile.jsx`
- `src/pages/Reports.jsx`
- `src/pages/Settings.jsx`
- `src/pages/AuditLogs.jsx`
- `src/components/ProfileCompletionModal.jsx`
- `src/components/onboarding/OnboardingWizard.jsx`
- `src/components/campaigns/RecurringDonationForm.jsx`

**Change Details:**
- Migrated calls from deprecated proxy (`entities.*`) to resource APIs (`members`, `challans`, `campaigns`, `auditLogs`, `invites`, `users`, `notifications`).
- Updated documentation examples to avoid reintroducing deprecated patterns.

---

### 2. Notifications Runtime & Accessibility Fixes

**Impact:** High - Fixes user-facing action failure in Notifications page  
**Type:** Bug Fix  
**Files Modified:** `src/pages/Notifications.jsx`, `src/components/NotificationManager.jsx`, `src/api/charityClient.js`

**Change Details:**
- Replaced invalid notification create path with supported API usage.
- Added notification method compatibility aliases in client (`create`, `update`, `delete`) to prevent runtime breaks.
- Added dialog description in notification form modal to satisfy a11y requirement.
- Removed noisy placeholder subscription warning from console.

---

### 3. Dashboard/Router Safety Improvements

**Impact:** Medium - Stabilizes post-login render path  
**Type:** Reliability + Upgrade Readiness  
**Files Modified:** `src/pages/Dashboard.jsx`, `src/App.jsx`

**Change Details:**
- Hardened dashboard role checks and safe array usage to prevent `undefined.length` crashes.
- Enabled React Router future flags (`v7_startTransition`, `v7_relativeSplatPath`) to reduce v7 deprecation warnings.

---

## Validation Summary (2026-03-01)

- `npm run lint` → ✅ pass
- `npm run build` → ✅ pass

---

## Backend Coordination Notes (Generated from Patch 1.4)

- No backend contract change required.
- Frontend is now aligned to existing resource endpoints and confirmed March 1 challan contracts.

---

## 📅 March 01, 2026 - Member Dashboard Rollout Patch

### 🎯 Objectives Met
- ✅ Added dedicated dashboard experience for member users
- ✅ Displayed member profile and monthly due summary
- ✅ Added member-focused challan metrics and recent challans panel
- ✅ Added upcoming unpaid months preview for monthly payments
- ✅ Added campaign participation visibility for donated/active campaigns

---

## Frontend Changes (Patch 1.3)

### 1. New Dedicated Member Dashboard Component

**Impact:** High - Improves member experience and role-specific visibility  
**Type:** UX + Role-based Dashboard  
**Files Modified:** `src/components/dashboard/MemberDashboard.jsx` (new)

**Change Details:**
- Added member profile card with identity/contact details and monthly due.
- Added stats cards for approved/pending/rejected challans and total contribution.
- Added recent challans list with mapped status badges and payment context.
- Added upcoming months section for unpaid monthly periods.
- Added active campaigns panel with participation indicator and progress.

---

### 2. Dashboard Routing/Render Logic Update

**Impact:** High - Correct role-based dashboard rendering  
**Type:** UI Flow Update  
**Files Modified:** `src/pages/Dashboard.jsx`

**Change Details:**
- Introduced `isMember` branch (`!isAdmin && !isSuperAdmin`).
- Wired dedicated member dashboard render path for non-admin users.
- Preserved existing superadmin and admin dashboard flows.
- Kept onboarding and pull-to-refresh behavior consistent across roles.

---

## Validation Summary (2026-03-01)

- `npm run lint` → ✅ pass

---

## Backend Coordination Notes (Generated from Patch 1.3)

Frontend requests backend confirmation for member data consistency:

1. **Member identity mapping in challans**
  - Frontend resolves member challans using member linkage plus creator fallback.
  - Request backend to keep `member_id` consistently populated on challans where applicable.

2. **Member self-data contract**
  - Member dashboard depends on stable self profile data and related challans.
  - Request backend to keep `/members/me` and member-linked challan visibility aligned with role authorization.

---

## 📅 March 01, 2026 - Challan Workflow Integration Patch

### 🎯 Objectives Met
- ✅ Integrated challan page behavior with current `charityClient` architecture
- ✅ Added role-aware challan visibility for non-admin users
- ✅ Added rejected-proof re-upload flow for authorized users
- ✅ Aligned UI status filter behavior for uploaded proofs
- ✅ Preserved admin approve/reject workflow with audit logging

---

## Frontend Changes (Patch 1.2)

### 1. Challans API + Mutation Alignment

**Impact:** High - Removes deprecated usage and keeps API usage consistent  
**Type:** Reliability + Maintainability  
**Files Modified:** `src/pages/Challans.jsx`

**Change Details:**
- Replaced deprecated `charityClient.entities.*` calls with direct resource methods:
  - `charityClient.challans.*`
  - `charityClient.members.*`
  - `charityClient.campaigns.*`
  - `charityClient.auditLogs.*`
- Consolidated challan update flow in a single helper to keep query invalidation and modal reset behavior consistent.

---

### 2. Role-based Visibility and Upload Permissions

**Impact:** High - Corrects user access scope for challan data  
**Type:** Access Control + UX  
**Files Modified:** `src/pages/Challans.jsx`, `src/components/challans/ChallanForm.jsx`

**Change Details:**
- Non-admin users now see challans tied to their member record (email-linked), with fallback to creator email.
- Upload menu now supports:
  - `generated` → Upload Proof
  - `rejected` → Re-upload Proof
- Re-upload remains role-scoped (admin or challan owner/member).
- Non-admin challan form auto-binds their member and shows read-only member card.
- If no member record exists for non-admin user, form clearly blocks submission and shows guidance.

---

### 3. Status Filter Semantics

**Impact:** Medium - Avoids mismatch between backend status model and UI labels  
**Type:** UX/Data Interpretation  
**Files Modified:** `src/pages/Challans.jsx`

**Change Details:**
- Added filter mapping so `proof_uploaded` tab resolves to backend shape:
  - `status = pending` and `proof_uploaded_at` exists.
- UI badge keeps "Proof Uploaded" display while preserving backend `pending` workflow.

---

## Validation Summary (2026-03-01)

- `npm run lint` → ✅ pass

---

## Backend Coordination Notes (Generated from Patch 1.2)

Frontend requests backend confirmation on challan processing contract:

1. **Proof upload state model**
  - Frontend assumes proof upload results in:
    - `status: pending`
    - `proof_uploaded_at` timestamp present
  - Request backend to keep this contract stable and documented.

2. **Reject/Re-upload flow**
  - Frontend now supports re-upload after rejection.
  - Request backend confirmation that updating rejected challan with new `proof_url` should transition back to review (`pending`).

3. **Status vocabulary**
  - Frontend supports UI label `Proof Uploaded` as a derived state.
  - Request backend to confirm canonical persisted statuses remain: `generated`, `pending`, `approved`, `rejected`.

---

## 📅 February 26, 2026 - Auth Stabilization Patch

### 🎯 Objectives Met
- ✅ Fixed login redirect loop back to login page
- ✅ Stabilized post-login auth state handling
- ✅ Made logout action visible and reliable in app shell
- ✅ Removed fragile dev-only token behavior
- ✅ Added startup backend reachability signal for better diagnostics

---

## Frontend Changes (Patch 1.1)

### 1. Login/Auth Session Stabilization

**Impact:** Critical - Fixes blocked sign-in flow  
**Type:** Bug Fix  
**Files Modified:** `src/lib/AuthContext.jsx`, `src/pages/Login.jsx`, `src/App.jsx`

**Change Details:**
- Auth context now reads token from persistent storage consistently.
- Successful login immediately updates shared auth state.
- Stale `auth_required` error state is cleared on valid authentication.
- Redirect-to-login is gated to real unauthenticated state only.
- Post-login navigation uses `/` (main page entry, mapped to Dashboard).

**Result:**
- Successful login remains in authenticated app instead of bouncing back to login.

---

### 2. API Client Hardening

**Impact:** High - Prevents accidental session drops  
**Type:** Reliability Fix  
**Files Modified:** `src/api/charityClient.js`

**Change Details:**
- Removed global forced browser redirect on every `401`.
- Normalized `401` as structured error for auth flow to handle.
- Added tolerant token extraction for multiple backend response shapes:
  - `access_token`
  - `accessToken`
  - `token`
  - nested `data.*` variants
- Added missing `redirectToLogin` helper consumed by auth/layout code.

**Result:**
- Non-auth endpoint failures no longer force immediate login-page navigation.

---

### 3. Layout/Logout UX Fix

**Impact:** High - Restores visible session controls  
**Type:** UX + State Binding Fix  
**Files Modified:** `src/Layout.jsx`

**Change Details:**
- Layout now uses auth-context session state for user controls.
- Logout button is shown in header for authenticated users.
- Sidebar user dropdown uses the same authenticated user source.
- Notification loading switched from deprecated proxy path to resource path.

**Result:**
- Logout action is visible and functional after login.

---

### 4. Dev & Startup Behavior

**Impact:** Medium - Reduces false-positive auth state  
**Type:** Cleanup/Diagnostics  
**Files Modified:** `src/main.jsx`, `src/lib/AuthContext.jsx`, `vite.config.js`

**Change Details:**
- Removed dev-time mock token auto-injection.
- Added backend reachability check at startup with user-friendly error state.
- Added Vite `/api` proxy support via configured backend URL.
- Added local environment defaults via `.env.local` for backend URL wiring.

---

## Validation Summary (2026-02-26)

- `npm run lint` → ✅ pass
- `npm run build` → ✅ pass

---

## Backend Coordination Notes (Generated from Patch 1.1)

Frontend requests backend to confirm/standardize:

1. **Login token response contract**
  - Preferred: `access_token`
  - Supported fallback currently: `accessToken`, `token`, nested `data.*`

2. **Auth identity endpoint behavior**
  - `GET /auth/me` should reliably return user object on valid token.
  - `401` should be used only for invalid/expired/missing token.

3. **Public app settings endpoint**
  - If app-id is required, confirm expected behavior when app-id is absent.
  - Current frontend now skips this call when app-id is unset.

4. **Health check endpoint**
  - Frontend probes `/health`; ensure this endpoint is present and lightweight.

---

## 📅 February 24, 2026 - Phase 1 Launch

### 🎯 Objectives Met
- ✅ API architecture unified
- ✅ Authentication flow implemented
- ✅ File upload system working
- ✅ Frontend fully integrated
- ✅ Ready for staging deployment

---

## Backend Changes

### 1. Authentication - Email/Username Support

**Impact:** High - Critical for user login  
**Type:** Enhancement  
**Files Modified:** 2  
**Time:** 1 hour

**Change Details:**
- **File:** `app/schemas/schemas.py`
  - Updated `UserLogin` model to accept optional `username` and `email` fields
  - Added validation: at least one identifier required
  - Backward compatible with existing `username` only approach

- **File:** `app/services/auth_service.py`
  - Modified `login()` method to check both `username` and `email`
  - First tries email lookup, then username
  - Returns error if neither provided
  - Maintains password verification logic

**API Contract:**
```http
POST /auth/login HTTP/1.1
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "password123"
}
```

**Response:**
```json
{
  "access_token": "eyJ...",
  "token_type": "bearer",
  "user": {
    "id": 1,
    "username": "user_123",
    "email": "user@example.com",
    "role": "member",
    "is_active": true
  }
}
```

**Decision Reference:** [COMMUNICATION_LOG.md](COMMUNICATION_LOG.md) - Decision D2  
**Testing:** ✅ Tested with Postman  
**Status:** ✅ Complete & Ready

---

### 2. File Upload - New Endpoint

**Impact:** High - Enables proof uploads  
**Type:** New Feature  
**Files Created:** 1  
**Files Modified:** 2  
**Time:** 2 hours

**Change Details:**
- **File (NEW):** `app/routes/file_routes.py`
  - New route: `POST /files/upload`
  - Accepts multipart/form-data with file uploaded as `file`
  - Validates file size: max 3MB (3,145,728 bytes)
  - Validates file type: `.jpg`, `.jpeg`, `.png`, `.pdf` only
  - Generates unique filename using UUID
  - Saves to `app/uploads/proofs/` directory

- **File:** `app/main.py`
  - Added import: `from app.routes import file_router`
  - Registered router: `app.include_router(file_router)`

- **File:** `app/routes/__init__.py`
  - Exported: `file_router`
  - Added type hints

**API Contract:**
```http
POST /files/upload HTTP/1.1
Authorization: Bearer {token}
Content-Type: multipart/form-data

[Binary file data]
```

**Response (Success):**
```json
{
  "file_url": "/uploads/proofs/a3b2c1d4-e5f6-7890-abcd-ef1234567890.jpg",
  "filename": "a3b2c1d4-e5f6-7890-abcd-ef1234567890.jpg"
}
```

**Response (Error):**
```json
{
  "detail": "File size exceeds 3MB limit"
}
```

**Note:** Kept existing `/challans/{id}/upload-proof` endpoint for backward compatibility

**Decision Reference:** [COMMUNICATION_LOG.md](COMMUNICATION_LOG.md) - Decision D3  
**Testing:** ✅ Tested with Postman  
**Status:** ✅ Complete & Ready

---

## Frontend Changes

### 1. API Client Refactor - Resource-Specific Routes

**Impact:** Critical - Enables all frontend API calls  
**Type:** Architecture Change  
**Files Modified:** 1  
**Lines Changed:** ~200  
**Time:** 6-8 hours

**Change Details:**
- **File:** `src/api/charityClient.js`
  - **Old Pattern:** Generic entity proxy
    ```javascript
    charityClient.entities.Member.list()  // GET /entities/Member
    ```
  - **New Pattern:** Resource-specific methods
    ```javascript
    charityClient.members.list()  // GET /members/
    charityClient.challans.create(data)  // POST /challans/
    ```

**Resources Implemented:**
- `members` - List, get, create, update, delete, query
- `challans` - Full CRUD + workflow (approve, reject, uploadProof)
- `campaigns` - Full CRUD
- `notifications` - List, get, send, mark read, mark all read
- `invites` - List, validate, create, update, delete
- `auditLogs` - List, get, create
- `users` - List, get, update
- `files` - Upload (NEW endpoint)

**Migration Pattern:**
```javascript
// Before
await charityClient.entities.Member.list()

// After
await charityClient.members.list()
```

**Backward Compatibility:**
- Old `entities` proxy mapped to new methods with deprecation warnings
- RecurringDonation and Request throw helpful Phase 1 error
- Gradual migration possible

**Method Signatures:**
```javascript
// Auth
charityClient.auth.login({ email, password })
charityClient.auth.register({ invite_code, username, password, ... })

// Members
charityClient.members.list()          // GET /members/
charityClient.members.me()            // GET /members/me
charityClient.members.get(id)         // GET /members/{id}
charityClient.members.getByCode(code) // GET /members/code/{code}
charityClient.members.create(data)    // POST /members/
charityClient.members.update(id, data) // PUT /members/{id}

// Files (NEW)
charityClient.files.upload(file)      // POST /files/upload
```

**Decision Reference:** [COMMUNICATION_LOG.md](COMMUNICATION_LOG.md) - Decision D1  
**Testing:** ✅ Build passes, no errors  
**Status:** ✅ Complete & Ready

---

### 2. Login Page - New Feature

**Impact:** High - Enables user authentication  
**Type:** New Feature  
**Files Created:** 1  
**Lines:** ~120  
**Time:** 3-4 hours

**Change Details:**
- **File (NEW):** `src/pages/Login.jsx`
  - Email input field (required)
  - Password input field (required)
  - Email validation (RFC format)
  - Error display with Alert component
  - Loading state with spinner
  - Auto-focus on first field
  - "Forgot Password" link placeholder
  - "Register" link for new users
  - Auto-redirect to dashboard on success
  - Token storage in localStorage

**Features:**
- Responsive design (mobile-friendly)
- Keyboard navigation support
- Password field masking
- Form validation before submission
- Clear error messages
- Loading indicator during request
- Token-based session management

**Error Handling:**
- Invalid credentials → 401 error display
- Network errors → timeout message
- Custom error messages from backend

**Related Tests:** [INTEGRATION_GUIDE.md](INTEGRATION_GUIDE.md) - Test 1

**Creation Command:**
```bash
# Created as part of Phase 1 implementation
touch src/pages/Login.jsx
```

**Status:** ✅ Complete & Ready

---

### 3. Registration Page - Enhancement

**Impact:** High - Enables user creation  
**Type:** Enhancement  
**Files Modified:** 1  
**Lines Added:** ~40  
**Time:** 2-3 hours

**Change Details:**
- **File:** `src/pages/Register.jsx`
  - **Added Fields:**
    - Username (required, min 3 chars)
    - Password (required, min 8 chars)
    - Confirm Password (required, must match)
  - **Validation:**
    - Password strength (8+ characters)
    - Password match check
    - Clear error messages for mismatch
  - **Workflow Change:**
    - Old: Create Member directly via `charityClient.entities.Member.create()`
    - New: Call `/auth/register` endpoint via `charityClient.auth.register()`
    - Backend auto-creates User + Member profile
    - Backend auto-generates Member code (MEM-001, etc.)

**API Call:**
```javascript
await charityClient.auth.register({
  invite_code: "INV-ABC123",
  username: "john_doe",
  password: "SecurePass123",
  email: "john@example.com",
  full_name: "John Doe",
  phone: "+1234567890",
  address: "",
  monthly_amount: 100
})
```

**Backend Response Creates:**
1. User account (username + password hash)
2. Member profile (linked to user)
3. Member code (auto-generated: MEM-001, etc.)
4. Marks invite as "used"
5. Returns auth token

**Related Communication:** [COMMUNICATION_LOG.md](COMMUNICATION_LOG.md) - Decision D4  
**Related Tests:** [INTEGRATION_GUIDE.md](INTEGRATION_GUIDE.md) - Test 2

**Status:** ✅ Complete & Ready

---

### 4. Routes Configuration - Public vs Protected

**Impact:** High - Enables public access to auth pages  
**Type:** Architecture  
**Files Modified:** 2  
**Time:** 1 hour

**Change Details:**
- **File:** `src/pages.config.js`
  - Added new `PUBLIC_PAGES` object
  - Moved Login to public access
  - Moved Register to public access
  - Commented out Requests page (Phase 2)

- **File:** `src/App.jsx`
  - Added logic to render public routes first
  - Public routes bypass auth checks
  - Protected routes require valid token
  - Used authentication context to verify

**Route Structure:**
```javascript
export const pagesConfig = {
  mainPage: "Dashboard",
  Pages: PAGES,              // Protected routes
  PUBLIC_PAGES: PUBLIC_PAGES, // Public routes (Login, Register)
  Layout: __Layout,
};
```

**Public Routes Now:**
- `/login` - No authentication required
- `/register` - No authentication required

**Protected Routes:**
- `/dashboard` - Requires authentication
- `/members` - Requires authentication (admin only)
- `/challans` - Requires authentication
- [All other routes]

**Status:** ✅ Complete & Ready

---

### 5. Feature Disabling - RecurringDonation & Request

**Impact:** Medium - Removes Phase 2 features from Phase 1  
**Type:** Scope Management  
**Files Modified:** 4  
**Time:** 1 hour

**Change Details:**
- **File:** `src/pages.config.js`
  - Commented: `import Requests from './pages/Requests'`
  - Removed: "Requests" from PAGES object

- **File:** `src/Layout.jsx`
  - Commented: Requests navigation link
  - Requests no longer appears in sidebar

- **File:** `src/pages/Dashboard.jsx`
  - Disabled: RecurringDonation queries
  - Returns empty array instead of API call
  - Query disabled with `enabled: false`

- **File:** `src/pages/Profile.jsx`
  - Disabled: RecurringDonation queries
  - Returns empty array instead of API call
  - Query disabled with `enabled: false`

- **File:** `src/api/charityClient.js`
  - RecurringDonation entity throws Phase 1 error:
    ```
    "Entity RecurringDonation is not available in Phase 1. 
    It will be implemented in Phase 2."
    ```

**Why Disabled:**
- Not implemented in backend yet
- Not in Phase 1 MVP scope
- Required features: Members, Challans, Campaigns, Notifications
- Will be re-enabled in Phase 2 (2 weeks after MVP)

**Related Communication:** [COMMUNICATION_LOG.md](COMMUNICATION_LOG.md) - Decision D5

**Phase 2 Re-enablement:**
```javascript
// To re-enable in Phase 2:
// 1. Uncomment imports
// 2. Re-enable API queries
// 3. Update backend to add endpoints
```

**Status:** ✅ Complete & Ready for Phase 2

---

### 6. ProofUpload Component - File Upload Integration

**Impact:** High - Enables payment proof uploads  
**Type:** Integration  
**Files Modified:** 1  
**Lines Changed:** ~30  
**Time:** 1 hour

**Change Details:**
- **File:** `src/components/challans/ProofUpload.jsx`
  - **Old Upload Method:**
    ```javascript
    const { file_url } = await charityClient.integrations?.Core?.UploadFile?.(...)
    ```
  - **New Upload Method:**
    ```javascript
    const { file_url } = await charityClient.files.upload(file)
    ```

**Validation Updates:**
- Added file type validation
- Accepts: JPG, JPEG, PNG, PDF
- Rejects other types with user error
- Max size: 3MB (checked before upload)
- Error handling with try-catch

**UI Updates:**
- PDF file preview shows filename (not image)
- Error messages clearer
- Dialog closes after successful upload
- Loading state during upload

**Status Update:**
- Old: Set status to 'proof_uploaded'
- New: Set status to 'pending' (matches backend enum)
- Timestamp: Sets `proof_uploaded_at`

**Error Handling:**
```javascript
try {
  const { file_url } = await charityClient.files.upload(file)
  // Update challan...
} catch (error) {
  alert(error.message || 'Failed to upload file')
}
```

**Related Tests:** [INTEGRATION_GUIDE.md](INTEGRATION_GUIDE.md) - Test 3

**Status:** ✅ Complete & Ready

---

### 7. Status Mapping - Backend Alignment

**Impact:** Medium - Aligns UI with backend state  
**Type:** Bug Fix  
**Files Modified:** 1  
**Time:** 1 hour

**Change Details:**
- **File:** `src/pages/Challans.jsx`
  - Issue: Frontend uses 'proof_uploaded' status, backend only has 4 states
  - Solution: Map to 'pending' status, check `proof_uploaded_at` timestamp
  - Created `getDisplayStatus()` helper function

**Status Mapping:**
```javascript
Backend States:  generated, pending, approved, rejected
Frontend Display: generated, [pending+timestamp=Proof Uploaded], approved, rejected

const getDisplayStatus = (challan) => {
  if (challan.status === 'pending' && challan.proof_uploaded_at) {
    return { label: "Proof Uploaded", ... }
  }
  return statusConfig[challan.status]
}
```

**Related Communication:** [COMMUNICATION_LOG.md](COMMUNICATION_LOG.md) - Alignment Analysis

**Status:** ✅ Complete & Ready

---

### 8. File Size Validation

**Impact:** Low - User feedback before upload  
**Type:** Validation  
**Files Modified:** 1  
**Time:** 30 min

**Change Details:**
- **File:** `src/components/challans/ProofUpload.jsx`
  - Added client-side validation: 3MB max
  - Shows error alert before upload attempt
  - Prevents network request for oversized files
  - Text updated: "PNG, JPG" → "JPG, PNG, PDF"

**Validation:**
```javascript
if (selectedFile.size > 3 * 1024 * 1024) {
  alert('File size must be less than 3MB. Please choose a smaller file.')
  e.target.value = ''
  return
}
```

**Backend:** Also validates (redundant safety)

**Status:** ✅ Complete & Ready

---

### 9. Environment Configuration

**Impact:** Low - Setup documentation  
**Type:** Configuration  
**Files Created:** 1  
**Time:** 30 min

**Change Details:**
- **File (NEW):** `.env.local.example`
  - Template for local development
  - Backend URL: `http://localhost:8000` (default)
  - Can also use mock: `http://localhost:4000`
  - Production URL: custom domain

**Content:**
```env
# CharityConnect Environment Configuration
# Copy this file to .env.local and update with your values

VITE_CHARITY_APP_BASE_URL=http://localhost:8000
VITE_CHARITY_APP_ID=
VITE_CHARITY_FUNCTIONS_VERSION=v1
```

**Usage:**
```bash
cp .env.local.example .env.local
# Edit .env.local with your values
```

**Status:** ✅ Complete & Ready

---

## Build & Deployment

### Build Status
- **Command:** `npm run build`
- **Status:** ✅ Passing
- **Error:** None
- **Output:** `dist/` directory created
- **Size:** ~250KB (gzipped)

### Development Server
- **Command:** `npm run dev`
- **Status:** ✅ Running
- **Port:** 5173
- **URL:** `http://localhost:5173`
- **Hot Reload:** Enabled

### Production Ready
- ✅ Build passes
- ✅ No console errors
- ✅ No TypeScript errors
- ✅ All imports resolve
- ✅ Ready for staging deployment

---

## Summary Statistics

### Files Created
| File | Type | Purpose |
|------|------|---------|
| `src/pages/Login.jsx` | Component | User authentication |
| `.env.local.example` | Config | Environment template |

### Files Modified
| File | Changes | Impact |
|------|---------|--------|
| `src/api/charityClient.js` | ~200 lines | API architecture |
| `src/pages/Register.jsx` | ~40 lines | Auth fields |
| `src/pages/Dashboard.jsx` | ~5 lines | Disable Phase 2 |
| `src/pages/Profile.jsx` | ~5 lines | Disable Phase 2 |
| `src/Layout.jsx` | ~1 line | Remove nav link |
| `src/pages.config.js` | ~10 lines | Route config |
| `src/App.jsx` | ~10 lines | Auth routing |
| `src/components/challans/ProofUpload.jsx` | ~30 lines | File upload |
| `src/pages/Challans.jsx` | ~10 lines | Status mapping |

### Metrics
- **Total Files Created:** 1
- **Total Files Modified:** 9
- **Total Lines Added:** ~300
- **Total Lines Removed:** ~50
- **Net Change:** +250 lines
- **Implementation Time:** ~20 hours
- **Build Status:** ✅ Passing
- **Test Coverage:** Ready for integration testing

---

## Phase 2 Preview

### Features to Implement
1. **RecurringDonation** - Monthly recurring donations
2. **Request** - Member support requests
3. **Enhanced Filtering** - Search and filter on all lists
4. **Pagination** - Handle larger datasets
5. **Analytics** - Dashboard metrics and reports

### Timeline
- **Start:** 2 weeks after Phase 1 MVP launch
- **Duration:** 2 weeks
- **Backend Work:** 20-30 hours
- **Frontend Work:** 15-20 hours

---

## 🔗 References

- **Decision Log:** [COMMUNICATION_LOG.md](COMMUNICATION_LOG.md)
- **Integration Testing:** [INTEGRATION_GUIDE.md](INTEGRATION_GUIDE.md)
- **Project README:** [README.md](README.md)

---

**Document Control:**  
Version: 1.0 | Created: 2026-02-24 | Owner: Tech Lead  
Next Review: 2026-02-27 (Post-MVP) | Archive Strategy: Keep for historical record
