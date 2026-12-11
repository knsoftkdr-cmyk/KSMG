# End-to-end acceptance test (customer portal)

Run with a test customer account and a sales account, Razorpay in TEST mode.
Pass = the same RFQ number appears on every screen and the "Next:" line plus the gold next-action button change at every step.

| # | Who | Action | What you should see |
|---|-----|--------|---------------------|
| 1 | Customer | Start a quote while signed out, then "Sign in with Google" | Back on the quote form with every entry intact |
| 2 | Customer | Send the request | "Quote request received", reference + Copy reference, "View this request" opens the same RFQ |
| 3 | Customer | My requests | Row shows title, RFQ, date, status "Received"; search finds it by RFQ |
| 4 | Sales | Send a question ("Ask the customer for details") | Customer sees "Details needed" and a Send details button |
| 5 | Sales | Create and send quote v1 (add Confirmed terms) | Customer gets an email; request shows "Quote ready", button "Review quote" |
| 6 | Sales | Create and send quote v2 | v1 shows "Superseded by v2"; v1 PDF is stamped SUPERSEDED |
| 7 | Customer | Accept v2 | Next button becomes "Upload PO"; "Download accepted PDF (as accepted)" appears |
| 8 | Customer | Upload PO | PO shows filename, upload date, "Received, under review"; button disappears |
| 9 | Sales | "Ask for correction" on the PO | Customer is emailed; button becomes "Replace PO" with the correction note |
| 10 | Customer | Upload a corrected PO | Correction notice clears |
| 11 | Sales | Accept PO, set Confirmed delivery date, upload invoice (amount = quote total) | Customer sees both delivery dates labelled "Requested" and "Confirmed"; button "Pay invoice" |
| 12 | Sales | (Negative test) upload an invoice whose amount differs and give no reason | Customer sees NO Pay button, only the "being checked" message |
| 13 | Customer | Pay the confirmed balance (Razorpay test card) | "Paid" with time and transaction reference; invoice shows balance due 0 |
| 14 | Customer | Download receipt | PDF with the same RFQ, invoice number, amount, transaction reference |
| 15 | Sales | Mark dispatched | Customer is emailed; button "Confirm delivery" |
| 16 | Customer | Confirm delivery | Status Delivered; button "Reorder" |
