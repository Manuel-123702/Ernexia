# ERNEXIA — Software Requirements Specification (SRS)

## Complete Business Ecosystem Edition

**Product:** ERNEXIA  
**Tagline:** Discover. Connect. Grow.  
**Product positioning:** Cameroon’s Business, Product, Service and B2B Discovery Ecosystem  
**Document:** Master Software Requirements Specification  
**Version:** 3.0  
**Status:** Consolidated implementation specification for Antigravity  
**Prepared for:** Antigravity AI development agent  
**Initial release:** Responsive web application + installable Progressive Web App (PWA)  
**Future release:** Native Android and iOS applications (not part of this implementation)  
**Initial geographic market:** All regions, cities and towns in Cameroon from launch  
**Default currency:** XAF (FCFA)  
**Initial interface language:** English, with complete architecture for English and French  
**Document rule:** This is the new master specification. Preserve the requirements below as a coherent whole. Do not silently remove, weaken, reinterpret or replace a requirement.

---

# 0. Mandatory Instructions to Antigravity

## 0.1 Read and plan before coding

Read this entire specification before implementation. First inspect the existing repository, identify what already works, and prepare a short implementation plan and gap analysis. Do not overwrite working code blindly. Do not stop after creating a landing page, a static prototype, a set of disconnected screens, or a visually impressive but non-functional dashboard.

Build a complete, production-oriented application with:

- Real authentication and secure sessions.
- Real PostgreSQL persistence through Neon and Prisma.
- Functional public discovery and search.
- Seller registration and business ownership workflows.
- Seller catalogue, service, enquiry and business-management tools.
- Admin operations and moderation.
- Payments for ERNEXIA platform fees only, with verified activation.
- Advertising, subscriptions, referrals and monetization.
- Search, maps, analytics, AI assistance and the phased ecosystem features.
- Proper validation, authorization, audit trails, tests, error states and deployment documentation.

Do not claim an integration is operational until it has been configured and tested with valid credentials and real provider responses.

## 0.2 Product direction selected by the owner

The approved strategy is **C — Complete Business Ecosystem**. The approved scope is **A — include all suitable proposed ideas, delivered progressively in phases**.

ERNEXIA must therefore be architected as a long-term business ecosystem, not merely a directory. However, do not force every advanced capability into the first launch. Deliver a usable, secure core first and progressively activate additional modules according to the roadmap in this document. Every phase must preserve compatibility with the data model and core architecture.

## 0.3 Non-negotiable product rules

1. Build a web application first, not native mobile applications.
2. Make it responsive and installable as a PWA where supported.
3. Use Cameroon-wide coverage from the first public release. Do not limit discovery or registration to Douala, and do not require an administrator to activate cities, regions or countries before they can be used.
4. The public website must be accessible worldwide. International visitors must not be blocked simply because the first commercial focus is Cameroon.
5. Default currency is XAF/FCFA. Store currency explicitly and use precise decimal/integer-safe monetary handling; never use floating-point arithmetic for money.
6. The initial interface language is English. Build complete localization support for French and English; do not hardcode user-facing text in components.
7. Customers and visitors can browse public content without creating an account.
8. Do not create a Customer Dashboard or a separate customer account role. Public browsing and customer interactions must work without a dashboard. Optional lightweight customer identity features must not introduce a third dashboard.
9. There are exactly two dashboards: **Seller Dashboard** and **Admin Dashboard**.
10. Do not create separate admin department dashboards or separate admin department roles. Admin modules are sections within the single Admin Dashboard.
11. Initial admin authorization is `ADMIN`. Do not introduce `SUPER_ADMIN` unless the owner explicitly requests it.
12. Initial authorized admin email: `tessohmanuel@gmail.com`. Email matching is only an allowlist check, never authentication by itself. Clerk identity verification and server-side authorization are mandatory.
13. No public admin registration. Admin access must be granted through controlled server-side configuration and audited provisioning.
14. Seller registration begins inside the business-registration wizard. Do not require the user to create a separate account first.
15. One seller account can own multiple businesses, with one login and a business switcher.
16. Free plan: maximum 3 businesses per seller account. Each free-plan business may have 5 active product listings and 5 active service listings. Product and service quotas are separate. Admin can configure limits server-side.
17. ERNEXIA is initially a discovery and connection platform, not a conventional buyer checkout marketplace. Customers contact businesses directly to arrange purchases and fulfilment.
18. ERNEXIA does not initially process customer-to-seller product/service purchase payments, delivery payments or fulfilment. Platform payments are only for ERNEXIA subscriptions, listing/business upgrades, advertising and other platform services.
19. WhatsApp is a primary contact method. Every business listing must use that business's own verified/configured WhatsApp number, never the platform administrator's number.
20. Dynamic business data, catalogue records, categories, locations, plans, prices, advertising packages, homepage content and other editable content must be database-driven.
21. Never invent real business names, addresses, phone numbers, websites, products, services, prices, operating hours, stock levels, certifications, partnerships, reviews or endorsements.
22. Never represent an unclaimed curated business as a registered seller, partner, verified owner or paying advertiser.
23. Use real, relevant, professional African business photography and genuine product/service imagery as described in Section 2. Generic Western stock imagery unrelated to the Cameroonian/African context is not acceptable as the dominant visual content.
24. Do not use fake buttons, fabricated analytics, non-functional forms, placeholder links, fake reviews or hardcoded business cards as substitutes for backend functionality.
25. Do not commit secrets, API keys, private credentials, database URLs or webhook signing secrets to source control.

## 0.4 Required implementation workflow

Before building:

- Inspect repository structure, package scripts, dependencies, environment files and current database schema.
- Preserve working modules and identify missing features against this SRS.
- Confirm installed framework versions and use compatible packages.
- Create a phased implementation checklist.
- Identify credentials and third-party accounts that must be supplied by the project owner.
- Create migrations and seed/import scripts before relying on application pages.

During implementation:

- Build reusable modules and typed services.
- Keep core business logic on the server.
- Use transactions for workflows that change multiple related records.
- Validate untrusted input on the server, not only in the browser.
- Enforce authorization and ownership on every protected operation.
- Add loading, empty, error, success, disabled, offline and permission-denied states.
- Keep all user-facing dynamic content editable from the database or CMS.
- Record provenance for imported, curated, generated, seller-submitted and admin-created content.
- Add tests while implementing, not only at the end.

Before declaring completion:

- Run database migrations.
- Run seed/import scripts in a safe environment.
- Run lint, formatting, TypeScript checks, unit tests, integration tests and production build.
- Test all critical roles and ownership boundaries.
- Test mobile, tablet and desktop layouts.
- Test PWA installability and offline behavior.
- Test payment webhooks and idempotency in provider sandbox/test mode.
- Verify that no secrets are committed.
- Provide deployment, backup, restore, environment and admin-operation documentation.
- Report honestly what is complete, what is configured, what is still awaiting external credentials and what is deferred to a later phase.

---

# 1. Product Overview

## 1.1 Vision

ERNEXIA is a Cameroon-wide business discovery and growth ecosystem connecting customers, businesses, suppliers, service providers, distributors, wholesalers and other commercial partners.

It helps people discover real businesses, compare products and services, understand where providers operate, request quotations, contact businesses and identify commercial opportunities. It gives businesses tools to establish a digital presence, manage catalogues, respond to enquiries, promote offers, understand performance and build partnerships.

## 1.2 Core value proposition

**For customers and visitors**

- Discover businesses, products and services across Cameroon.
- Search by keyword, category, location, price, availability and other relevant attributes.
- Compare products and services using comparable, clearly sourced information.
- Contact businesses directly through WhatsApp, telephone, email or their official website.
- Request quotations and appointments where supported.
- Save searches, follow price changes and receive opt-in alerts without needing a customer dashboard.

**For sellers**

- Create and manage one or multiple business profiles.
- Publish products and services.
- Manage catalogue images, prices, availability and stock information.
- Receive and manage customer enquiries and quotation requests.
- Advertise, promote offers and view business analytics.
- Discover suppliers, wholesalers, distributors and partnership opportunities.
- Generate QR codes, shareable business pages and catalogue materials.

**For administrators**

- Manage the platform through one Admin Dashboard.
- Manage users, businesses, listings, claims, verification, moderation, subscriptions, payments, ads, referrals, categories, locations, content, support, settings and audit records.
- Maintain data quality and platform trust without impersonating sellers.

## 1.3 Business model

ERNEXIA revenue may come from:

- Paid seller plans and business slots.
- Additional product/service listing capacity.
- Premium business profile features.
- Sponsored search and category placements.
- Advertising campaigns and promotional placements.
- Featured products and services.
- Paid promotional tools and campaign add-ons.
- Future paid B2B lead-generation tools, where transparently disclosed.

Do not monetize customer-to-seller transactions through checkout in the initial release.

## 1.4 Product boundaries

In scope:

- Business, product, service and supplier discovery.
- Business profiles and branches.
- Seller and admin dashboards only.
- Seller catalogue and business tools.
- Direct customer-to-business communication.
- RFQs, enquiries and appointment requests.
- Advertising and platform subscriptions.
- Business verification and profile claiming.
- Search, maps, AI assistance, analytics and ecosystem tools.
- PWA, SEO, localization, low-data experience and accessibility.

Out of scope for the initial release:

- Native Android and iOS apps.
- Buyer cart and platform checkout for seller goods/services.
- ERNEXIA-controlled delivery or fulfilment.
- ERNEXIA escrow or holding buyer purchase funds.
- Claims that ERNEXIA is a government registry or government certification authority.
- Unverified financial, legal or regulatory advice generated by AI.

---

# 2. Visual Identity, Images and Professional African Context

## 2.1 Brand direction

Use the ERNEXIA brand palette:

- Primary blue: `#1455B8`
- Deep blue: `#103B7A`
- Orange: `#FF8A00`
- Light blue: `#EAF3FF`
- Soft orange: `#FFF2E3`
- White: `#FFFFFF`
- Neutral surface: `#F5F7FB`

Use gradients, luminous lighting, subtle glow, layered surfaces, depth, carefully selected photographic backgrounds and varied card compositions. Do not make plain white or near-black backgrounds the dominant visual language. White and dark colors may be used as accents where they improve readability.

Avoid making every card identical. Use a coherent design system with varied but consistent layouts, image treatments, badges, borders, overlays and hierarchy.

## 2.2 Mandatory image direction: authentic African real-life business context

The interface must use professional, relevant imagery that reflects real African business environments, with a strong and appropriate Cameroonian context.

Use imagery such as:

- Realistic African retail shops, supermarkets, boutiques and market businesses.
- Professional African entrepreneurs and business owners at work.
- African technicians, mechanics, electricians, builders and artisans in real working environments.
- African restaurants, food businesses, farms, agribusinesses and food-processing operations.
- African offices, service companies, clinics, education providers and logistics businesses.
- African construction, manufacturing, transport, hospitality and technology businesses.
- Realistic customer-business interactions, consultations, product demonstrations and professional services.
- Genuine product photography for electronics, furniture, clothing, food, building materials, vehicles, household goods and other relevant categories.
- Clear service imagery showing the actual type of service being offered.

Images must look professional, natural, believable and contextually appropriate. Prefer real photographs from the actual business owner or authorized sources. Use properly licensed image libraries where actual seller images are not yet available.

Do not fill the platform with:

- Generic unrelated Western corporate stock photography.
- Repeated copies of the same image across many categories.
- Cartoonish illustrations as a substitute for real product/service imagery.
- Artificially generated images presented as photographs of a real named business.
- Fake storefronts presented as actual locations.
- Fake staff, owners, customers, endorsements or testimonials.
- AI-generated product images presented as the exact real item sold by a seller.

## 2.3 AI-generated image policy

AI-generated imagery may be used for:

- Generic category banners.
- Abstract campaign backgrounds.
- Illustrative scenes representing a general industry.
- Non-specific onboarding illustrations.
- Placeholder visual assets before genuine seller media is available.

When a generated image could be mistaken for a real business, product, person, place or endorsement, label it clearly as illustrative/generated. Do not attach a generated storefront or person to a real business profile in a way that implies it depicts that business or its owner.

For real product listings, prefer seller-uploaded or authorized product photographs. If no genuine product image exists, use a neutral category placeholder and label it as illustrative; do not manufacture an exact-looking product photo.

## 2.4 Image quality and implementation

- Use responsive image components and optimized modern formats.
- Store image metadata, alt text, source, license/permission status, owner and upload origin.
- Generate appropriate thumbnails and responsive sizes.
- Lazy-load below-the-fold imagery.
- Set aspect ratios to prevent layout shift.
- Use descriptive alt text and accessible fallbacks.
- Compress images without visibly damaging product detail.
- Do not hotlink assets from websites without permission.
- Do not scrape copyrighted images in violation of terms.
- Provide image moderation and seller ownership/permission confirmation on upload.
- Ensure image uploads are validated by MIME type, file signature, size and safe processing.

## 2.5 Social media identity

Use authentic recognizable social-media brand icons with official brand colors where permitted. Do not replace recognizable platform logos with generic rounded squares or arbitrary symbols. Social links must open the actual business's configured public profile and must be validated as safe URLs.

---

# 3. Geographic Coverage, Languages and Currency

## 3.1 Cameroon-wide coverage from launch

Support all ten regions of Cameroon and their validated administrative subdivisions, cities and towns from the start. The platform must not be coded as Douala-only or require manual city activation.

Geography data must be based on a validated dataset. If an exact neighborhood or administrative subdivision is unavailable, allow a carefully structured free-text location with moderation rather than inventing an official administrative value.

Suggested geography entities:

- Country
- Region
- Division
- Subdivision
- City/Town
- Neighborhood/Locality
- Address
- Coordinates
- CoverageArea

## 3.2 International accessibility

The public website can be visited worldwide. A business may indicate that it serves Cameroon, another country, online customers or a defined service area. Do not block a visitor or seller solely because of location. Any country-specific seller onboarding, tax, payment or legal restrictions must be configurable and clearly explained.

## 3.3 English and French

Build complete localization architecture for English and French:

- All UI labels, navigation, validation, notifications, emails and system messages must be translatable.
- Store language preference.
- Provide a visible language switcher.
- Use locale-aware formatting for dates, numbers and currency.
- Keep source content and translated content linked.
- Support seller-provided French and English descriptions.
- AI-assisted translation may suggest text, but sellers must be able to review and approve translations before publication.
- Do not silently publish machine-translated business claims as seller-approved content.

English is the initial default language. French must be included as a planned launch capability, not implemented through scattered hardcoded translations.

## 3.4 Currency

XAF/FCFA is the default display currency. Store currency per monetary value. Support currency-aware formatting and architecture for future internationalization. Do not invent foreign exchange rates. If currency conversion is introduced, show the source and timestamp and label converted values as estimates.

---

# 4. User Types, Accounts and Dashboards

## 4.1 Public visitor/customer

- Can browse, search, filter, compare and view public profiles without login.
- Can use public WhatsApp, telephone, website and email links.
- Can submit an enquiry or RFQ with the minimum required contact information.
- Can optionally opt into notifications or create a lightweight identity for saved alerts.
- Must not receive a Customer Dashboard.
- Must not be forced to create an account for ordinary discovery.

## 4.2 Seller account

- Created through the first-business registration wizard.
- One account may own multiple businesses.
- One email/password identity is used for all owned businesses.
- Seller can switch the active business within the Seller Dashboard.
- A seller account is not the same as a public business profile.
- Public business contact information must be separated from private account email and phone.

## 4.3 Admin account

- One Admin Dashboard with modules and permissions.
- Initial authorized email: `tessohmanuel@gmail.com`.
- No public admin sign-up.
- Clerk authentication, MFA where configured, server-side allowlist and authorization checks are mandatory.
- Every privileged action must be logged.

## 4.4 Exactly two dashboards

1. Seller Dashboard.
2. Admin Dashboard.

Do not create:

- Customer Dashboard.
- Supplier Dashboard.
- Separate Finance Dashboard.
- Separate Marketing Dashboard.
- Separate Moderator Dashboard.
- Separate Department Dashboards.

Supplier, advertising, finance, moderation, analytics and support functions are modules within the Seller or Admin Dashboard according to permissions and ownership.

---

# 5. Seller Registration, Authentication and Account Recovery

## 5.1 Registration wizard

The first business registration wizard collects:

- Full name.
- Email address.
- Phone number including country code.
- Password and confirmation.
- Three security questions selected from an approved question bank and answered by the seller.
- Business name and business type.
- Business category.
- Business description.
- Country, region, city/town and address or service area.
- Public business telephone and WhatsApp details.
- Optional website and social links.
- Optional first products/services.
- Acceptance of terms, privacy notice and seller declarations.

The user must be able to save a draft where technically feasible. Email ownership verification is required before full dashboard access. Phone verification may be enabled as an additional control.

## 5.2 Password and session security

- Minimum password length: 8 characters.
- Allow longer passphrases.
- Reject known compromised passwords where a suitable service is available.
- Do not log or expose passwords.
- Use Clerk for authentication and session management.
- Do not duplicate password hashes or credentials in the ERNEXIA business database.
- Protect session cookies and privileged routes.
- Configure MFA for admin and other privileged access.
- Apply rate limits to sign-in, registration, verification and recovery endpoints.

## 5.3 Three-question account recovery

The seller explicitly requires all three security questions for the custom forgot-password recovery flow.

Requirements:

- Store normalized answers as salted one-way password-style hashes.
- Never store plaintext answers.
- Do not log submitted answers.
- Rate-limit attempts and apply lockout/risk controls.
- Use a short-lived, single-use reset authorization grant after successful verification.
- Invalidate relevant sessions after password reset and notify the account email.
- Do not allow a built-in email-only recovery path to bypass the required three-question gate for the seller's custom recovery process.
- Document Clerk recovery configuration carefully so there is no weaker bypass.
- Provide a secure support escalation for a seller who cannot answer the questions; support staff must not see the stored answers or reset the account without a documented identity review.

## 5.4 Multiple businesses

- One seller owns multiple businesses.
- Free plan allows up to 3 businesses per account.
- The business switcher must clearly show the active business.
- All CRUD operations must be scoped to a business the seller owns or is explicitly authorized to manage.
- A seller must never see another seller's private enquiries, analytics, payments, documents or account data.

---

# 6. Business Profiles, Branches and Ownership

## 6.1 Business types

Support:

- Physical storefront.
- Service provider.
- Online-only business.
- Hybrid business.
- Manufacturer.
- Distributor.
- Wholesaler.
- Retailer.
- Professional firm.
- Non-profit or institution where appropriate and clearly categorized.

## 6.2 Business profile fields

A profile may include:

- Business name and slug.
- Short and full descriptions.
- Logo and cover image.
- Business category and secondary categories.
- Business type.
- Public contact channels.
- Website and verified social links.
- Locations and branches.
- Opening hours, when confirmed.
- Service coverage areas.
- Languages spoken.
- Products and services.
- Delivery/collection information supplied by seller.
- Public business status.
- Verification status and date.
- Claim status.
- Public profile views and contact actions where privacy permits.

Do not make optional fields appear as verified facts if they have not been confirmed.

## 6.3 Branches

- One business may have multiple physical branches.
- Each branch has its own location, contact details and hours where applicable.
- Listings may be associated with a branch or with the business generally.
- A branch must not be created merely to bypass business/listing limits.
- Online-only businesses may have no physical coordinates.
- Service providers may define service coverage areas instead of a storefront.

## 6.4 Claiming a curated business

A seller may request to claim an existing ERNEXIA-curated profile:

1. Search for and select the existing business.
2. Submit contact and relationship information.
3. Complete a verification workflow.
4. Admin reviews the evidence.
5. Approve, reject or request more information.
6. On approval, link the business profile to the seller account without duplicating the business record.
7. Record claimant, reviewer, evidence references, decision, timestamp and audit events.

Do not allow a claimant to take over a business solely because they know its name or public telephone number. Apply stronger checks for high-risk or prominent businesses. Allow appeals and ownership disputes.

---

# 7. Plans, Listing Limits and Entitlements

## 7.1 Free plan

Default free plan:

- Maximum 3 businesses per seller account.
- Per business: maximum 5 active product listings.
- Per business: maximum 5 active service listings.
- Product and service quotas are separate.
- Draft, archived, rejected and deleted records do not count unless a future admin-configured rule says otherwise.
- Quotas must be enforced server-side and atomically to prevent race-condition bypasses.

## 7.2 Paid plans and add-ons

Admin can configure:

- Plan names and descriptions.
- Price and currency.
- Billing interval.
- Business slots.
- Product listing capacity.
- Service listing capacity.
- Premium profile features.
- Analytics access.
- Advertising credits or packages.
- Feature entitlements.
- Trial and grace periods.
- Renewal, expiry and cancellation rules.

Do not hardcode plan prices or entitlement values in UI components. The database is the source of truth.

## 7.3 Entitlement engine

Create a centralized server-side entitlement service. Every protected feature checks:

- Seller account status.
- Active business.
- Plan status.
- Feature entitlement.
- Usage limits.
- Grace period or suspension.
- Relevant payment status.

Hiding unavailable features in the UI is not sufficient. API routes, server actions and background jobs must enforce the same rules.

---

# 8. Product and Service Catalogue

## 8.1 Product listings

Support:

- Product name.
- Description.
- Category and subcategory.
- Brand and model where applicable.
- SKU or seller reference.
- Product images.
- Attributes/specifications.
- Price, price range or Price on Request.
- Currency.
- Availability status.
- Stock quantity where seller enables inventory.
- Condition (new, used, refurbished, etc. where relevant).
- Branch/location.
- Delivery or collection information.
- Warranty/return information if supplied by seller.
- Publication state and moderation state.
- Created/updated timestamps.

## 8.2 Service listings

Support:

- Service name.
- Description.
- Service category.
- Service images.
- Price, price range, hourly rate or Price on Request.
- Service coverage area.
- Remote/on-site availability.
- Appointment request availability.
- Languages.
- Relevant qualifications/certifications only when evidence is supplied and reviewed.
- Publication and moderation state.

## 8.3 Listing lifecycle

Suggested states:

- Draft.
- Pending Review.
- Published.
- Paused.
- Rejected.
- Archived.
- Removed.

A listing may be automatically published under a configured low-risk policy and then reviewed, but high-risk content must be held for moderation. All transitions must be recorded.

## 8.4 Product and service comparison

- Visitors can select comparable products or services.
- Show only fields that are meaningfully comparable.
- Clearly distinguish seller-provided data from platform-normalized attributes.
- Never infer missing specifications or invent a price.
- Show Price on Request as such.
- Explain when a field is unavailable.
- Do not rank a product as objectively “best” without transparent criteria.

---

# 9. Smart Search, Discovery and Filters

## 9.1 Search experience

Provide a fast, responsive global search across:

- Businesses.
- Products.
- Services.
- Categories.
- Brands.
- Locations.
- Supplier/wholesaler profiles.
- Public business stories and relevant content.

Support typo tolerance, synonyms, plural/singular variants, partial matching and relevant ranking. Keep search architecture replaceable so a dedicated search engine can be added without rewriting core business logic.

## 9.2 Filters

Depending on result type, support:

- Category and subcategory.
- Region, city/town and neighborhood.
- Distance/radius for location-aware searches.
- Price range and currency.
- Availability.
- Business type.
- Product condition.
- Brand.
- Rating/review signals where trustworthy.
- Verified/claimed status with precise labels.
- Delivery/collection options.
- Service coverage.
- Open-now only when opening-hour data is current and reliable.
- Seller response/availability indicators only when measured honestly.

## 9.3 Sorting

Offer relevant sorts such as:

- Relevance.
- Recently updated.
- Price low-to-high/high-to-low when prices are comparable.
- Distance when location permission is available.
- Rating where sufficient trustworthy reviews exist.

Sponsored placement must be clearly labeled and must not masquerade as organic relevance.

## 9.4 Search analytics

Capture privacy-conscious events:

- Search query category or safely processed query.
- Filters used.
- Result impressions.
- Click-throughs.
- No-result searches.
- Contact actions.

Avoid storing unnecessary personal information or raw sensitive queries. Apply retention and access policies.

---

# 10. Maps and Nearby Discovery

- Provide map and list views.
- Support business pins and branch pins.
- Allow optional location permission.
- If permission is denied, allow manual city/area selection.
- Nearby search must not require precise location.
- Show approximate location when exact public address is not intended.
- Do not expose private seller/account addresses.
- Online-only businesses may be discoverable without map coordinates.
- Service providers may appear based on coverage areas.
- Cluster pins for dense areas.
- Provide accessible list alternatives to the map.
- Use a provider abstraction so map services can be changed.
- Do not invent coordinates or geocode a guessed address.
- Display map attribution and comply with provider terms.

---

# 11. Customer Enquiries, RFQs and Direct Contact

## 11.1 Direct contact

Every business may configure:

- WhatsApp number.
- Telephone.
- Public email.
- Website.
- Social profiles.

Each listing's contact action must resolve to the owning business or relevant branch. Do not use the administrator's number as a fallback.

## 11.2 Enquiry form

Allow visitors to send an enquiry without a customer dashboard. Collect only necessary details, such as:

- Name.
- Contact method.
- Email or phone as needed.
- Enquiry message.
- Product/service reference.
- Consent and privacy notice acceptance.

Apply spam protection, rate limits and validation.

## 11.3 Request for quotation (RFQ)

A customer may request a quotation for one or multiple products/services. RFQ fields may include:

- Item/service requested.
- Quantity or scope.
- Specifications.
- Delivery/service location.
- Desired timeline.
- Budget range (optional).
- Contact details.
- Attachments, subject to safe file validation.
- Consent to share the request with selected businesses.

RFQ workflow:

1. Visitor creates request.
2. Server validates and stores it.
3. Customer chooses one or more relevant businesses or allows matching suggestions.
4. Selected businesses receive notification.
5. Sellers respond with quotation details.
6. Customer can compare responses and contact the seller directly.
7. Request can be closed, withdrawn or marked fulfilled by the requester.
8. No purchase payment is collected by ERNEXIA in the initial release.

Seller responses may include price, currency, validity period, exclusions, availability and delivery/collection notes. Make clear that quotations are offers from the seller, not guarantees by ERNEXIA.

## 11.4 Seller enquiry inbox

Inside the Seller Dashboard:

- List incoming enquiries and RFQs.
- Filter by status, date, business and source.
- Assign internal status such as New, In Progress, Responded, Won, Lost, Archived.
- Reply using platform messaging/email notification or contact details provided by the customer.
- Add private internal notes.
- Set follow-up reminders.
- Track response time and outcomes.
- Prevent one seller from accessing another seller's enquiries.

---

# 12. Mini CRM and Follow-up Management

Provide a lightweight seller CRM module inside the Seller Dashboard:

- Lead/enquiry pipeline.
- Contact record linked to an enquiry where consent and legal basis allow.
- Lead source.
- Status and priority.
- Notes visible only to authorized seller users.
- Follow-up date and reminder.
- Interaction history.
- Outcome and lost reason.
- Export where permitted.

Do not turn ERNEXIA into an intrusive contact-harvesting system. Avoid importing personal contacts without explicit authorization and lawful basis. Apply data minimization, retention and deletion rules.

---

# 13. Inventory and Availability Management

## 13.1 Lightweight inventory

Allow sellers to optionally manage:

- SKU.
- Stock quantity.
- Stock status.
- Low-stock threshold.
- Branch-specific quantity.
- Availability dates.
- Bulk stock adjustment.
- Stock movement history.
- Out-of-stock state.

This is not a full ERP system. Keep it lightweight and progressively extensible.

## 13.2 Availability accuracy

- Stock quantity is seller-maintained and must display a last-updated timestamp.
- Do not claim real-time availability unless the seller updates it or a reliable integration synchronizes it.
- Sellers can disable exact stock display and show only In Stock, Limited Availability, Out of Stock or Contact Seller.
- Do not infer availability from old listings.
- Notify sellers about stale stock data where useful.

---

# 14. Promotions, Deals and Price Alerts

## 14.1 Promotions and deals

Sellers can create:

- Discounted price.
- Percentage discount.
- Fixed amount reduction.
- Bundle offer.
- Seasonal promotion.
- Limited-time deal.
- Featured product/service campaign.

Requirements:

- Start/end date and time.
- Original price and current promotional price where applicable.
- Currency.
- Eligibility and terms.
- Business/listing association.
- Approval/moderation state.
- Campaign performance metrics.
- Automatic expiry.
- No fake crossed-out prices. The seller must attest that the original price is genuine and administrators may audit suspicious promotions.

## 14.2 Price watchlists and alerts

Allow visitors to:

- Watch a product or service.
- Save a search.
- Request an alert when price changes.
- Request an alert when an unavailable item becomes available.
- Manage notification preferences.
- Unsubscribe at any time.

Do not require a customer dashboard. Use an optional verified email or consented notification channel and privacy-preserving tokens. Browser-local watchlists may be offered as a convenience but must explain that they may not sync across devices.

Price alerts must be based on actual seller updates. Never fabricate historical price movement.

---

# 15. Appointments and Consultations

For suitable service categories, allow visitors to request:

- Consultation.
- Appointment.
- Site visit.
- Product demonstration.
- Service booking request.

Initial workflow is a request, not an automatic confirmed booking:

1. Visitor proposes preferred date/time and contact details.
2. Seller receives the request.
3. Seller accepts, rejects or proposes another time.
4. Visitor receives the status.
5. Final confirmation is explicit.
6. Seller may configure available windows and blackout dates.

Do not collect appointment fees or claim a confirmed booking before seller acceptance. Time zones must be handled correctly.

---

# 16. Supplier, Wholesaler and B2B Discovery

## 16.1 B2B directory

Allow relevant businesses to identify themselves as:

- Supplier.
- Wholesaler.
- Distributor.
- Manufacturer.
- Importer.
- Retailer.
- Reseller.
- Procurement buyer.
- Business service provider.

B2B profile fields may include:

- Product categories supplied.
- Minimum order quantity, if confirmed.
- Geographic coverage.
- Wholesale/retail availability.
- Business contact information.
- Delivery/collection capability.
- Supplier verification status.
- Catalogue and relevant certifications, only when evidence is provided.

## 16.2 Supplier discovery

Search suppliers by product category, location, supply type, minimum order, availability and other real structured attributes.

## 16.3 B2B RFQ

Allow a business user to request wholesale or procurement quotations. Route requests only to selected or relevant suppliers with clear consent. Seller users must not access private RFQs addressed to other businesses.

## 16.4 Partnership opportunities

Businesses may publish structured opportunities such as:

- Seeking distributor.
- Seeking reseller.
- Seeking supplier.
- Seeking retail partner.
- Seeking business service provider.
- Seeking investor or strategic partner.

Do not imply investment opportunities are vetted financial products. Apply moderation, fraud reporting, disclaimers and clear contact expectations.

---

# 17. Bulk Catalogue Import

Provide a seller tool to import products and services from CSV or Excel:

- Downloadable templates.
- Column mapping.
- Required-field validation.
- Category matching.
- Price/currency validation.
- Image URL or upload mapping where lawful.
- Duplicate detection.
- Preview before commit.
- Row-level errors and warnings.
- Import summary.
- Reversible batch where feasible.
- Audit trail.

Never silently publish unvalidated rows. Imports must respect plan quotas, ownership, moderation rules and upload limits. Provide safe handling of spreadsheet formulas and malicious file content.

---

# 18. Seller Analytics and Business Intelligence

## 18.1 Seller analytics

Inside the Seller Dashboard, show metrics derived from real events:

- Business profile views.
- Product/service views.
- Search appearances.
- Contact button clicks.
- WhatsApp clicks.
- Phone clicks.
- Website clicks.
- Enquiry volume.
- RFQ responses.
- Promotion impressions and clicks.
- Ad campaign performance.
- Catalogue engagement.
- Lead response time.
- Inventory alerts where enabled.
- Referral visits and conversions.

## 18.2 Data integrity

- Never show invented metrics.
- Do not fill empty dashboards with fake growth numbers.
- Use zero, “not enough data yet” or a clearly labeled sample preview.
- Distinguish estimated metrics from verified events.
- Define each metric and calculation.
- Exclude bot traffic and internal admin activity where practical.
- Avoid double counting.
- Respect privacy and minimum aggregation thresholds.

## 18.3 Export and reporting

Allow authorized sellers to export relevant reports in CSV or PDF, subject to plan entitlements and privacy rules. Do not expose customer personal data beyond what the seller is permitted to access.

## 18.4 Platform intelligence

Admin may view aggregated platform trends such as:

- Popular categories.
- Search demand and no-result queries.
- Regional business coverage.
- Product/service demand.
- Enquiry conversion.
- Ad performance.
- Seller activation and retention.
- Referral performance.

Publish public market reports only from sufficiently aggregated, quality-controlled data. Do not claim that a sample or incomplete directory represents the entire Cameroonian economy.

---

# 19. Advertising and Monetization

## 19.1 Advertising products

Support configurable:

- Sponsored business placements.
- Sponsored product/service placements.
- Category-page placements.
- Search sponsored results.
- Homepage promotional slots.
- Regional campaigns.
- Banner placements.
- Featured business profiles.
- Campaign bundles.

## 19.2 Campaign management

Seller can:

- Select business/listing.
- Select placement.
- Choose target category/location where supported.
- Set budget or package.
- Set start/end dates.
- Submit creative assets and text.
- Preview campaign.
- Pay through hosted checkout.
- Track campaign status and metrics.

## 19.3 Admin control

Admin can configure packages, prices, inventory, placement rules, targeting limits, creative requirements, campaign review and refunds/credits.

## 19.4 Sponsored transparency

Clearly label sponsored content. Do not disguise paid placements as organic recommendations. Apply frequency caps and relevance safeguards.

## 19.5 Advertising metrics

Track impressions, clicks, CTR and spend/remaining budget where the pricing model supports it. Define billable events and prevent duplicate or bot-generated billing events.

---

# 20. Payments for ERNEXIA Platform Services

## 20.1 Scope

Payments are for ERNEXIA services only:

- Seller subscriptions.
- Business slots.
- Listing capacity.
- Premium features.
- Advertising campaigns.
- Promotional packages.
- Other approved platform services.

Do not process buyer payments to sellers for products or services in the initial release.

## 20.2 Hosted checkout flow

1. Seller selects plan or service.
2. Server calculates amount, currency, tax/fees if configured, and entitlement.
3. Server creates a pending order with a unique reference.
4. Server requests a hosted payment link from the configured provider.
5. Seller completes payment on the provider-hosted page.
6. Provider sends a signed webhook.
7. Server verifies signature and independently checks transaction, merchant, order, amount and currency where provider capability permits.
8. Server processes the event idempotently.
9. Server marks payment verified only after trusted verification.
10. Entitlement activates automatically.
11. Seller receives confirmation and invoice/receipt details.

A browser success redirect, screenshot, uploaded receipt or client-side claim is never proof of payment.

## 20.3 Provider abstraction

Build a payment-provider adapter. Potential methods may include MTN Mobile Money, Orange Money, bank transfer and card payments through approved providers. Do not invent API endpoints, credentials or webhook behavior. Research the provider's official documentation and verify availability, merchant onboarding, supported currencies, settlement, refunds and webhook signatures before implementation.

## 20.4 Security and reconciliation

- Keep secrets server-side.
- Verify webhook signatures.
- Use idempotency keys and replay protection.
- Verify order reference, amount and currency.
- Store provider transaction IDs.
- Prevent duplicate activation.
- Reconcile payment records.
- Record immutable payment events.
- Support refunds and partial refunds where provider supports them.
- Never store full card numbers or CVV.
- Handle paid-but-not-activated support cases.
- Keep manual verification fallback only when required and record the evidence and staff action.

## 20.5 Payment states

Created, Awaiting Payment, Processing, Paid/Verified, Failed, Expired, Cancelled, Refunded, Partially Refunded, Under Review.

---

# 21. Business Verification, Trust and Reputation

## 21.1 Verification levels

Use precise labels, for example:

- Unclaimed profile.
- Claim requested.
- Contact confirmed.
- Business details reviewed.
- Documents reviewed.
- Verification expired or needs renewal.
- Verification suspended.

Do not call a business “government certified” or imply government endorsement unless a genuine official certificate is independently verified and the exact issuing authority is stated.

## 21.2 Evidence handling

- Collect only necessary evidence.
- Encrypt sensitive documents at rest where supported.
- Restrict access to authorized admins.
- Record reviewer, decision, timestamp and reason.
- Define retention and deletion policy.
- Never expose identity documents publicly.
- Do not display a document as proof if it has not been reviewed.

## 21.3 Digital verification certificate

For eligible businesses, generate a digital ERNEXIA verification record with:

- Unique verification reference.
- Public verification URL.
- QR code.
- Business name and profile reference.
- Verification level.
- Issue date and expiry/review date.
- Status and revocation state.

Clearly state that it is an ERNEXIA platform verification record, not a government-issued license, permit or accreditation.

## 21.4 Reviews and reputation

- Allow reviews only under a controlled policy.
- Detect suspicious patterns and spam.
- Provide seller responses.
- Allow reports and appeals.
- Do not fabricate ratings or reviews.
- Clearly distinguish verified interactions from unverified public reviews if the policy supports both.
- Avoid publishing sensitive personal information.
- Use moderation and rate limits.

---

# 22. Referral Program and Business Starter Kit

## 22.1 Referral program

Allow sellers to refer other businesses using:

- Unique referral code.
- Shareable referral link.
- QR code.
- Referral status.
- Eligibility and reward rules.
- Fraud checks.
- Reward ledger.
- Admin-configurable campaign dates and limits.

Do not pay rewards for fake, duplicate or self-referrals. Rewards may be credits, plan benefits or other configured incentives. Do not promise cash rewards unless the program is explicitly configured and legally reviewed.

## 22.2 QR codes

Generate QR codes for:

- Business profile.
- Product/service listing.
- Catalogue page.
- Promotion.
- Verification record.

QR destinations must be safe, stable and trackable without leaking private information.

## 22.3 Business starter kit

Provide downloadable/shareable materials:

- Business profile QR poster.
- Social media share images.
- Catalogue link card.
- Business contact card.
- Promotion artwork templates.
- Printable profile flyer.

Use the real business name, approved logo, real listing information and genuine media. Make clear that the business is listed on ERNEXIA; do not create fake endorsements or awards.

---

# 23. Price Comparison, Watchlists and Personal Collections

## 23.1 Comparison

Visitors can compare selected products/services using consistent attributes, price, availability, location and seller information. Missing values must remain missing, not guessed.

## 23.2 Personal collections without customer dashboard

Offer optional browser-local collections or consented email-based saved lists. These must not create a Customer Dashboard. Explain whether data is local to the current browser or synced through a verified optional identity.

## 23.3 Saved searches

Allow visitors to save a search and opt into alerts when new matching listings appear. Provide unsubscribe and data deletion controls.

---

# 24. Voice Search and ERNEXIA AI Assistant

## 24.1 Voice search

- Offer microphone-based voice input where browser/device permissions allow.
- Provide a typed-search fallback.
- Explain permission use.
- Do not record or retain audio longer than needed.
- Support English and French first; other languages may be evaluated later.
- Clearly indicate when recognition confidence is low.
- Do not treat voice recognition as proof of identity or consent.

## 24.2 ERNEXIA AI assistant

The assistant helps users:

- Find products and services.
- Discover relevant businesses.
- Compare listings.
- Understand listing information.
- Locate suppliers.
- Prepare RFQs.
- Navigate ERNEXIA features.
- Explain how to contact businesses.
- Suggest search filters and relevant categories.

The assistant must use live database records and approved platform content as its source of truth. It must not invent listings, prices, stock, ratings, locations, verification status or business details.

## 24.3 AI safety and accuracy

- Ground answers in retrieved records.
- Show links to the actual records used.
- State when information is missing or outdated.
- Never claim a seller is verified unless the database says so.
- Never complete a purchase or make a binding commitment.
- Never send a message, RFQ or appointment request without explicit user action.
- Protect seller private data and customer personal information.
- Do not expose internal prompts, credentials or database details.
- Provide human/admin escalation for disputes and sensitive cases.
- Record AI feedback and quality signals without unnecessarily storing sensitive conversations.
- Add usage limits and cost controls.

## 24.4 AI for sellers

Optional seller tools may help:

- Draft product descriptions from seller-supplied facts.
- Suggest category tags.
- Improve spelling and clarity.
- Translate descriptions for seller review.
- Suggest image alt text.
- Summarize analytics.
- Draft responses to enquiries.

AI-generated copy must be reviewed by the seller before publication. Never invent product specifications, certifications, claims or guarantees.

---

# 25. City and Category SEO, Content and Business Stories

## 25.1 SEO pages

Create indexable, database-driven pages for:

- Categories.
- Subcategories.
- Cities and towns.
- Region/category combinations where meaningful.
- Business profiles.
- Product and service listings.
- Supplier categories.
- Selected editorial/business stories.

Do not generate thousands of thin, duplicate or empty pages. Index only pages with useful, real content and correct canonical metadata.

## 25.2 Business stories

Allow editorially reviewed stories about businesses, industries and entrepreneurship. Obtain permission for interviews, photographs and quotations. Clearly distinguish editorial content from paid sponsored stories.

## 25.3 Technical SEO

- Server-render public pages where appropriate.
- Unique titles and descriptions.
- Canonical URLs.
- Open Graph metadata.
- Structured data only where facts are accurate and supported.
- XML sitemap and robots rules.
- Correct language alternates.
- Breadcrumbs.
- Image alt text.
- Redirect management.
- Noindex private dashboard pages and internal search combinations where appropriate.

---

# 26. Low-Data Mode, Offline Experience and PWA

- Make pages efficient on slower mobile networks.
- Offer a low-data mode that reduces image resolution and nonessential animation.
- Lazy-load large assets.
- Cache safe public assets and selected public pages.
- Do not cache private seller data in shared/public caches.
- Preserve unfinished seller forms as drafts where safe.
- Allow retry of interrupted uploads.
- Clearly show offline state and last synchronization time.
- Queue only safe, non-financial actions for retry.
- Never queue payments or privileged actions for blind replay.
- Do not present stale cached data as live availability.
- Provide installable PWA metadata, icons and service worker.
- Test update behavior and cache invalidation.

---

# 27. Embeddable Catalogue Widget and Public API

## 27.1 Embeddable catalogue

In a later phase, allow a seller to embed an ERNEXIA catalogue on their own website:

- Business profile link.
- Product/service cards.
- Selected category feed.
- Responsive layout.
- Theme options.
- Attribution to ERNEXIA.
- Secure, scoped public token.
- Rate limits and revocation.

Do not expose private seller information or internal APIs through the widget.

## 27.2 Public API and integrations

Design an API strategy for future integrations:

- Versioned endpoints.
- Authentication for private scopes.
- Public read-only endpoints where appropriate.
- Rate limits.
- API keys or OAuth where justified.
- Audit logs.
- Webhook subscriptions for approved events.
- Documentation and sandbox.
- Revocation and rotation of credentials.

Do not expose the database directly. Do not build a large public API in the first release unless the core platform is stable.

---

# 28. Admin Dashboard and Platform Operations

## 28.1 Admin modules

All within one Admin Dashboard:

- Overview.
- Seller accounts.
- Businesses and branches.
- Curated directory.
- Business claims.
- Verification reviews.
- Products and services.
- Categories, brands and attributes.
- Geography.
- Reviews and reports.
- Moderation queue.
- RFQs and enquiries oversight where necessary.
- Advertising and campaigns.
- Plans and entitlements.
- Payments, refunds and reconciliation.
- Referral program.
- Content and SEO pages.
- Business stories.
- Support requests.
- Analytics and reports.
- AI configuration and usage controls.
- Platform settings.
- Security and audit logs.

## 28.2 Admin access

- Initial admin email allowlist is `tessohmanuel@gmail.com`.
- Require Clerk authentication.
- Require MFA for privileged admin access where configured.
- Check authorization server-side on every admin page, API and server action.
- Email match alone is never sufficient.
- No public admin registration.
- Do not expose admin-only data in client bundles.
- Log denied access attempts and sensitive actions.
- Apply session expiry and reauthentication for high-risk operations.

## 28.3 Admin contact details

Configured platform contact details:

- Email: `tessohmanuel@gmail.com`
- Phone: `+237650921917`
- Additional contact: `+2375207523`

Store editable public contact settings in the database. Do not substitute these platform contacts for a seller's own business contact information.

## 28.4 Admin audit

Record:

- Actor.
- Action.
- Entity type and ID.
- Before/after values where appropriate.
- Timestamp.
- IP/device context where lawful and useful.
- Reason or ticket reference for sensitive actions.

Audit logs must be protected from ordinary modification and visible only to authorized administrators.

---

# 29. Curated Cameroon Business Directory and Initial Data Population

## 29.1 Launch directory requirement

Build an initial curated directory covering **30 leading business activities/sectors/categories** relevant to Cameroon. “Top 30” means 30 business activities or sectors, not a list of 30 individual companies.

For each of the 30 selected activities/categories, research and include at least **20 real, verifiable businesses** where sufficient evidence exists. This creates a target of at least 600 category-to-business placements. A business may appear in multiple categories only when it genuinely operates in each category.

The 30 categories must be selected based on relevance to real Cameroon business activity and the directory's usefulness. Do not invent a ranking and call it an official ranking. Label the list as ERNEXIA's curated launch categories.

## 29.2 Genuine information only

The initial database must be populated with real, researched information. Never fabricate:

- Business names.
- Legal names.
- Addresses or coordinates.
- Phone or WhatsApp numbers.
- Email addresses.
- Websites or social profiles.
- Products and services.
- Product specifications.
- Prices.
- Stock or availability.
- Opening hours.
- Reviews, ratings or testimonials.
- Certifications, awards or partnerships.
- Branches or staff.
- Claims that a company has joined ERNEXIA.

If a field cannot be verified, leave it null or mark it as not publicly verified. Do not guess. Do not create a plausible-looking placeholder value.

## 29.3 Research and source requirements

Prioritize:

1. Official business websites.
2. Official company social media pages.
3. Public company/registry records where accessible and lawful.
4. Reputable industry associations and directories.
5. Credible news or public institutional sources.
6. Other reliable public sources, with lower confidence clearly recorded.

For every curated business and important offering, store:

- Source URL.
- Source title/name.
- Publisher/source type.
- Date checked.
- Fields supported by the source.
- Confidence/verification status.
- Reviewer or import process identifier.
- Last recheck date.
- Notes about conflicting or unavailable information.

Do not scrape in violation of website terms, privacy law or copyright. Publicly visible does not automatically mean free to copy. Store factual information with source references and use logos/photos only when permission or a lawful basis exists.

## 29.4 Database seeding and the important provenance rule

Antigravity must create a repeatable, idempotent data-import/seed pipeline that inserts verified curated businesses, categories, public locations and offerings into Neon PostgreSQL through Prisma.

The application must read these records from the same database-backed services used for seller-created records. They must not be hardcoded into React components, static JSON files or fake homepage arrays.

The public experience should look like a genuinely populated platform: real records appear in homepage sections, category pages, search, filters, maps, business profiles and product/service discovery.

**However, do not falsify who submitted or owns the records.** Curated records must be stored as real database rows, but their internal provenance must truthfully identify them as `CURATED_IMPORT` or equivalent, created/imported by an ERNEXIA admin/import process. Do not set the real business owner as the creator, do not create a fake seller account for a real company, and do not mark the company as having registered, claimed or partnered with ERNEXIA.

Use a provenance model such as:

- `recordOrigin`: `CURATED_IMPORT`, `SELLER_SUBMITTED`, `ADMIN_CREATED`, `API_SYNC`.
- `createdByUserId`: nullable for system/import records, or the actual authorized admin who performed the import.
- `claimedBySellerId`: null until a real claim is approved.
- `claimStatus`: `UNCLAIMED`, `PENDING`, `CLAIMED`, `DISPUTED`.
- `verificationStatus`: a precise state supported by evidence.
- `sourceRecords`: source URL, title, checked date and field-level evidence.
- `importBatchId`: import batch reference.
- `lastVerifiedAt`: date.
- `recordReviewedAt`: date.

The UI may present a curated business profile in the same professional layout as a seller profile, but must not imply the owner personally created it. Where appropriate, use a transparent label such as “Public business information curated by ERNEXIA” and provide a “Claim this business” action.

When an actual owner claims and passes verification, link the existing business row to the seller account. Do not create a duplicate. Preserve import provenance and add claim history.

## 29.5 Products and services in curated records

Only attach products/services that are genuinely evidenced by reliable sources. A business's general industry does not prove that it sells every item in that category. Do not invent a catalogue to make profiles look full.

Where a business has a verified product/service catalogue, store each offering as a database record linked to the business. Where exact product images or prices are unavailable, show a business-level service description or a neutral category placeholder rather than fake details.

## 29.6 Import quality and completion reporting

- Validate duplicates before import.
- Normalize names and locations without merging distinct legal entities incorrectly.
- Keep source provenance.
- Support safe updates without overwriting seller-managed fields.
- Make imports idempotent.
- Generate an import report with inserted, updated, skipped, duplicate, incomplete and rejected counts.
- Do not declare the 600-placement target complete unless the records actually exist and pass validation.
- If fewer than 20 verifiable businesses can be found in a category, report the shortfall honestly and continue research; never fill the gap with invented businesses.

---

# 30. Data Architecture and Database Model

## 30.1 Recommended stack

- Next.js App Router.
- React.
- TypeScript.
- Node.js.
- Tailwind CSS.
- shadcn/ui.
- Lucide React.
- Selective Framer Motion.
- Neon PostgreSQL.
- Prisma ORM and migrations.
- Clerk authentication.
- React Hook Form.
- Zod.
- Recharts.
- UploadThing or a secure equivalent.
- Resend for transactional email.
- Map provider abstraction, such as Google Maps Platform.
- Optional search service behind an adapter.
- Optional FastAPI/Python service only for specialized AI, search processing or analytics workloads where justified.
- Vercel for Next.js hosting.

Do not introduce unnecessary microservices. Next.js should own core application workflows, authorization, business rules and payment orchestration. Neon is the source of truth.

## 30.2 Dynamic-data rule

Dynamic data must be database-driven:

- Businesses and branches.
- Products and services.
- Categories, subcategories and brands.
- Locations and service areas.
- Plans, prices and entitlements.
- Advertising packages and placements.
- Promotions.
- Homepage sections and banners.
- Referral settings.
- Verification criteria.
- Content pages and business stories.
- Platform contact settings.
- Feature configuration.

Static code may contain:

- UI labels only when routed through localization.
- Navigation definitions.
- Permission identifiers.
- Stable enums.
- Validation rules.
- Technical constants.
- Non-sensitive fixed configuration.

## 30.3 Core entities

Design normalized relational models for at least:

- UserProfile / SellerAccount.
- Business.
- BusinessManager.
- BusinessBranch / BusinessLocation.
- BusinessCategory.
- Category / Subcategory.
- Brand.
- Product.
- ProductImage.
- ProductAttribute.
- ProductAvailability.
- InventoryItem / StockMovement.
- Service.
- ServiceImage.
- ServiceCoverageArea.
- Geography: Country, Region, Division, Subdivision, City, Neighborhood.
- BusinessClaim.
- BusinessVerification.
- VerificationEvidence.
- SourceRecord / DataProvenance.
- ImportBatch.
- Review / ReviewResponse / Report.
- Enquiry.
- RFQ / RFQRecipient / Quotation.
- AppointmentRequest.
- Lead / CRMNote / FollowUpReminder.
- SupplierProfile or supplier capabilities on Business.
- PartnershipOpportunity.
- SavedSearch.
- Watchlist / PriceAlert.
- Promotion / PromotionRedemptionEvent where applicable.
- ReferralCode / Referral / ReferralRewardLedger.
- QRAsset.
- AdvertisingPackage / Campaign / Placement / CampaignEvent.
- Subscription / Plan / Entitlement / UsageCounter.
- PlatformOrder / Payment / PaymentEvent / Refund.
- Notification / NotificationPreference.
- SearchEvent / ListingView / ContactEvent.
- AnalyticsAggregate.
- ContentPage / BusinessStory / HomepageSection.
- ApiClient / ApiKeyMetadata / WebhookSubscription.
- AuditLog.
- PlatformSetting.
- SupportRequest.

The exact Prisma schema may use different model names if relationships and requirements are preserved.

## 30.4 Database integrity

- Use UUIDs or a consistent globally unique ID strategy.
- Use foreign keys and relational constraints.
- Use precise decimal types or integer minor units for money.
- Store currency explicitly.
- Store timestamps in UTC.
- Add createdAt and updatedAt fields where relevant.
- Index frequently searched and joined fields.
- Use soft deletion when historical integrity requires it.
- Use Prisma migrations.
- Never duplicate Clerk passwords or secrets.
- Store Clerk user ID as external identity reference.
- Enforce unique constraints where appropriate.
- Use transactions for multi-record workflows.
- Use optimistic concurrency or locking where appropriate for inventory and quota changes.
- Keep audit and payment history immutable or append-only where feasible.

---

# 31. Security, Privacy and Compliance

## 31.1 Application security

- Server-side authorization for all protected operations.
- Seller ownership isolation on every business/listing/enquiry/analytics/payment query.
- Admin allowlist and permission checks.
- Input validation and output encoding.
- CSRF protections where relevant.
- Secure cookies and session controls.
- Rate limiting.
- Brute-force protection.
- Secure file uploads.
- Safe URL validation to prevent open redirects and malicious links.
- Content Security Policy and security headers.
- Dependency and vulnerability checks.
- Secret management through deployment environment variables.
- No secrets in Git or client bundles.
- Logging that avoids passwords, security answers, tokens and sensitive documents.

## 31.2 Privacy

- Collect only necessary personal data.
- Explain data use and retention.
- Obtain consent for optional marketing and notifications.
- Provide unsubscribe.
- Support data access/correction/deletion workflows where applicable.
- Protect customer enquiry details.
- Do not expose private seller account contact details publicly.
- Do not sell personal data.
- Apply retention limits to inactive enquiries, verification documents and logs.
- Review applicable Cameroon and relevant international privacy obligations before launch.

## 31.3 Fraud and abuse

- Duplicate business detection must be risk-based.
- Similar business names alone are not proof of fraud.
- Allow legitimate branches and related businesses.
- Provide manual review and appeal.
- Detect suspicious referrals, fake reviews, spam enquiries, fraudulent claims and ad clicks.
- Apply fair rate limits and explain restrictions.
- Preserve audit evidence for serious abuse.

---

# 32. Notifications and Communication

Support configurable notifications through:

- In-app seller notifications.
- Email via Resend for platform messages.
- Clerk-managed verification messages where configured.
- WhatsApp deep links for direct customer-seller contact.
- Optional browser push notifications after explicit permission.

Events may include:

- New enquiry.
- New RFQ.
- Quotation response.
- Appointment request/update.
- Business claim update.
- Verification update.
- Listing moderation result.
- Payment result.
- Subscription renewal/expiry.
- Ad campaign approval/rejection.
- Low stock.
- Price alert.
- Referral status.
- Security alert.

Do not send promotional notifications without the required consent. Keep transactional and marketing communication separate.

---

# 33. Public Routes and Application Structure

Suggested public routes:

- `/`
- `/discover`
- `/search`
- `/categories`
- `/categories/[slug]`
- `/products/[slug]`
- `/services/[slug]`
- `/businesses`
- `/businesses/[slug]`
- `/businesses/[slug]/locations`
- `/locations`
- `/locations/[slug]`
- `/suppliers`
- `/suppliers/[slug]`
- `/opportunities`
- `/advertise`
- `/stories`
- `/stories/[slug]`
- `/about`
- `/contact`
- `/help`
- `/privacy`
- `/terms`
- `/claim-business/[businessId]`

Seller routes:

- `/seller/register`
- `/seller/sign-in`
- `/seller/forgot-password`
- `/seller/dashboard`
- `/seller/businesses`
- `/seller/catalogue`
- `/seller/products`
- `/seller/services`
- `/seller/inventory`
- `/seller/enquiries`
- `/seller/rfqs`
- `/seller/appointments`
- `/seller/crm`
- `/seller/suppliers`
- `/seller/opportunities`
- `/seller/promotions`
- `/seller/advertising`
- `/seller/analytics`
- `/seller/referrals`
- `/seller/settings`
- `/seller/billing`

Admin routes are grouped under one protected namespace, for example `/admin/*`, with modules described in Section 28.

Route names may be adjusted to fit the existing repository, but the required workflows and separation must remain.

---

# 34. Accessibility, Performance and Reliability

- Responsive from small mobile screens to desktop.
- Keyboard-accessible navigation and controls.
- Visible focus states.
- Semantic headings and landmarks.
- Accessible forms and error messages.
- Sufficient color contrast.
- Reduced-motion support.
- Screen-reader labels for icon-only controls.
- Optimize Core Web Vitals.
- Use image optimization and lazy loading.
- Avoid unnecessary client-side JavaScript.
- Cache public content safely.
- Add observability for errors and performance.
- Provide backup and restore procedures.
- Test database connection resilience.
- Use retry policies carefully; do not duplicate financial operations.
- Define recovery procedures for failed uploads, webhooks and imports.

---

# 35. Testing and Acceptance Criteria

## 35.1 Authentication and account

- Seller can register through the business wizard.
- Email verification is enforced before full dashboard access.
- Seller can manage multiple businesses under one account.
- Three-question recovery requires all three correct answers.
- Security answers are never stored in plaintext.
- Unauthorized seller cannot access another seller's data.
- Admin email allowlist does not bypass Clerk authentication.
- Unauthorized users cannot access admin routes or APIs.

## 35.2 Plans and limits

- Free plan supports up to 3 businesses/account.
- Each free business supports up to 5 active products and 5 active services.
- Product and service quotas are separate.
- Concurrent requests cannot exceed quotas.
- Paid entitlements activate only after trusted payment verification.
- Expired/cancelled entitlements behave according to configured grace rules.

## 35.3 Discovery

- Public visitor can browse without login.
- Search, filters and sorting return real database results.
- Product/service comparison never invents missing attributes.
- Map pins use verified coordinates.
- Nearby search handles denied location permission.
- Sponsored results are labeled.
- AI assistant only references real records and states when data is missing.

## 35.4 Seller workflows

- Seller can create/edit/pause/archive products and services.
- Seller can upload genuine images with validation.
- Seller can receive and respond to enquiries and RFQs.
- Seller can manage follow-up reminders.
- Seller can update stock and availability.
- Seller can create promotions with valid dates and pricing.
- Seller can import catalogue data with preview and error reporting.
- Seller can view analytics derived from actual events.

## 35.5 Business claims and trust

- Curated business can be claimed without duplicate creation.
- Claim approval is audited.
- Unclaimed curated profiles are not falsely shown as owner-registered.
- Verification certificate has a public validation URL and revocation state.
- Reviews cannot be fabricated by the system.
- Suspicious content can be reported and moderated.

## 35.6 Payments and advertising

- Hosted checkout order is created server-side.
- Invalid webhook signature is rejected.
- Duplicate webhook does not duplicate activation.
- Wrong amount/currency/order reference is rejected or held for review.
- Refunds update payment and entitlement history.
- Ads are not displayed as organic results.
- Campaign billing metrics are protected against duplicate events.

## 35.7 Data and launch directory

- Seed/import script is repeatable and idempotent.
- Curated data appears in the same database-backed discovery experience as seller data.
- Every curated business has provenance.
- Unverified fields remain blank or explicitly unverified.
- No fake business, product, price, review, contact or location is introduced.
- The 30-category and 20-business-per-category target is reported honestly.
- Duplicate detection does not incorrectly merge distinct businesses.
- Seller claims preserve original provenance and claim history.

## 35.8 Visual and PWA

- Real African business context is reflected in imagery.
- Product/service imagery is relevant and genuine or transparently illustrative.
- AI-generated imagery is not misrepresented as real business evidence.
- No generic unrelated stock photography dominates the site.
- Mobile layouts are polished and functional.
- PWA install and offline states work.
- Low-data mode reduces unnecessary network usage.

## 35.9 Quality gates

Before release:

- Lint passes.
- TypeScript passes.
- Unit and integration tests pass.
- Critical end-to-end tests pass.
- Production build succeeds.
- Database migrations apply cleanly.
- No critical/high security issue remains unresolved.
- Environment variables are documented.
- Deployment and rollback procedures are documented.
- Backups and restore are tested.
- External provider configuration is tested.
- Deferred features are clearly listed and not falsely marked complete.

---

# 36. Implementation Roadmap — Progressive Delivery

The strategy is to include all suitable ideas in the product plan while delivering them in controlled phases.

## Phase 0 — Repository, architecture and data foundation

- Inspect repository and preserve working code.
- Configure Next.js, TypeScript, Tailwind and component system.
- Configure Neon and Prisma.
- Configure Clerk.
- Configure secure file storage.
- Set up localization framework.
- Create normalized schema and migrations.
- Build audit logging, authorization helpers and entitlement service.
- Establish seed/import pipeline and provenance model.
- Configure CI checks and environment documentation.

## Phase 1 — Public discovery and seller foundation

- Public homepage and discovery.
- Cameroon-wide geography.
- Categories and business profiles.
- Products and services.
- Search, filters and sorting.
- Map/list discovery.
- Seller registration wizard.
- Seller Dashboard.
- Multi-business management.
- Free-plan limits.
- Business claiming baseline.
- WhatsApp/phone/website contact.
- Admin Dashboard core modules.
- Curated directory ingestion with genuine sourced records.
- PWA and responsive design.
- English/French localization foundation.

## Phase 2 — Trust, enquiries and monetization

- Verification workflows.
- Reviews, reports and moderation.
- RFQ and enquiry inbox.
- Seller CRM and reminders.
- Hosted platform payment links.
- Subscription and entitlement activation.
- Advertising campaigns.
- Promotions and deals.
- Seller analytics.
- Referral program.
- QR codes and starter kit.
- Email notifications.

## Phase 3 — Business operations and customer convenience

- Inventory and stock alerts.
- Bulk catalogue import.
- Price watchlists and alerts.
- Saved searches and personal collections.
- Appointment requests.
- Supplier/wholesaler discovery.
- B2B RFQs.
- Partnership opportunities.
- Low-data mode and offline drafts.
- Advanced map discovery.
- Expanded bilingual content workflow.

## Phase 4 — Intelligence and ecosystem expansion

- ERNEXIA AI shopping/business assistant.
- Voice search.
- Advanced seller business intelligence.
- Aggregated Cameroon business intelligence reports.
- Advanced advertising optimization.
- Business stories and expanded SEO landing pages.
- Verification certificate and QR validation.
- AI-assisted seller catalogue tools and reviewed translation.

## Phase 5 — Integrations and platform ecosystem

- Public API.
- Partner integrations.
- Embeddable catalogue widget.
- Advanced B2B collaboration.
- More sophisticated analytics.
- Native mobile apps may be considered as a separate future project.

Phases may overlap where dependencies allow. Do not postpone essential security, privacy, data quality or accessibility requirements to a later phase.

---

# 37. Environment, Deployment and Operations

## 37.1 Environment variables

Provide `.env.example` with variable names and descriptions only. Never commit actual secrets.

Expected categories:

- Neon pooled database URL.
- Neon direct database URL for migrations where required.
- Clerk publishable key and secret key.
- Clerk webhook secret where used.
- Resend API key and verified sender configuration.
- Upload/storage credentials.
- Map provider key.
- Payment provider credentials and webhook secret.
- AI provider credentials.
- Search provider configuration if selected.
- App base URL.
- Admin allowlist configuration.
- Feature flags and rate-limit configuration.

Do not hardcode credentials into source code.

## 37.2 Deployment

- Deploy Next.js to Vercel or another approved compatible host.
- Use Neon PostgreSQL.
- Configure production environment variables.
- Configure domain, HTTPS and redirects.
- Configure Clerk production URLs and allowed origins.
- Configure email sender domain and DNS.
- Configure storage CORS and access rules.
- Configure payment webhook endpoints.
- Run production migrations safely.
- Run seed/import pipeline after reviewing the import report.
- Set up monitoring, backups and error reporting.
- Document rollback and restore.

## 37.3 Operational handover

Provide:

- Setup guide.
- Local development guide.
- Environment variable guide.
- Database migration and seed guide.
- Admin usage guide.
- Seller workflow guide.
- Payment configuration guide.
- Data sourcing and re-verification guide.
- Backup/restore guide.
- Deployment guide.
- Known limitations and deferred features.

---

# 38. Required Antigravity Deliverables

Antigravity must deliver:

1. Complete working source code.
2. Prisma schema and migrations.
3. Idempotent seed/import scripts.
4. Provenance-aware curated business dataset structure.
5. Responsive public website.
6. Seller Dashboard.
7. Admin Dashboard.
8. Authentication and server-side authorization.
9. Business, product and service CRUD.
10. Search, filters, comparison and map discovery.
11. Enquiries, RFQs and seller CRM.
12. Plan limits and entitlement engine.
13. Hosted payment integration adapter.
14. Advertising and promotion workflows.
15. Verification and claim workflows.
16. Seller analytics.
17. PWA and low-data foundations.
18. English/French localization foundation.
19. AI assistant architecture with grounded data retrieval.
20. Automated tests for critical workflows.
21. `.env.example`.
22. README and setup instructions.
23. Deployment instructions.
24. Admin and seller documentation.
25. Production-readiness and known-gaps report.

If an external service requires credentials or business onboarding, implement the adapter and configuration documentation, but mark the integration as pending until it is actually tested. Do not simulate successful payment or verification in production.

---

# 39. Final Product Definition

ERNEXIA is a **Complete Business Ecosystem** built around real business discovery, trusted information and direct commercial connection.

It starts by helping people discover genuine businesses, products and services across Cameroon. It grows by helping sellers manage their catalogues, enquiries, customers, inventory, promotions and performance. It connects businesses to suppliers, wholesalers, distributors and partners. It uses AI, search, maps and data intelligence to make discovery and business growth more useful.

The platform must be visually professional and distinctly grounded in African real-life business environments. Its public directory must be populated with real, researched and database-backed information. Its seller and admin tools must be functional, secure and auditable. Its advanced features must be delivered progressively without weakening the core.

**ERNEXIA must never trade trust for visual fullness.** A smaller directory of genuine, sourced information is better than a larger directory filled with invented businesses, products, prices, images or claims.

**Core principle:** Seed genuine public business information into the database so the platform is populated from day one, preserve truthful internal provenance, and allow real owners to claim and manage their profiles through verification.

---

**ERNEXIA**  
**DISCOVER. CONNECT. GROW.**  
*Cameroon’s Business, Product, Service and B2B Discovery Ecosystem*
