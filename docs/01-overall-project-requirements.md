# 01 — GreenCycle Overall Project Requirements

**Project:** GreenCycle — Smart Waste Collection & Recycling Platform  
**Source of truth:** `Assignment-10_CAT_0014` (31-page assignment PDF).  
**Purpose:** complete must-have scope and business rules for the frontend and its integration with the backend.

> The assignment PDF is authoritative. The API paths in Document 02 are a proposed consistent REST contract for implementing the PDF requirements; they are not claimed to be literal paths prescribed by the PDF.

## 1. Project objective

Build a platform where households and businesses request waste collection and a waste-management company manages approval, operator assignment, pickup, weighing, payment, sorting, and recycling. The platform should make collection easier and encourage responsible recycling.

## 2. Roles — exactly three

| Role | Responsibilities |
|---|---|
| Customer | Register/login, submit collection requests, track own requests, pay final fees, view payment and recycling information, manage own profile. |
| Operator | View only assigned requests, schedule pickups, record actual collected weight, view final fee, record recyclable/non-recyclable weights and processing details. |
| Admin | Manage categories, operators, service areas, all requests, approvals/rejections, operator assignments, and platform-wide dashboard information. |

Role rules:
- Public registration creates Customer accounts only. No role selector.
- Admin accounts are created through secure initial setup.
- Only Admin can create Operator accounts.
- Users cannot change their own roles.
- Customer cannot access Operator/Admin pages or another Customer's records.
- Operator cannot access Admin/Customer dashboards or another Operator's assigned requests.
- Admin can access administrative pages.
- Frontend route guards improve navigation but do not replace Express JWT verification and role middleware.

## 3. Technology required by the assignment

### Frontend
- Next.js App Router.
- TypeScript or JavaScript.
- Tailwind CSS.
- Choose one UI library: ShadCN UI, DaisyUI, or HeroUI.
- Framer Motion / Motion for subtle animations.

### Authentication and authorization
- Better Auth.
- MongoDB adapter.
- JWT integration.
- Role-Based Access Control (RBAC).

### Backend and services
- Node.js and Express.js.
- MongoDB.
- Mongoose is listed in the assignment's Tech Stack section.
- Choose exactly one payment gateway: SSLCommerz or Stripe.
- Google Gemini API or another suitable AI API.
- Cloudinary or another suitable image-hosting service.
- Recharts for charts.
- React Hook Form and Zod are optional.
- Git and GitHub.

**Existing project implementation note:** if the project continues with the previously selected native MongoDB Node.js driver instead of Mongoose, that is a deliberate deviation from the PDF's listed backend stack. It does not change the frontend requirements, but it may carry assignment/rubric risk. Do not silently describe the native driver as Mongoose.

## 4. Public website — must have

### Global navigation
- Responsive navbar with GreenCycle logo/brand.
- Home, About Us, Services, Categories navigation.
- Logged out: Login and Register actions.
- Logged in: Dashboard link, profile information/dropdown, Profile and Logout.
- Dashboard destination is role-aware.

### Public pages
- Home page.
- About Us page.
- Services page.
- Waste Categories page.
- Login page.
- Customer Registration page.

### Homepage required sections
1. Hero with heading, short description, waste-management image, Request Waste Pickup and Explore Services actions.
2. Dynamic active waste categories from backend.
3. Why Choose Us.
4. How It Works.
5. Recycling Awareness.
6. Two additional relevant sections.

The How It Works explanation must reflect the actual workflow: Customer submits request → Admin approves and assigns Operator → Operator schedules and collects → Customer pays → Operator records sorting/recycling → request completes.

### Services and Categories
- Show real active categories from backend; do not hardcode business records.
- Category cards show name, image, description and relevant details.
- Category page shows accepted waste examples and price per kg where available.
- Include category details and Request Pickup actions.
- Do not create a separate service-management system: Admin-managed waste categories are the source for public service/category displays.

### Footer
Include logo, short platform description, quick links, waste category links, contact information (configured real email/phone), social links, Privacy Policy, Terms and Conditions, and copyright.

## 5. Customer dashboard — must have

Dashboard route: `/dashboard`.

Required pages/features:
- Overview: Total Requests, Pending Requests, Scheduled Pickups, Completed Collections, Total Waste Collected, Total Amount Paid; recent requests and status overview.
- Request Waste Collection: five-step flow described below.
- My Collection Requests: search by request number, status filter, request details, date sorting.
- Request details: request number, categories, estimated/actual weights, address, scheduled date, Operator, estimated/final fees, payment and collection status, notes, recycling summary, status timeline.
- Payment History: own transactions, details, status, retry for failed/cancelled payment.
- Profile: view/update own profile.

### Customer request — five steps
1. Select one or more active Admin-created waste categories.
2. Enter estimated weight per category in kg, optional description and optional waste image.
3. Enter pickup address, city/area, preferred date, time slot, optional instructions. Only active Admin-managed service areas can be selected.
4. Review categories, estimated quantities, unit prices, estimated fee and pickup information.
5. Submit. Backend creates unique request number, saves customer/category/quantity/pricing/pickup data, sets request status `REQUESTED` and payment status `UNPAID`.

The estimate is not the final charge. The Operator records actual weight after collection. Customer cannot approve a request or assign an Operator.

### Customer cancellation
Customer may cancel only while request status is `REQUESTED`, `APPROVED`, or `SCHEDULED`. Customer cannot directly cancel after collection starts. Backend must enforce this.

## 6. Operator dashboard — must have

Dashboard route: `/operator/dashboard`.

Required pages/features:
- Overview: Total Assigned Requests, New Assigned Requests, Scheduled Pickups, Collected Requests, Completed Requests.
- Charts: collection statistics, waste category distribution, total collected waste weight.
- My Assigned Requests: only the logged-in Operator's assigned requests.
- Request detail and pickup scheduling.
- Actual waste collection recording.
- Final fee display.
- Waste sorting and recycling records.

### Operator workflow
1. View assigned request and customer/pickup/category/estimated-weight/instruction details.
2. Confirm pickup date and time slot. After saving, status becomes `SCHEDULED`.
3. After collection, record actual weight for each selected category; optional proof image, notes and collection date. Status becomes `COLLECTED`.
4. Backend calculates final fee from actual weights and saved per-kg prices. Once confirmed, status becomes `AWAITING_PAYMENT`.
5. After successful payment, record recyclable and non-recyclable weights per category, optional recycling centre and notes.
6. Validate `recyclable weight + non-recyclable weight = actual collected weight`.
7. Processing status is only `PENDING` or `PROCESSED`. When all categories are processed, Operator can mark request `COMPLETED`.

Operator cannot change unit prices or submit an arbitrary final fee.

## 7. Admin dashboard — must have

Dashboard route: `/admin/dashboard`.

### Overview
Summary cards:
- Total Customers.
- Total Operators.
- Total Collection Requests.
- Pending Requests.
- Scheduled Pickups.
- Completed Requests.
- Total Waste Collected.
- Total Recycled Waste.
- Total Revenue.

Charts:
- Monthly Collection Requests.
- Monthly Revenue.
- Waste Category Distribution.
- Recycled vs Non-Recycled Waste.
- Collection Request Status Distribution.

All figures must come from actual database records.

### Admin management pages
- Waste Categories: create, view, update, deactivate/delete.
- Operators: create, view, update, activate/deactivate, view assignments/statistics.
- Collection Areas: create, view, update, activate/deactivate/delete unused areas.
- Collection Requests: view/search/filter, details, approve/reject, assign/reassign Operator before collection starts.

Category fields: name, description, image, price per kg, active/inactive.
Operator creation fields: full name, email, phone, temporary password.
Area fields: area name, city/district, short description, active/inactive.
Rejection must save a reason and notify Customer. Admin must not delete requests containing collection/payment records. Deactivate categories already used in records rather than destroying historical information.

## 8. Business workflow and exact status values

Normal request workflow:

`REQUESTED → APPROVED → SCHEDULED → COLLECTED → AWAITING_PAYMENT → PAID → COMPLETED`

Alternative outcomes:
- `REJECTED`: Admin rejects before collection.
- `CANCELLED`: Customer or Admin cancels before collection, subject to business rules.

Request statuses:
`REQUESTED`, `APPROVED`, `REJECTED`, `SCHEDULED`, `COLLECTED`, `AWAITING_PAYMENT`, `PAID`, `COMPLETED`, `CANCELLED`.

Payment statuses:
`UNPAID`, `PENDING`, `PAID`, `FAILED`.

Keep request status and payment status separate in UI and API. Example: request `AWAITING_PAYMENT` with payment `UNPAID`.

### Pricing
Estimated fee is based on estimated quantity and current category pricing.
Final fee is calculated by backend from actual collected weight and saved price per kg:

`Final Fee = Sum(Actual Weight × Saved Price per KG)`

Save applicable prices with the request so later category price changes do not rewrite historical request fees.

### Payment
- Implement exactly one gateway: SSLCommerz or Stripe.
- Backend creates the payment session.
- Frontend redirects to gateway and displays result states.
- Only server/gateway-verified payment may become `PAID`.
- Never trust a browser success redirect alone.
- Prevent duplicate successful payments and duplicate transaction processing.
- Allow retry after failed/cancelled attempts.

## 9. AI Waste Management Assistant — mandatory

Provide chatbot UI that:
- Displays user messages and AI responses.
- Supports multiple messages.
- Shows loading indicator and useful error state.
- Helps users understand waste categories and accepted waste.
- Suggests suitable categories from user descriptions.
- Explains recycling of plastic, paper, glass and metal.
- Explains the platform/request process and provides waste-reduction tips.

AI must not invent collection records, payment information or platform statistics. General recycling assistance is sufficient. AI image classification, image generation and advanced automation are optional, not required. Keep AI API key on backend; frontend calls Express endpoint.

## 10. Additional requirements

- Loading states for initial app, dashboards, tables, form submission, image upload, payment processing and AI response.
- Custom 404, 500, unauthorized and access-denied pages.
- In-app notifications stored in MongoDB and associated with correct user. Examples: request created/approved/rejected, pickup scheduled, waste collected, payment completed, recycling completed. Normal API fetching is enough; WebSockets are not required.
- Image hosting (Cloudinary or equivalent) for category images, Customer/Operator profile images, waste images and collection proof images. Upload is optional except category images. Validate type and size.
- Frontend and backend validation for registration, login, collection requests, category creation, pricing, Operator creation, recycling records and payment information.
- Responsive mobile, tablet and desktop layouts.
- Admin/Operator relevant pages must support advanced search, sorting, filtering and pagination.

## 11. Challenge requirements

1. Advanced search, sorting, filtering and pagination on relevant Admin and Operator pages.
2. Advanced JWT verification and resource ownership in Express.
3. MongoDB aggregation-based real dashboard statistics:
   - Total collected waste by category.
   - Total recyclable/non-recyclable waste.
   - Monthly waste collection.
   - Monthly revenue.
   - Area-wise collection.
   - Recycling centre performance.
   - Request status distribution.
4. Payment and processing validation:
   - Prevent duplicate successful payments and duplicate transaction processing.
   - Verify transaction details with gateway.
   - Validate actual collected quantities.

## 12. UI quality requirements

- Unique professional environmental/recycling visual identity.
- Consistent heading fonts, sizes and colours.
- Readable text and balanced paragraph spacing.
- Uniform image dimensions.
- Consistent button styles.
- Proper spacing/alignment and equal-sized cards in similar sections.
- Suitable icons/illustrations and subtle animations.
- Dashboard: responsive sidebar, consistent theme, full-width content, summary cards, charts, paginated tables, search/filter controls, profile and notifications, destructive-action confirmation dialogs.
- If X social icon is used, use current X logo.
- Avoid horizontal overflow and broken responsive layouts.

## 13. Explicitly not required

Do not make these mandatory:
- Real-time WebSocket notifications.
- Complicated batch management.
- Automated transportation.
- External recycling-centre integration.
- AI image classification.
- AI image generation.
- Advanced AI automation.

## 14. Submission deliverables

Prepare:
- Live frontend URL.
- Live backend URL.
- GitHub repository URL.
- Admin demo credentials.
- Operator demo credentials.
- Customer demo credentials.
