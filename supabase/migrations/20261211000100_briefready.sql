create table public.project_templates (
  key text primary key,
  position integer not null unique,
  definition jsonb not null
);
alter table public.project_templates enable row level security;
revoke all on public.project_templates from anon, authenticated;
grant select on public.project_templates to service_role;

insert into public.project_templates (key, position, definition) values
  ('website', 0, '{}'::jsonb),
  ('general', 1, '{}'::jsonb);

create table public.requirement_fields (
  key text primary key,
  position integer not null unique,
  definition jsonb not null
);
alter table public.requirement_fields enable row level security;
revoke all on public.requirement_fields from anon, authenticated;
grant select on public.requirement_fields to service_role;

insert into public.requirement_fields (key, position, definition) values
  ('project_goal', 0, '{"key": "project_goal", "label": "Project Goal / Type", "category": "deliverable", "criticality": 95, "default_question": "What is the main purpose of the website and who is it for?", "required_for_ready": true}'::jsonb),
  ('ordering', 1, '{"key": "ordering", "label": "Ordering / Core Action", "category": "ordering", "criticality": 100, "default_question": "How should customers place orders or submit requests?", "required_for_ready": true, "applies_when": "ordering_mentioned_or_ecommerce"}'::jsonb),
  ('payment', 2, '{"key": "payment", "label": "Payment Method", "category": "payment", "criticality": 95, "default_question": "Should customers pay online or only submit orders?", "required_for_ready": true, "applies_when": "ordering_mentioned_or_ecommerce"}'::jsonb),
  ('deadline', 3, '{"key": "deadline", "label": "Target Deadline", "category": "timeline", "criticality": 80, "default_question": "What exact date do you need the website launched by?", "required_for_ready": false}'::jsonb),
  ('content', 4, '{"key": "content", "label": "Content & Media Ownership", "category": "content", "criticality": 75, "default_question": "Who will provide the text, menu/catalog, and photos?", "required_for_ready": false}'::jsonb),
  ('pages', 5, '{"key": "pages", "label": "Page Count & Structure", "category": "pages", "criticality": 70, "default_question": "How many pages do you need (e.g., Home, Menu, Order, Contact)?", "required_for_ready": false}'::jsonb),
  ('design_style', 6, '{"key": "design_style", "label": "Design Style", "category": "design", "criticality": 60, "default_question": "What visual style or example websites do you like?", "required_for_ready": false}'::jsonb),
  ('budget', 7, '{"key": "budget", "label": "Budget Range", "category": "budget", "criticality": 65, "default_question": "What is your budget range for this project?", "required_for_ready": false}'::jsonb),
  ('completion', 8, '{"key": "completion", "label": "Completion & Acceptance Criteria", "category": "completion", "criticality": 85, "default_question": "What should we check before handover (e.g., a test order reaches the owner)?", "required_for_ready": true}'::jsonb);

create table public.decision_dependencies (
  key text primary key,
  position integer not null unique,
  definition jsonb not null
);
alter table public.decision_dependencies enable row level security;
revoke all on public.decision_dependencies from anon, authenticated;
grant select on public.decision_dependencies to service_role;

insert into public.decision_dependencies (key, position, definition) values
  ('ordering', 0, '{"id": "ordering", "field_key": "ordering", "question": "How should customers place orders?", "criticality": 100, "unlocks": ["payment", "order_handling", "payment_gateway", "refund_rules"], "options": [{"id": "order_form", "label": "A. Order form, no online payment", "short_summary": "Order submission form; customers pay on pickup/delivery or offline.", "keywords": ["form", "no online payment", "no payment", "just a form", "inquiry form", "without payment"], "adds": [{"id": "deliv_order_form", "text": "Build an online order submission form", "category": "ordering"}, {"id": "deliv_order_notify", "text": "Send order details to owner email or WhatsApp", "category": "ordering"}], "excludes": [{"id": "excl_payment_gateway", "text": "Online payment integration", "category": "payment"}, {"id": "excl_refund_workflow", "text": "Automated checkout refunds & gateway settlement", "category": "payment"}], "resolves": {"ordering": "Order submission form", "payment": "No online payments (order form only)"}, "activates_questions": ["order_handling"], "deactivates_questions": ["payment_gateway", "refund_rules"]}, {"id": "online_checkout", "label": "B. Checkout with online payment", "short_summary": "Full shopping cart and online payment gateway integration.", "keywords": ["checkout", "pay online", "online payment", "stripe", "razorpay", "upi", "card", "cart"], "adds": [{"id": "deliv_cart_checkout", "text": "Build cart and online checkout flow", "category": "ordering"}, {"id": "deliv_payment_gateway", "text": "Integrate online payment gateway & order confirmation", "category": "payment"}], "excludes": [{"id": "excl_manual_only", "text": "Manual-only order request form", "category": "ordering"}], "resolves": {"ordering": "Full online checkout", "payment": "Online payment required at checkout"}, "activates_questions": ["payment_gateway", "refund_rules", "order_handling"], "deactivates_questions": []}, {"id": "whatsapp_order", "label": "C. WhatsApp pre-filled order button", "short_summary": "Customers pick items and send a pre-filled WhatsApp message.", "keywords": ["whatsapp", "chat button", "message order"], "adds": [{"id": "deliv_whatsapp_btn", "text": "Add pre-filled WhatsApp order button", "category": "ordering"}], "excludes": [{"id": "excl_payment_gateway", "text": "Online payment integration", "category": "payment"}, {"id": "excl_backend_orders", "text": "Order management dashboard", "category": "ordering"}], "resolves": {"ordering": "WhatsApp order button", "payment": "Handled directly in WhatsApp / on delivery"}, "activates_questions": ["order_handling"], "deactivates_questions": ["payment_gateway", "refund_rules"]}]}'::jsonb),
  ('payment', 1, '{"id": "payment", "field_key": "payment", "question": "Should customers pay online or only submit orders?", "criticality": 95, "unlocks": ["payment_gateway", "refund_rules", "order_handling"], "options": [{"id": "no_online_payment", "label": "A. Order form, no online payment", "short_summary": "No online payments. Customers submit order details only.", "keywords": ["no online payment", "no payment", "just a form", "cash", "pay on delivery", "pay later", "offline"], "adds": [{"id": "deliv_order_form", "text": "Build an online order submission form (no online payment)", "category": "ordering"}], "excludes": [{"id": "excl_payment_gateway", "text": "Online payment gateway integration", "category": "payment"}, {"id": "excl_refund_workflow", "text": "Online cancellation and refund rules", "category": "payment"}], "resolves": {"payment": "No online payments; order submission form only", "ordering": "Online order form"}, "activates_questions": ["order_handling"], "deactivates_questions": ["payment_gateway", "refund_rules"]}, {"id": "online_payment_enabled", "label": "B. Checkout with online payment", "short_summary": "Customers pay online during checkout.", "keywords": ["pay online", "online payment", "gateway", "checkout", "card", "upi", "stripe", "razorpay"], "adds": [{"id": "deliv_cart_checkout", "text": "Build checkout with online payment", "category": "payment"}, {"id": "deliv_payment_receipt", "text": "Automated payment receipt and order confirmation", "category": "payment"}], "excludes": [], "resolves": {"payment": "Online payment at checkout", "ordering": "Checkout with payment"}, "activates_questions": ["payment_gateway", "refund_rules", "order_handling"], "deactivates_questions": []}]}'::jsonb),
  ('pages', 2, '{"id": "pages", "field_key": "pages", "question": "How many pages does the website need?", "criticality": 70, "unlocks": ["navigation_scope", "content"], "options": [{"id": "single_page", "label": "A. Single landing page", "short_summary": "One scrollable page with sections for menu/services, order, and contact.", "keywords": ["1 page", "one page", "single page", "landing page"], "adds": [{"id": "deliv_single_page", "text": "Design and build 1 responsive landing page", "category": "pages"}], "excludes": [{"id": "excl_multi_nav", "text": "Multi-page routing and separate subpages", "category": "pages"}], "resolves": {"pages": "1 landing page"}, "activates_questions": [], "deactivates_questions": []}, {"id": "multi_page", "label": "B. Multi-page site (4-5 pages)", "short_summary": "Dedicated pages for Home, Catalog/Menu, Ordering, About, and Contact.", "keywords": ["4 pages", "5 pages", "multi-page", "multiple pages", "separate pages"], "adds": [{"id": "deliv_multi_page", "text": "Design and build 4-5 dedicated pages with navigation", "category": "pages"}], "excludes": [], "resolves": {"pages": "4-5 dedicated pages"}, "activates_questions": ["content"], "deactivates_questions": []}]}'::jsonb),
  ('content', 3, '{"id": "content", "field_key": "content", "question": "Who will provide the menu/copy and photos?", "criticality": 75, "unlocks": ["content_deadline"], "options": [{"id": "client_provides", "label": "A. Client provides all text and photos", "short_summary": "Client supplies final copy, pricing, and images before build.", "keywords": ["i will provide", "client will provide", "we have photos", "we will send", "owner provides"], "adds": [{"id": "deliv_client_assets", "text": "Integrate client-supplied text, pricing, and photography", "category": "content"}], "excludes": [{"id": "excl_copywriting", "text": "Copywriting and custom photo sourcing", "category": "content"}], "resolves": {"content": "Client provides all text and photos"}, "activates_questions": ["content_deadline"], "deactivates_questions": []}, {"id": "freelancer_placeholders", "label": "B. Freelancer drafts copy & placeholders", "short_summary": "Freelancer writes starter copy and uses licensed stock imagery.", "keywords": ["you write", "placeholder", "stock", "freelancer", "draft for us"], "adds": [{"id": "deliv_starter_copy", "text": "Draft starter website copy and source stock photos", "category": "content"}], "excludes": [], "resolves": {"content": "Freelancer drafts copy and placeholder imagery"}, "activates_questions": [], "deactivates_questions": ["content_deadline"]}]}'::jsonb),
  ('completion', 4, '{"id": "completion", "field_key": "completion", "question": "What should we check before handover?", "criticality": 85, "unlocks": [], "options": [{"id": "test_order_owner", "label": "A. A test order reaches the owner", "short_summary": "Handover passes once a live test order reaches the owner and mobile views look clean.", "keywords": ["test order", "reaches the owner", "email arrives", "mobile", "smoke test"], "adds": [{"id": "deliv_test_order", "text": "Acceptance check: a test order reaches the owner", "category": "completion"}], "excludes": [], "resolves": {"completion": "A test order reaches the owner and mobile layout is verified"}, "activates_questions": [], "deactivates_questions": []}, {"id": "full_uat", "label": "B. Full UAT checklist & client signoff", "short_summary": "Formal staging review across desktop/mobile browsers with written signoff.", "keywords": ["uat", "signoff", "staging", "all browsers", "checklist"], "adds": [{"id": "deliv_uat_signoff", "text": "Acceptance check: staging UAT checklist and written client signoff", "category": "completion"}], "excludes": [], "resolves": {"completion": "Full staging UAT checklist and written signoff"}, "activates_questions": [], "deactivates_questions": []}]}'::jsonb),
  ('deadline', 5, '{"id": "deadline", "field_key": "deadline", "question": "What exact date do you need the website by?", "criticality": 80, "unlocks": [], "options": [{"id": "standard_timeline", "label": "A. Standard 2-3 week delivery", "short_summary": "Full review cycle, staging preview, and refinements over 2-3 weeks.", "keywords": ["2 weeks", "3 weeks", "two weeks", "three weeks", "end of month", "flexible"], "adds": [{"id": "deliv_staging_cycle", "text": "Include staging review and revision round before launch", "category": "timeline"}], "excludes": [], "resolves": {"deadline": "2-3 weeks from kickoff"}, "activates_questions": [], "deactivates_questions": []}, {"id": "rush_timeline", "label": "B. Rush 5-7 day launch", "short_summary": "Fast turnaround focused on essential launch pages only.", "keywords": ["this week", "5 days", "7 days", "next week", "urgent", "friday", "monday"], "adds": [{"id": "deliv_mvp_launch", "text": "Prioritize core MVP launch within 5-7 days", "category": "timeline"}], "excludes": [{"id": "excl_extra_revisions", "text": "Multiple design revision cycles", "category": "timeline"}], "resolves": {"deadline": "Rush 5-7 days (core MVP scope)"}, "activates_questions": [], "deactivates_questions": []}]}'::jsonb),
  ('design_style', 6, '{"id": "design_style", "field_key": "design_style", "question": "What visual style or reference websites do you have in mind?", "criticality": 60, "unlocks": [], "options": [{"id": "clean_template", "label": "A. Clean modern preset with brand colors", "short_summary": "Use a clean responsive layout styled with logo and brand palette.", "keywords": ["clean", "minimal", "simple", "template", "brand colors"], "adds": [{"id": "deliv_brand_styling", "text": "Apply brand palette and responsive typography", "category": "design"}], "excludes": [], "resolves": {"design_style": "Clean minimal layout with brand colors"}, "activates_questions": [], "deactivates_questions": []}, {"id": "custom_visual", "label": "B. Custom bespoke layout from references", "short_summary": "Create custom UI mockups from 2-3 client reference sites.", "keywords": ["custom", "bespoke", "figma", "reference", "unique"], "adds": [{"id": "deliv_custom_mockup", "text": "Design custom Figma mockup before development", "category": "design"}], "excludes": [], "resolves": {"design_style": "Custom visual design with mockup approval"}, "activates_questions": [], "deactivates_questions": []}]}'::jsonb);

create table public.followup_questions (
  key text primary key,
  position integer not null unique,
  definition jsonb not null
);
alter table public.followup_questions enable row level security;
revoke all on public.followup_questions from anon, authenticated;
grant select on public.followup_questions to service_role;

insert into public.followup_questions (key, position, definition) values
  ('order_handling', 0, '{"id": "order_handling", "field_key": "order_handling", "question": "Who confirms and processes incoming orders?", "criticality": 72, "unlocks_count": 0}'::jsonb),
  ('payment_gateway', 1, '{"id": "payment_gateway", "field_key": "payment_gateway", "question": "Which payment methods and merchant account owner will be used?", "criticality": 88, "unlocks_count": 1}'::jsonb),
  ('refund_rules', 2, '{"id": "refund_rules", "field_key": "refund_rules", "question": "What are the cancellation and refund rules?", "criticality": 68, "unlocks_count": 0}'::jsonb),
  ('content_deadline', 3, '{"id": "content_deadline", "field_key": "content_deadline", "question": "By what date will you share the final menu/text and photos?", "criticality": 64, "unlocks_count": 0}'::jsonb);

create function public.briefready_decision_graph() returns json
language sql stable
set search_path = ''
as $$
  select json_build_object(
    'version', '1.0',
    'project_types', (select jsonb_agg(key order by position) from public.project_templates),
    'fields', (select jsonb_agg(definition order by position) from public.requirement_fields),
    'decisions', (select json_object_agg(key, definition order by position) from public.decision_dependencies),
    'followup_questions', (select json_object_agg(key, definition order by position) from public.followup_questions)
  );
$$;
revoke all on function public.briefready_decision_graph() from public, anon, authenticated;
grant execute on function public.briefready_decision_graph() to service_role;

create table public.saved_briefs (
  id uuid not null,
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  title text not null check (char_length(btrim(title)) between 1 and 250),
  brief_text text not null check (char_length(brief_text) between 1 and 100000),
  updated_at timestamptz not null default now(),
  primary key (user_id, id)
);
alter table public.saved_briefs enable row level security;
revoke all on public.saved_briefs from anon, authenticated;
grant select, insert, update, delete on public.saved_briefs to authenticated;
create policy saved_briefs_owner on public.saved_briefs
  for all to authenticated using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);
