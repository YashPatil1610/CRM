# Car detailing CRM system

_Started 2026-08-17 14:52 UTC_

---

## User

Make UI mockups for 

I wan to build a CRM system for a business. The business is Car detailing an provides variety of services and the system should also provide services based on car type

## Assistant



## Assistant

_[tool: ask_user]_

Waiting on your answers — the car-type pricing rules and service list matter most.

## User

Answered — primary_user: Shop owner/manager running the business, Front-desk staff booking customers; device: Desktop + phone; core_screens: Dashboard / today's overview, Booking flow (pick car type → services → time), Calendar / scheduling board, Customer profile + vehicle history, Job detail / work order for detailers, Service & pricing…; car_types: We categarise by car types like sedan, HUV , SUV etc and price changes as per package and car size; services: We offer various PPF packages and ceramic coating packages, also window film services and washing services; business_shape: Fixed shop,…

## Assistant



## Assistant

_[tool: ask_user]_

Waiting on the visual direction.

## User

Answered — vibe: Clean modern SaaS — generous whitespace, cards, soft shadows; accent: #b91c1c; type: Neutral grotesque (Helvetica / Neue Haas style); open_questions: 1. Also, give option to import customer data from different sources

## Assistant

_[tool: dc_write]_

_[tool: dc_js_str_replace]_

_[tool: dc_html_str_replace]_

_[tool: ready_for_verification]_

Three things to look at, on one canvas:

**1a** — full clickable prototype (1380px). Sidebar switches all nine screens; the booking flow is live: pick a car band and every service price recalculates (Hatchback ×0.85 → Luxury ×1.65), services toggle into the quote rail, slot grid respects bay capacity. Customers screen has the **Import** link → source picker (CSV/Excel, Google Contacts, Tally, WhatsApp, Zoho, other CRM).

**1b** — booking as a single price matrix instead of a wizard, so front desk can quote any band over the phone without stepping through.

**1c** — dark kanban floor board for a bay-mounted screen.

Service names and prices are placeholders — send me your real PPF/ceramic/film package names and prices and I'll swap them in. No phone views yet; say the word and I'll add the front-desk screens on mobile.

