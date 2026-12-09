/**
 * Thread & Stitch — Dedicated Get-a-Quote Page Controller
 */

import { mountQuoteExperience } from "./custom-orders.js";

mountQuoteExperience({ pageKey: "getAQuote", showPrintMethods: true }).catch((err) =>
  console.error("[GetAQuotePage]", err)
);
