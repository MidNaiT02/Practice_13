# Practice Work #12 - Code-Based vs. Low-Code Solutions

**Project:** Smart Campus Room Availability Checker
**Platforms Compared:** Code-Based (Bolt.new / React) vs. Low-Code (Appsmith)
**Date:** 2026-11-24
**Author Role:** Senior Software Engineering Auditor

---

## 1. Executive Summary

The Smart Campus Room Availability Checker is a single-purpose application that evaluates whether a campus room can be booked for a requested time slot. Its availability logic is governed by a deterministic rule engine encoding six acceptance criteria (AC1–AC6): rejecting past or invalid time intervals (AC1), enforcing a 120-minute maximum duration (AC2), rejecting blocked rooms (AC3), rejecting overlapping bookings while allowing endpoint-touching ones (AC4), returning an Available/Unavailable verdict without mutating the booking fixtures (AC5), and preserving clear, responsive UI feedback on both desktop and mobile (AC6). Supporting filter requirements (F1–F5) further constrain the catalog by capacity, equipment, blocked-room exclusion, empty-state presentation, and automatic availability refresh on room selection.

To evaluate the trade-offs between hand-coded and visually-assembled delivery models, the same functional specification was implemented twice: once as a code-based React/TypeScript application scaffolded in Bolt.new, and once as a low-code application assembled in Appsmith. This report compares the two implementations against six engineering criteria, reviews the security posture of each platform in light of Lecture #12, and concludes with a recommendation for production deployment.

---

## 2. Comparison Criteria

The table below contrasts the two implementations across the dimensions most relevant to a maintainable, secure campus system. Where a comparison cell references the rule engine or acceptance criteria, the source of truth is the shared specification (AC1–AC6, F1–F5) documented in the code-based project's `AGENTS.md` and risk-review artifacts.

| Criterion | Code-Based (Bolt.new) | Low-Code (Appsmith) |
|---|---|---|
| **Functional Correctness (Coverage of AC1–AC6)** | Full coverage is enforced by a single deterministic rule engine (`evaluateAvailability`) that is the sole authority for the verdict. AC1–AC5 are encoded in pure, unit-tested TypeScript; AC6 is realized through hand-authored responsive Tailwind UI with dedicated components for room selection, time controls, the timeline, the result panel, and the explanation panel. A 58-test suite guards the rule logic and regression behavior, so a verdict cannot silently drift from the specification. | AC1–AC6 can be reproduced by wiring Appsmith queries, JavaScript snippets, and widget visibility rules, but the rules live across multiple widget property bindings and inline scripts rather than in one auditable module. There is no native equivalent to the unit-test suite guarding AC1–AC5, so regression coverage depends on manual verification or platform-level test features that are not part of the core free tier. |
| **Time to First Working Prototype** | Longer. The code-based path requires scaffolding the Vite project, defining TypeScript types, authoring the rule engine, building each UI component, and wiring the test suite before a demonstrable prototype exists. | Shorter. Appsmith's drag-and-drop canvas, pre-built widgets, and bound data sources allow a clickable prototype to be assembled in a fraction of the time, with availability logic expressed as inline JavaScript on widget events. |
| **Customization & Data Portability** | High. The entire codebase is portable standard React/TypeScript that can be hosted on any static host or Node runtime. Data fixtures are plain TypeScript modules that can be swapped for a real API or database (e.g., Supabase) without touching the rule engine. | Constrained by the platform. Data bindings use Appsmith's datasource abstractions, and custom logic is expressed in platform-specific JavaScript editors. Exporting the application to a non-Appsmith runtime is not a supported first-class operation, which raises the cost of later migration. |
| **Maintainability & Version Control** | Strong. Source files are plain text under standard file-layout conventions, suitable for Git-based version control, code review, branching, and CI. The presence of `AGENTS.md`, a `verify` script chaining lint/typecheck/test/build, and a regression-test policy means both human and AI agents can make changes with auditable evidence. | Weaker. Application definition is stored in Appsmith's project format and exported as JSON; while version control of the export is possible, line-level diffs are opaque, and meaningful code review of widget bindings is impractical. There is no equivalent to the `npm run verify` quality gate. |
| **Security Controls (SAST/DAST/SCA vs. Platform Security)** | Developer-owned. The code-based project is subject to ESLint static analysis, TypeScript type checking, and can be wired into SAST/DAST/SCA pipelines (e.g., GitHub Actions). The current static source audit confirmed zero matches for `dangerouslySetInnerHTML`, `innerHTML`, `fetch`, `localStorage`, or open-redirect sinks, and the app holds no secrets because it uses mock fixtures with no backend. | Platform-owned. Appsmith provides managed encryption, datasource credential storage, and RBAC at the platform level, reducing the operator's manual security burden. However, application-level input validation and business-logic safety remain the developer's responsibility, and conventional SAST/DAST tooling does not integrate naturally into the low-code authoring flow. |
| **Cost & Hosting Limits (Free tier vs. Bolt deployment)** | The code-based build artifact is a static bundle that can be deployed to any free or low-cost static host; Bolt.new provides the scaffold and a deployment path. Ongoing cost is driven by hosting and any chosen backend, not by a per-seat authoring license. | Appsmith's free tier supports development and limited usage, but production scaling, dedicated hosting, and advanced collaboration features move to paid plans. The cost model is tied to the platform rather than to the application's own resource footprint. |

---

## 3. Security Review (Lecture #12)

Lecture #12 frames security across three principal defect classes relevant to this comparison: injection (SQL and command injection), cross-site scripting (XSS), and secrets management. The two platforms address these classes differently because they sit at different points on the control spectrum.

### 3.1 Code-Based (Bolt.new / React)

The code-based implementation relies on standard framework-level protections layered with explicit input validation and a deliberately reduced attack surface.

- **SQL Injection:** Not applicable in the current build. The application has no database, no `fetch` calls, and no network layer; all data originates from static TypeScript fixtures. If a backend such as Supabase were introduced, parameterized queries and Row-Level Security policies would be required, but no such surface exists today.
- **XSS:** React escapes interpolated values by default, and a source-level audit confirmed zero uses of `dangerouslySetInnerHTML` or `innerHTML`. Booking titles, room names, and building names rendered from fixtures are therefore escaped at render time, preventing script injection through displayed data.
- **Secrets:** The application contains no API keys, tokens, or credentials. Because there is no backend integration, there is no secret material to leak, and no client-side storage (`localStorage`, `sessionStorage`) is accessed. This is a deliberate design property of the mock-data phase, not an omission.
- **Input Validation:** Time inputs are constrained by the `type="time"` browser control and validated by `validateInterval`, which enforces the `0 <= start < end <= 1440` bounds required by AC1 before any availability decision is made.

### 3.2 Low-Code (Appsmith)

The Appsmith implementation shifts most infrastructure-level security responsibility onto the platform, but does not eliminate the developer's responsibility for application-level correctness.

- **SQL Injection:** Appsmith's datasource connectors use parameterized bindings for supported queries, which mitigates classical SQL injection at the platform layer. However, any inline JavaScript that concatenates user input into a query string reintroduces the risk, so query construction must still be reviewed.
- **XSS:** The platform renders widget content through its own component layer rather than raw DOM writes, which limits straightforward XSS. Custom HTML widgets or inline scripts that bind user input directly into markup can still create injection sinks and must be validated.
- **Secrets:** Appsmith stores datasource credentials in encrypted form and manages them at the workspace level, removing the need to place secrets in client-visible code. This is a genuine advantage over a naive code-based deployment that might accidentally inline keys.
- **Input Validation (Logic Bypass):** The most important residual risk in the low-code build is business-logic bypass. Because availability rules are expressed as inline widget logic rather than a single audited module, a misconfigured binding or a missing guard can allow a blocked room (AC3) or an overlapping slot (AC4) to be reported as available. Input validation at the widget boundary is therefore not optional: every user-controllable value feeding an availability decision must be bounds-checked and type-checked before the decision is rendered, exactly as `validateInterval` does in the code-based build.

### 3.3 Comparative Posture

The code-based build trades manual platform configuration for direct, auditable control: every security-relevant property is visible in source and enforceable by lint, typecheck, and test gates. The low-code build trades direct control for managed protections: encryption, credential storage, and query parameterization are provided, but the business-logic layer that prevents availability-rule bypass is still author-owned and is harder to review because it is distributed across widget bindings.

---

## 4. Conclusion & Recommendation

Both platforms successfully deliver the Smart Campus Room Availability Checker against the AC1–AC6 and F1–F5 specification. The low-code implementation in Appsmith is materially faster to a first working prototype: its drag-and-drop canvas and pre-built widgets reduce the time between idea and clickable demo to a fraction of the code-based path. For a short-lived internal tool or a proof of concept presented to non-technical stakeholders, that speed advantage is decisive.

For a production Smart Campus system, however, the recommendation is the **code-based (Bolt.new)** implementation. The deciding factors are maintainability, version control, and the absence of vendor lock-in:

1. **Maintainability:** The single-source-of-truth rule engine, the 58-test regression suite, and the `npm run verify` quality gate make correctness changes auditable and regression-resistant. The low-code build's distributed widget logic offers no equivalent guarantee.
2. **Version Control:** Plain-text TypeScript source diffed under Git supports line-level review, branching, and CI automation. Appsmith's JSON export is version-controllable in principle but opaque in practice for meaningful review.
3. **No Vendor Lock-In:** A static React bundle can be hosted anywhere and migrated to any backend (including Supabase) without rewriting the rule engine. The low-code build's runtime, datasource bindings, and export format are owned by the platform, so migration cost compounds with usage.
4. **Security Extensibility:** The code-based build can integrate SAST, DAST, and SCA into a standard CI pipeline as the system grows toward a real database and authentication layer. The low-code build's security is strong at the platform layer but harder to extend with application-specific assurance.

In summary, Appsmith is the better choice for rapid prototyping and stakeholder demonstration; Bolt.new is the better choice for the long-lived, regulated, campus-wide production system. A pragmatic path is to use the low-code prototype to validate the requirement set, then port the validated specification into the code-based build for production deployment, preserving the AC1–AC6 contract as the shared acceptance boundary between the two.
