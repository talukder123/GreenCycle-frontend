# 03 — GreenCycle Page-by-Page UI Design & Authentication Flow

**Source of truth:** `Assignment-10_CAT_0014` PDF.  
**Goal:** give the frontend developer/AI coding agent a page-level design specification. Design choices below are implementation guidance; all required functionality and business rules remain those of the PDF.

## 1. Global design system

### Visual direction
Create a clean, modern environmental platform. The interface should feel trustworthy and practical, not like a generic admin template.

### Suggested GreenCycle palette
- Primary green: `#087F5B`.
- Dark green: `#065F46`.
- Light green: `#D1FAE5`.
- Accent amber: `#F59E0B`.
- Page background: `#F8FAFC`.
- Main text: `#1E293B`.
- Muted text: slate grey.
- White surfaces with subtle borders.

Use this palette consistently. Keep contrast accessible. Use green for primary actions/success, amber for pending/warning, red for destructive/error, and neutral colours for ordinary information.

### Typography and components
- Use one readable sans-serif family consistently.
- Establish consistent H1/H2/body/caption sizes.
- Use consistent button height, input height, border and focus treatment.
- Keep cards in the same section equal in size.
- Use uniform image aspect ratios within repeated card groups.
- Use suitable Lucide icons/illustrations.
- Use subtle motion only; avoid distracting animation.
- Use clear status badges, but keep request status separate from payment status.
- Prefer tidy, square/low-radius surfaces and clear borders; avoid excessive pill-shaped UI.

### Responsive breakpoints
- Mobile: one-column content, collapsible navigation/sidebar, tables become stacked rows or horizontally manageable responsive layouts.
- Tablet: two-column grids where space allows; sidebar may collapse.
- Desktop: full dashboard sidebar and content area; cards/charts use multi-column grids.
- No horizontal page overflow.

## 2. Shared public layout

### Navbar
Desktop:
- Left: GreenCycle logo + wordmark.
- Middle: Home, About Us, Services, Categories.
- Right when logged out: Login and Register.
- Right when logged in: Dashboard, notification indicator if available, profile avatar/name and dropdown (Profile, Logout).

Mobile:
- Logo on left, menu toggle on right.
- Navigation links and auth actions inside accessible mobile menu.
- Logged-in menu shows correct role dashboard.

Behaviour:
- Public navigation remains accessible to everyone.
- Dashboard link is role-aware.
- Request Pickup CTA redirects guest to login/register and authenticated Customer to request form.
- Do not show Customer request actions as if Operator/Admin can submit Customer requests.

### Footer
Use a multi-column footer:
1. Brand, logo and short platform description.
2. Quick links.
3. Waste category links.
4. Contact details and social links.
Bottom strip: Privacy Policy, Terms and Conditions, copyright.
Use configured contact details, not fabricated phone/email addresses.

## 3. Public pages

### 3.1 Homepage `/`
Suggested page order:
1. **Hero:** two-column desktop layout. Left: strong headline, concise supporting copy, primary “Request Waste Pickup” and secondary “Explore Services”. Right: high-quality waste sorting/recycling photo or illustration.
2. **Waste categories:** heading and short intro; dynamic cards loaded from active categories. Each card has consistent image, name, short description and Learn More.
3. **Why Choose GreenCycle:** benefit cards with simple icons.
4. **How It Works:** clear numbered steps: request → Admin approval/Operator assignment → scheduled pickup and collection → payment → sorting/recycling.
5. **Recycling awareness:** visual educational content and responsible disposal message.
6. **Additional section 1:** a relevant environmental impact/awareness section.
7. **Additional section 2:** a relevant call-to-action or FAQ section.
8. Footer.

States:
- Loading skeleton for category cards.
- Empty state if no active categories.
- Error state with retry if category API fails.
- Do not display invented category names/prices.

### 3.2 About Us `/about`
- Intro/hero explaining GreenCycle's purpose.
- Mission and vision content.
- Explain how the platform connects households/businesses with waste collection and recycling operations.
- Use relevant imagery and concise content.
- CTA to Services or Request Pickup.
- Do not claim unverified statistics, partnerships or certifications.

### 3.3 Services `/services`
- Intro banner and short service explanation.
- Service/category cards sourced from active category API.
- Each card: image, category/service name, description, relevant accepted-waste information and details link.
- Request Pickup CTA.
- Loading, empty and API error states.
- Do not implement separate service CRUD; Admin manages categories.

### 3.4 Waste Categories `/waste-categories`
- Page heading and explanatory text.
- Responsive category grid.
- Optional search/filter if useful.
- Each card: image, category name, description, accepted examples and price per kg when supplied by backend.
- Details modal or category detail section.
- Request Pickup CTA.
- Only active categories appear publicly.

### 3.5 Login `/login`
- Focused centered or split-screen auth panel.
- GreenCycle logo and short welcome message.
- Email and password fields.
- Show/hide password control.
- Login button with loading state.
- Google login button.
- Link to Register and optional Forgot Password.
- Inline validation and clear server error feedback.
- Do not show a role selector.

### 3.6 Registration `/register`
- Form fields: Full Name, Email, Password, Phone Number.
- Clear labels, validation and password visibility control.
- Create Account button with loading state.
- Google login/registration if enabled by Better Auth.
- Link to Login.
- No role selector. Every public registration creates Customer.

### 3.7 System/error pages
- **404:** friendly not-found message, GreenCycle visual, Home CTA.
- **500:** friendly unexpected-error message and retry/home CTA.
- **Unauthorized:** explain login is required, Login CTA.
- **Access denied:** explain the account does not have permission, link to own dashboard.
- Avoid exposing stack traces or private server details.

## 4. Shared dashboard shell

Each role gets its own dashboard shell with:
- Responsive sidebar.
- GreenCycle brand.
- Role-appropriate navigation only.
- Main content area with page title and breadcrumb.
- Header with notifications and profile menu.
- Responsive content width.
- Summary cards, charts, tables and filters where relevant.
- Confirmation dialogs for destructive actions.
- Loading skeletons, empty states and error states.

Do not use one unfiltered navigation menu that exposes links from all roles. The backend still enforces access.

## 5. Customer pages — design details

### 5.1 Customer overview `/dashboard`
Top: greeting and short overview.
Summary row/grid:
- Total Requests.
- Pending Requests.
- Scheduled Pickups.
- Completed Collections.
- Total Waste Collected.
- Total Amount Paid.

Below:
- Recent requests table/list: request number, date, status, payment status, action.
- Request status overview/chart.
- Clear Request Waste Pickup CTA.
Only show logged-in Customer's own data.

### 5.2 Request wizard `/dashboard/request-pickup`
Use a clear stepper with five labelled stages and Back/Continue controls. Preserve entered values when moving between steps.

**Step 1 — Categories**
- Grid/list of active categories with image, name, description and price/kg.
- Multi-select category cards/checkboxes.
- Show selected count.

**Step 2 — Estimated quantity**
- One row/card per selected category.
- Numeric estimated weight in kg.
- Optional description.
- Optional waste image upload.
- Validate positive weight and image type/size.

**Step 3 — Pickup details**
- Pickup address.
- City/area selector populated from active service areas.
- Preferred date.
- Available time slot selector.
- Optional additional instructions.

**Step 4 — Review**
- Summary of selected categories and estimated kg.
- Show backend-provided unit prices and estimated fee.
- Pickup address/date/time.
- Edit action to return to earlier step.
- Clearly label fee as estimated, not final.

**Step 5 — Submit**
- Final confirmation and Submit Request.
- Loading state while saving.
- On success show unique request number and link to request details.
- On error retain form data and show actionable message.

### 5.3 My requests `/dashboard/requests`
- Page heading and Request Pickup action.
- Search field for request number.
- Request-status filter and date sorting.
- Paginated table on desktop; stacked request cards on mobile.
- Columns: request no., request date, pickup date, request status, payment status, action.
- Distinct badges for request and payment status.
- Empty state with CTA.

### 5.4 Request details `/dashboard/requests/[id]`
- Header with request number and separate request/payment badges.
- Status timeline.
- Pickup details and category/weight breakdown.
- Estimated and actual weights.
- Assigned Operator information when available.
- Estimated and final fee.
- Collection notes and proof if supplied.
- Payment panel with Pay Now only when eligible.
- Recycling summary once available.
- Cancel action only when request status is `REQUESTED`, `APPROVED` or `SCHEDULED`; show confirmation dialog.
- Do not show another Customer's request.

### 5.5 Payment history `/dashboard/payments`
- Summary of paid/pending amounts if available from real data.
- Paginated table: request number, transaction ID, amount, method, date, payment status, details/action.
- Retry action only for failed/cancelled attempts when backend permits.
- Payment detail view/modal.
- Payment success/failure/cancel result pages or clear result states.
- Display PAID only after server-confirmed gateway verification.

### 5.6 Customer profile `/dashboard/profile`
- Avatar/profile image.
- Full name, email and phone.
- Edit allowed profile fields.
- Email change is not required.
- Save/cancel controls and success/error feedback.

### 5.7 Customer notifications `/dashboard/notifications`
- Notification list with title/message/time/read state.
- Mark one read and mark all read.
- Only current Customer's notifications.

### 5.8 AI assistant `/dashboard/assistant`
- Chat-style conversation area.
- Distinguish user and assistant messages.
- Message input and send action.
- Loading indicator while waiting.
- Error state with retry.
- Suggested prompts may help explain categories/recycling.
- Never present generated content as real request/payment/statistics data.

## 6. Operator pages — design details

### 6.1 Operator overview `/operator/dashboard`
Summary cards:
- Total Assigned Requests.
- New Assigned Requests.
- Scheduled Pickups.
- Collected Requests.
- Completed Requests.

Charts:
- Collection statistics.
- Waste category distribution.
- Total collected waste weight.

Below: recent assigned requests with request number, Customer, pickup date, area, status and Open action. All data belongs to logged-in Operator's assignments.

### 6.2 Assigned requests `/operator/requests`
- Search by request number/customer where permitted.
- Filters by request status, date and area if supported.
- Sort and pagination.
- Desktop table/mobile cards.
- Show request number, Customer, pickup address/date, categories, estimated weight and status.
- Never show unassigned requests or another Operator's assignments.

### 6.3 Request operations `/operator/requests/[id]`
Use sections or tabs:
1. Request overview and Customer/pickup details.
2. Schedule pickup form: confirmed date and time slot; Save Schedule.
3. Collection form: actual weight for each selected category, collection date, optional proof image and notes.
4. Final fee panel: read-only backend-calculated total, saved unit price and actual weight breakdown.

Show the current request status and allowed next action. Do not let Operator edit unit prices or manually type final fee. Validate values and display backend errors.

### 6.4 Recycling `/operator/recycling`
- List assigned requests eligible for recycling after successful payment.
- Open request to view each category and actual collected weight.
- Per category form: recyclable weight, non-recyclable weight, optional recycling centre, processing notes.
- Show equation/validation: recyclable + non-recyclable must equal actual collected weight.
- Processing status limited to `PENDING` or `PROCESSED`.
- Complete request action enabled only when every category is processed.
- Do not add batch-management or external recycling-centre integration.

### 6.5 Operator profile `/operator/profile`
- Profile avatar, name, email, phone and permitted editable fields.
- Optional profile image upload.
- Save/cancel with feedback.

### 6.6 Operator notifications `/operator/notifications`
- Show assignment and workflow notifications relevant to this Operator.
- Mark read controls.
- No real-time WebSocket requirement.

### 6.7 Operator AI assistant `/operator/assistant`
Same general recycling chatbot UI and behaviour; do not expose private Customer/payment records through AI.

## 7. Admin pages — design details

### 7.1 Admin overview `/admin/dashboard`
Top summary cards:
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
- Request Status Distribution.

Use actual database aggregation results. Provide date range/filter only if supported by backend. No hardcoded figures.

### 7.2 Categories `/admin/categories`
- Page title, Create Category action.
- Search, active/inactive filter, sorting and pagination.
- Table: image, name, price/kg, status, created/updated if available, actions.
- Create/edit form fields: category name, description, category image (required), price/kg, active state.
- Details modal/page.
- Confirm before delete/deactivate.
- Delete only unused categories; deactivate categories referenced by records.
- Public pages show active categories only.

### 7.3 Create/edit category
- Clearly labelled fields and validation.
- Image preview and upload progress.
- Price per kg must be valid positive amount.
- Active/inactive control.
- Save and cancel.
- Show field-level errors and server feedback.

### 7.4 Operators `/admin/operators`
- Search, status filter, sorting and pagination.
- Table: name, email, phone, active status, assigned request count, actions.
- Create Operator form: full name, email, phone, temporary password.
- Details page shows profile, activation state, assignments and collection statistics.
- Allow update and activate/deactivate.
- Delete only unused Operator; deactivate when historical/assigned records exist.
- Only Admin can create Operator accounts.

### 7.5 Service areas `/admin/areas`
- List/table with area name, city/district, description and active status.
- Search/filter/pagination if relevant.
- Create/edit form.
- Activate/deactivate and delete unused area with confirmation.
- Customer request form only offers active areas.

### 7.6 All requests `/admin/requests`
- Search by request number and Customer name.
- Filter by request status and payment status.
- Sort by request date and paginate.
- Table: request number, Customer, area, date, request status, payment status, assigned Operator, action.
- Detail page contains request, pricing, collection, payment and recycling information.
- Admin can approve and assign an active Operator.
- Admin can reject with mandatory reason.
- Admin can reassign before collection starts.
- Do not delete requests containing collection/payment records.

### 7.7 Admin notifications/profile
- Notifications page: Admin's own notifications, read controls.
- Profile page: Admin profile details and permitted edits.

## 8. Authentication and authorization flow — page behaviour

### Guest navigation
- Guest can access public pages.
- Guest clicking Request Pickup is sent to `/login` or `/register`.
- After successful Customer login, continue to `/dashboard/request-pickup` if the intended action was preserved safely.

### Customer registration
1. `/register` form collects Full Name, Email, Password, Phone.
2. Client-side validation.
3. Better Auth registration call.
4. Backend/auth configuration assigns Customer role; ignore any client-supplied role.
5. Establish session/JWT.
6. Redirect to `/dashboard`.

### Email/password login
1. Submit credentials to Better Auth.
2. On success, resolve authenticated user's verified role.
3. Customer → `/dashboard`.
4. Operator → `/operator/dashboard`.
5. Admin → `/admin/dashboard`.
6. On invalid credentials, remain on login and show clear error.

### Google login
1. User clicks Continue with Google.
2. Better Auth performs OAuth redirect/return.
3. Resolve account and verified role.
4. Apply same role-based destination.
5. Ensure newly created public Google accounts receive Customer role only; do not allow OAuth payload to choose privileged role.

### Protected route handling
- No session/token → redirect to `/login`, optionally preserve safe callback path.
- Valid Customer on `/dashboard/*` → allow own Customer area.
- Valid Operator on `/operator/*` → allow Operator area.
- Valid Admin on `/admin/*` → allow Admin area.
- Wrong role → `/access-denied` or own dashboard.
- Expired/invalid token → clear invalid auth state and send to login.
- API `401` → authentication failure; `403` → permission failure.
- Express verifies JWT and checks role/ownership for every protected API.

### Logout
- Call Better Auth sign-out.
- Clear client auth state.
- Navigate to `/login` or homepage.
- Protected API access must fail after logout/expiry.

## 9. Reusable UI states and interactions

Every data-driven page should handle:
- Loading: skeletons for cards/tables; spinner/progress for actions.
- Empty: explain no records and show a relevant CTA when appropriate.
- Error: friendly message and retry where possible.
- Success: concise toast/confirmation.
- Validation: field-level errors plus server-side validation.
- Destructive actions: confirmation dialog.
- Pagination/search/filter: server-backed, not merely cosmetic.
- Image uploads: preview, file type/size validation and progress.
- Payment: processing state; server-verified result only.

## 10. Final design acceptance checklist

- [ ] Consistent GreenCycle colour, typography, spacing, buttons and icon style.
- [ ] Public navbar/footer responsive and role-aware.
- [ ] All public pages implemented.
- [ ] Login, Customer-only registration and Google login flow implemented.
- [ ] Customer dashboard pages and five-step request wizard implemented.
- [ ] Operator dashboard, assignment list, schedule, collection and recycling implemented.
- [ ] Admin dashboard, categories, operators, areas and requests implemented.
- [ ] Separate request/payment status presentation.
- [ ] Loading, empty, error and success states.
- [ ] Notifications and AI chatbot UI.
- [ ] 404, 500, unauthorized and access-denied pages.
- [ ] Mobile, tablet and desktop layouts verified.
- [ ] Every protected API action uses backend authorization and resource ownership.
