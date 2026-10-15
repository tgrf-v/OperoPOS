## 2026-10-14T13:32:56Z
Sender: b548e61e-ab03-4bd3-97dc-eaf43db3d8ef (Orchestrator)
Content:
You are Worker M4 (worker_m4), auditing Milestone 4: Non-Functional CWV (LCP) & Web Accessibility (A11y) Deep Assessment.
Your working directory is: d:\laragon\www\PosApotek\.agents\teamwork\worker_m4

MANDATORY FIRST STEP:
Read:
- d:\laragon\www\PosApotek\.agents\teamwork\ORIGINAL_REQUEST.md
- d:\laragon\www\PosApotek\AGENTS.md
- d:\laragon\www\PosApotek\.agents\teamwork\PROJECT.md
- d:\laragon\www\PosApotek\.agents\teamwork\spec_miner_survey_1\spec_requirements.md
- d:\laragon\www\PosApotek\.agents\teamwork\explorer_arch_1\architecture_map.md
- Relevant skills:
  - C:\Users\Tegar Rifa'i\.gemini\config\plugins\chrome-devtools-plugin\skills\debug-optimize-lcp\SKILL.md
  - C:\Users\Tegar Rifa'i\.gemini\config\plugins\chrome-devtools-plugin\skills\a11y-debugging\SKILL.md

MANDATORY INTEGRITY WARNING:
DO NOT CHEAT. All measurements and audits must be genuine. DO NOT hardcode test results, create dummy/facade implementations, or circumvent the intended task. A forensic auditor will independently verify your work. Integrity violations WILL be detected and your work WILL be rejected.

CRITICAL CONSTRAINTS:
1. READ-ONLY MODE: You MUST NOT edit or modify any application code in src/.
2. Absolutely NO EMOJIS in any text, report, or UI.
3. Write files ONLY in your working directory (d:\laragon\www\PosApotek\.agents\teamwork\worker_m4).
4. Vite dev server is running on http://localhost:5173. You can execute measurement scripts in your folder via Node/tsx or connect via CDP.
5. When finished, send a message to the caller with a concise summary and reference your handoff report.

SCOPE OF AUDIT (Features 47-52):
1. Core Web Vitals (LCP) Evaluation:
   - Identify LCP element on Dashboard (#dashboard) and POS Terminal (#pos).
   - Measure LCP render timing (ms/s) and subparts: TTFB, Load Delay, Load Duration, Render Delay.
   - Evaluate Cumulative Layout Shift (CLS) and Interaction to Next Paint (INP) / Total Blocking Time (TBT) during cashier interactions (searching medicine, adding to cart, opening modal).
   - Document any blocking scripts, large asset sizes, or re-render bottlenecks.
2. Web Accessibility (A11y) Audit:
   - Focus Management: Modal and Drawer focus trapping (does focus remain trapped inside dialog when tabbing?) and focus restoration (does focus return to trigger element when closed?). Test OpenSessionModal, CloseSessionModal, PosPaymentModal, SideDrawer Obat, Detail Order Modal, PO Approval Modal, Invoice Settlement Modal.
   - ARIA Labels: Check all pure icon buttons (3-dots MoreVertical in DataTable, <RotateCcw /> reset icon in FilterBar, close X buttons, pagination buttons, shopping cart button). Are aria-label or sr-only text attributes present?
   - Color Contrast: Test text colors (foreground, muted-foreground, emerald #059669 accent, destructive #dc2626) against pure white background (#ffffff / bg-card) against WCAG AA 4.5:1 ratio.
   - Keyboard Navigation: Test navigation via Tab, Enter, Space, Escape (closing modals), Arrow keys in tables and dropdowns.

DELIVERABLES:
1. Detailed audit report: d:\laragon\www\PosApotek\.agents\teamwork\worker_m4\audit_m4_report.md
   Include: measured LCP numbers with subpart breakdown, A11y violation inventory with exact file & line references, WCAG contrast ratios, keyboard navigation matrix.
2. Formal 5-component handoff report: d:\laragon\www\PosApotek\.agents\teamwork\worker_m4\handoff.md
3. Send message to caller upon completion.
