-- GlobalVista PostgreSQL schema — Modules 02 + 03 + 04 + Auto-Update Engine.
-- UUID PKs, UTC timestamps, FKs, uniques. Backend phase: NestJS + PostgreSQL.
-- Passwords: Argon2id hashes only. Sessions: HttpOnly cookies, hashed tokens.

CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- ============ Module 02: identity & profile ============
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email_normalized TEXT NOT NULL UNIQUE,
  password_hash TEXT,                       -- Argon2id; nullable for federated auth
  account_status TEXT NOT NULL DEFAULT 'pending_verification'
    CHECK (account_status IN ('pending_verification','active','suspended','closed')),
  email_verified_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  last_login_at TIMESTAMPTZ
);
CREATE TABLE countries (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  iso2 CHAR(2) UNIQUE, iso3 CHAR(3) UNIQUE, numeric_code TEXT,
  official_name TEXT, common_name TEXT NOT NULL, capital TEXT,
  region TEXT, currency_code CHAR(3), calling_code TEXT,
  status TEXT NOT NULL DEFAULT 'published',
  coverage_state TEXT NOT NULL DEFAULT 'coverage_in_progress',
  published_at TIMESTAMPTZ, created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE TABLE user_profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE,
  first_name TEXT, middle_name TEXT, last_name TEXT, display_name TEXT,
  date_of_birth DATE,
  nationality_country_id UUID REFERENCES countries(id),
  residence_country_id UUID REFERENCES countries(id),
  residence_city TEXT, preferred_language TEXT DEFAULT 'en', timezone TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(), updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE TABLE user_emails (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  email TEXT NOT NULL, normalized_email TEXT NOT NULL UNIQUE,
  is_primary BOOLEAN NOT NULL DEFAULT true, verified_at TIMESTAMPTZ
);
CREATE TABLE user_phones (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  country_calling_code TEXT, phone_e164 TEXT, verified_at TIMESTAMPTZ,
  is_primary BOOLEAN NOT NULL DEFAULT false
);
CREATE TABLE auth_identities (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  provider TEXT NOT NULL, provider_subject TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (provider, provider_subject)
);
CREATE TABLE user_sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  session_token_hash TEXT NOT NULL, device_label TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(), expires_at TIMESTAMPTZ NOT NULL,
  last_seen_at TIMESTAMPTZ, revoked_at TIMESTAMPTZ
);
CREATE TABLE email_verification_tokens (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  token_hash TEXT NOT NULL, expires_at TIMESTAMPTZ NOT NULL,
  used_at TIMESTAMPTZ, created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE TABLE password_reset_tokens (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  token_hash TEXT NOT NULL, expires_at TIMESTAMPTZ NOT NULL,
  used_at TIMESTAMPTZ, created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE TABLE mfa_methods (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  method_type TEXT NOT NULL, encrypted_secret TEXT,
  verified_at TIMESTAMPTZ, disabled_at TIMESTAMPTZ
);
CREATE TABLE mfa_recovery_codes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  code_hash TEXT NOT NULL, used_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE TABLE user_consents (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  consent_type TEXT NOT NULL, policy_version TEXT NOT NULL,
  granted BOOLEAN NOT NULL, captured_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  withdrawn_at TIMESTAMPTZ, source TEXT
);
CREATE TABLE security_events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE SET NULL,
  event_type TEXT NOT NULL, occurred_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  ip_risk_metadata JSONB, user_agent_metadata JSONB, outcome TEXT
);
CREATE TABLE goals (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code TEXT NOT NULL UNIQUE, label TEXT NOT NULL, description TEXT,
  active BOOLEAN NOT NULL DEFAULT true
);
CREATE TABLE user_goals (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  goal_id UUID NOT NULL REFERENCES goals(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (user_id, goal_id)
);
CREATE TABLE subjects (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  parent_id UUID REFERENCES subjects(id), name TEXT NOT NULL,
  normalized_name TEXT NOT NULL, aliases JSONB DEFAULT '[]',
  active BOOLEAN NOT NULL DEFAULT true
);
CREATE TABLE grading_scales (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  country_id UUID REFERENCES countries(id), name TEXT NOT NULL,
  min_value NUMERIC, max_value NUMERIC, description TEXT
);
CREATE TABLE user_education (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  qualification TEXT, education_level_code TEXT,
  field_of_study_id UUID REFERENCES subjects(id),
  institution_name TEXT, institution_id UUID,
  country_id UUID REFERENCES countries(id),
  start_date DATE, end_date DATE,
  status TEXT CHECK (status IN ('completed','ongoing','discontinued')),
  grade_value TEXT, grade_scale_id UUID REFERENCES grading_scales(id),
  CHECK (end_date IS NULL OR start_date IS NULL OR end_date >= start_date)
);
CREATE TABLE user_experience (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  employer_name TEXT, job_title TEXT, description TEXT,
  country_id UUID REFERENCES countries(id),
  start_date DATE, end_date DATE, currently_working BOOLEAN NOT NULL DEFAULT false,
  CHECK (end_date IS NULL OR start_date IS NULL OR end_date >= start_date)
);
CREATE TABLE skills (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL, normalized_name TEXT NOT NULL UNIQUE,
  category TEXT, active BOOLEAN NOT NULL DEFAULT true
);
CREATE TABLE user_skills (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  skill_id UUID NOT NULL REFERENCES skills(id),
  proficiency_level TEXT, years_experience NUMERIC,
  UNIQUE (user_id, skill_id)
);
CREATE TABLE languages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code TEXT NOT NULL UNIQUE, name TEXT NOT NULL   -- BCP-47 code
);
CREATE TABLE user_languages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  language_id UUID NOT NULL REFERENCES languages(id),
  proficiency_level TEXT, certification_name TEXT, score TEXT,
  UNIQUE (user_id, language_id)
);
CREATE TABLE user_study_preferences (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE,
  preferred_levels JSONB DEFAULT '[]', preferred_subjects JSONB DEFAULT '[]',
  study_modes JSONB DEFAULT '[]', preferred_intakes JSONB DEFAULT '[]',
  tuition_max NUMERIC(14,2), tuition_currency CHAR(3), funding_need TEXT
);
CREATE TABLE user_career_preferences (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE,
  target_roles JSONB DEFAULT '[]', industries JSONB DEFAULT '[]',
  job_types JSONB DEFAULT '[]', preferred_locations JSONB DEFAULT '[]',
  salary_min NUMERIC(14,2), salary_currency CHAR(3), relocation_willingness TEXT
);
CREATE TABLE user_travel_preferences (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE,
  interests JSONB DEFAULT '[]', preferred_regions JSONB DEFAULT '[]',
  budget_min NUMERIC(14,2), budget_max NUMERIC(14,2), budget_currency CHAR(3)
);
CREATE TABLE user_business_preferences (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE,
  sectors JSONB DEFAULT '[]', preferred_regions JSONB DEFAULT '[]',
  investment_range TEXT, currency CHAR(3)
);
CREATE TABLE user_notification_preferences (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE,
  deadline_alerts BOOLEAN NOT NULL DEFAULT true,
  saved_search_alerts BOOLEAN NOT NULL DEFAULT false,
  product_updates BOOLEAN NOT NULL DEFAULT false, channels JSONB DEFAULT '{}'
);
CREATE TABLE user_preferred_countries (
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  country_id UUID NOT NULL REFERENCES countries(id),
  PRIMARY KEY (user_id, country_id)
);
CREATE TABLE onboarding_progress (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE,
  current_step INT NOT NULL DEFAULT 1, completed_steps JSONB DEFAULT '[]',
  status TEXT NOT NULL DEFAULT 'in_progress',
  started_at TIMESTAMPTZ NOT NULL DEFAULT now(), completed_at TIMESTAMPTZ,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE TABLE onboarding_responses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  form_version TEXT, step_code TEXT, response_payload JSONB,
  saved_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE TABLE profile_change_log (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  section TEXT, changed_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  change_summary TEXT, actor_type TEXT
);

-- ============ Module 04: education database ============
CREATE TABLE regions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL, parent_region_id UUID REFERENCES regions(id), region_type TEXT
);
CREATE TABLE country_languages (
  country_id UUID NOT NULL REFERENCES countries(id),
  language_code TEXT NOT NULL, language_role TEXT NOT NULL,
  is_official BOOLEAN NOT NULL DEFAULT false,
  PRIMARY KEY (country_id, language_code, language_role)
);
CREATE TABLE administrative_areas (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  country_id UUID NOT NULL REFERENCES countries(id),
  parent_area_id UUID REFERENCES administrative_areas(id),
  name TEXT NOT NULL, area_type TEXT, source_status TEXT
);
CREATE TABLE cities (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  country_id UUID NOT NULL REFERENCES countries(id),
  administrative_area_id UUID REFERENCES administrative_areas(id),
  name TEXT NOT NULL, normalized_name TEXT NOT NULL,
  latitude NUMERIC(9,6), longitude NUMERIC(9,6),
  UNIQUE (country_id, normalized_name, administrative_area_id)
);
CREATE TABLE institution_categories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(), code TEXT NOT NULL UNIQUE, label TEXT NOT NULL
);
CREATE TABLE ownership_types (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(), code TEXT NOT NULL UNIQUE, label TEXT NOT NULL
);
CREATE TABLE institutions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  country_id UUID NOT NULL REFERENCES countries(id),
  primary_city_id UUID REFERENCES cities(id),
  official_name TEXT NOT NULL, normalized_name TEXT NOT NULL, display_name TEXT,
  category_id UUID REFERENCES institution_categories(id),
  ownership_id UUID REFERENCES ownership_types(id),
  legal_name TEXT, founded_year INT,
  website_url TEXT, admissions_url TEXT, international_url TEXT,
  recognition_status TEXT NOT NULL DEFAULT 'recognition_not_confirmed',
  accrediting_body TEXT, recognition_jurisdiction TEXT,
  recognition_evidence_url TEXT, recognition_valid_from DATE, recognition_valid_to DATE,
  verification_status TEXT NOT NULL DEFAULT 'discovered',
  lifecycle_status TEXT NOT NULL DEFAULT 'draft',
  source_checked_at TIMESTAMPTZ, next_review_at TIMESTAMPTZ,
  published_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(), updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE TABLE institution_aliases (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  institution_id UUID NOT NULL REFERENCES institutions(id) ON DELETE CASCADE,
  alias TEXT NOT NULL, language_code TEXT, alias_type TEXT,
  UNIQUE (institution_id, alias)
);
CREATE TABLE campuses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  institution_id UUID NOT NULL REFERENCES institutions(id) ON DELETE CASCADE,
  city_id UUID REFERENCES cities(id), name TEXT NOT NULL,
  campus_type TEXT NOT NULL DEFAULT 'main', address TEXT,
  latitude NUMERIC(9,6), longitude NUMERIC(9,6),
  website_url TEXT, email TEXT, phone TEXT,
  delivery_modes JSONB DEFAULT '[]', lifecycle_status TEXT NOT NULL DEFAULT 'active',
  verification_status TEXT NOT NULL DEFAULT 'reviewed',
  source_checked_at TIMESTAMPTZ
);
CREATE TABLE institution_contacts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  institution_id UUID NOT NULL REFERENCES institutions(id) ON DELETE CASCADE,
  campus_id UUID REFERENCES campuses(id),
  contact_type TEXT, value TEXT, label TEXT, is_public BOOLEAN NOT NULL DEFAULT true
);
CREATE TABLE academic_units (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  institution_id UUID NOT NULL REFERENCES institutions(id) ON DELETE CASCADE,
  campus_id UUID REFERENCES campuses(id),
  parent_unit_id UUID REFERENCES academic_units(id),
  name TEXT NOT NULL, unit_type TEXT, website_url TEXT, status TEXT DEFAULT 'active'
);
CREATE TABLE award_levels (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(), code TEXT NOT NULL UNIQUE, label TEXT NOT NULL
);
CREATE TABLE delivery_modes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(), code TEXT NOT NULL UNIQUE, label TEXT NOT NULL
);
CREATE TABLE programmes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  institution_id UUID NOT NULL REFERENCES institutions(id),
  academic_unit_id UUID REFERENCES academic_units(id),
  official_title TEXT NOT NULL, normalized_title TEXT NOT NULL,
  award_level_id UUID REFERENCES award_levels(id), award_name TEXT,
  primary_subject_id UUID REFERENCES subjects(id),
  duration_min NUMERIC, duration_max NUMERIC, duration_unit TEXT,
  study_load TEXT, summary TEXT,
  verification_status TEXT NOT NULL DEFAULT 'discovered',
  lifecycle_status TEXT NOT NULL DEFAULT 'draft',
  source_checked_at TIMESTAMPTZ, next_review_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(), updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE TABLE programme_subjects (
  programme_id UUID NOT NULL REFERENCES programmes(id) ON DELETE CASCADE,
  subject_id UUID NOT NULL REFERENCES subjects(id),
  is_primary BOOLEAN NOT NULL DEFAULT false,
  PRIMARY KEY (programme_id, subject_id)
);
CREATE TABLE programme_campuses (
  programme_id UUID NOT NULL REFERENCES programmes(id) ON DELETE CASCADE,
  campus_id UUID NOT NULL REFERENCES campuses(id),
  delivery_mode_id UUID REFERENCES delivery_modes(id),
  PRIMARY KEY (programme_id, campus_id, delivery_mode_id)
);
CREATE TABLE programme_offerings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  programme_id UUID NOT NULL REFERENCES programmes(id) ON DELETE CASCADE,
  campus_id UUID REFERENCES campuses(id),
  previous_offering_id UUID REFERENCES programme_offerings(id),
  intake_name TEXT, academic_year TEXT, start_date DATE,
  application_open DATE, application_deadline TIMESTAMPTZ, deadline_timezone TEXT,
  opened_at TIMESTAMPTZ,                 -- stamped on transition to Open (Newly Opened)
  delivery_mode_id UUID REFERENCES delivery_modes(id),
  language_code TEXT, international_available BOOLEAN,
  status TEXT NOT NULL DEFAULT 'not_stated',
  official_apply_url TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE TABLE admission_requirements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  programme_id UUID NOT NULL REFERENCES programmes(id) ON DELETE CASCADE,
  offering_id UUID REFERENCES programme_offerings(id),
  requirement_type TEXT, operator TEXT, value_text TEXT,
  numeric_value NUMERIC, unit TEXT, applicant_category TEXT,
  is_mandatory BOOLEAN NOT NULL DEFAULT true, notes TEXT
);
CREATE TABLE language_requirements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  programme_id UUID NOT NULL REFERENCES programmes(id) ON DELETE CASCADE,
  offering_id UUID REFERENCES programme_offerings(id),
  test_code TEXT, overall_min NUMERIC, component_scores JSONB,
  exemptions_text TEXT, validity_months INT
);
CREATE TABLE fee_schedules (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  programme_id UUID NOT NULL REFERENCES programmes(id) ON DELETE CASCADE,
  offering_id UUID REFERENCES programme_offerings(id),
  campus_id UUID REFERENCES campuses(id),
  applicant_category TEXT NOT NULL DEFAULT 'international',
  fee_type TEXT NOT NULL DEFAULT 'tuition',
  amount NUMERIC(14,2),                  -- NULL = not published (never 0/free)
  currency_code CHAR(3),
  billing_basis TEXT CHECK (billing_basis IN
    ('per_year','per_semester','per_credit','per_course','full_programme','one_time')),
  academic_year TEXT, valid_from DATE, valid_to DATE,
  is_estimate BOOLEAN NOT NULL DEFAULT false,
  status TEXT NOT NULL DEFAULT 'not_published',
  source_checked_at TIMESTAMPTZ,
  CHECK (amount IS NULL OR amount >= 0)
);
CREATE TABLE course_units (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  programme_id UUID NOT NULL REFERENCES programmes(id) ON DELETE CASCADE,
  code TEXT, title TEXT, credits NUMERIC, credit_system TEXT,
  semester_number INT, prerequisites JSONB, description TEXT, status TEXT DEFAULT 'active'
);
CREATE TABLE standalone_courses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  institution_id UUID NOT NULL REFERENCES institutions(id),
  campus_id UUID REFERENCES campuses(id), title TEXT NOT NULL,
  award_level_id UUID REFERENCES award_levels(id),
  subject_id UUID REFERENCES subjects(id),
  duration_value NUMERIC, duration_unit TEXT,
  delivery_mode_id UUID REFERENCES delivery_modes(id),
  language_code TEXT, status TEXT DEFAULT 'draft'
);
CREATE TABLE sources (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  source_type TEXT NOT NULL CHECK (source_type IN ('webpage','rss','api')),
  title TEXT, url TEXT NOT NULL, publisher TEXT,
  country_id UUID REFERENCES countries(id),
  institution_id UUID REFERENCES institutions(id),
  reliability_level INT CHECK (reliability_level BETWEEN 1 AND 5),
  access_checked_at TIMESTAMPTZ, next_check_at TIMESTAMPTZ,
  cadence_days INT NOT NULL DEFAULT 14,
  status TEXT NOT NULL DEFAULT 'active'
);
CREATE TABLE evidence (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  source_id UUID NOT NULL REFERENCES sources(id),
  entity_type TEXT NOT NULL, entity_id UUID NOT NULL, field_path TEXT,
  source_excerpt TEXT, observed_value JSONB,
  retrieved_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  evidence_status TEXT, reviewer_id UUID REFERENCES users(id)
);
CREATE TABLE record_versions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  entity_type TEXT NOT NULL, entity_id UUID NOT NULL, version_no INT NOT NULL,
  before_json JSONB, after_json JSONB,
  changed_by UUID REFERENCES users(id), change_reason TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE TABLE review_tasks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  entity_type TEXT, entity_id UUID, field_path TEXT,
  priority TEXT DEFAULT 'normal', assigned_to UUID REFERENCES users(id),
  due_at TIMESTAMPTZ, status TEXT NOT NULL DEFAULT 'awaiting_review',
  resolution_notes TEXT, created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE TABLE import_batches (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  source_id UUID REFERENCES sources(id),
  uploaded_by UUID REFERENCES users(id), file_name TEXT,
  mapping_json JSONB, validation_json JSONB,
  status TEXT NOT NULL DEFAULT 'preview', committed_at TIMESTAMPTZ,
  rollback_state TEXT
);
CREATE TABLE correction_reports (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  entity_type TEXT, entity_id UUID, field_path TEXT,
  suggested_value TEXT, evidence_url TEXT, explanation TEXT,
  reporter_user_id UUID REFERENCES users(id),
  status TEXT NOT NULL DEFAULT 'awaiting_review',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ============ Module 03: opportunities, matching, saved, alerts ============
CREATE TABLE providers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL, provider_type TEXT,
  country_id UUID REFERENCES countries(id),
  website TEXT, verification_status TEXT DEFAULT 'reviewed'
);
CREATE TABLE opportunities (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  type TEXT NOT NULL, title TEXT NOT NULL, slug TEXT NOT NULL,
  provider_id UUID REFERENCES providers(id),
  destination_country_id UUID REFERENCES countries(id),
  summary TEXT, description TEXT,
  status TEXT NOT NULL DEFAULT 'draft',
  verification_status TEXT NOT NULL DEFAULT 'discovered',
  opening_date DATE, deadline_at TIMESTAMPTZ, deadline_timezone TEXT,
  opened_at TIMESTAMPTZ,                 -- Newly Opened stamp
  previous_cycle_id UUID REFERENCES opportunities(id),
  source_checked_at TIMESTAMPTZ, published_at TIMESTAMPTZ, expires_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(), updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (type, slug)
);
CREATE TABLE opportunity_sources (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  opportunity_id UUID NOT NULL REFERENCES opportunities(id) ON DELETE CASCADE,
  source_type TEXT, source_url TEXT NOT NULL, source_title TEXT,
  is_official BOOLEAN NOT NULL DEFAULT true,
  checked_at TIMESTAMPTZ, reviewer_id UUID REFERENCES users(id), notes TEXT,
  CHECK (source_url LIKE 'https://%')
);
CREATE TABLE opportunity_versions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  opportunity_id UUID NOT NULL REFERENCES opportunities(id) ON DELETE CASCADE,
  version_no INT NOT NULL, snapshot JSONB NOT NULL,
  changed_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  changed_by UUID REFERENCES users(id), change_summary TEXT
);
CREATE TABLE scholarship_details (
  opportunity_id UUID PRIMARY KEY REFERENCES opportunities(id) ON DELETE CASCADE,
  funding_category TEXT, award_duration TEXT, application_url TEXT,
  opening_date DATE, deadline_at TIMESTAMPTZ, deadline_timezone TEXT,
  recurring BOOLEAN NOT NULL DEFAULT false, cycle_label TEXT
);
CREATE TABLE scholarship_coverage (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  opportunity_id UUID NOT NULL REFERENCES opportunities(id) ON DELETE CASCADE,
  coverage_type TEXT NOT NULL, amount NUMERIC(14,2), currency CHAR(3),
  frequency TEXT, coverage_notes TEXT, verified BOOLEAN NOT NULL DEFAULT false,
  CHECK (amount IS NULL OR amount >= 0)
);
CREATE TABLE opportunity_eligibility_rules (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  opportunity_id UUID NOT NULL REFERENCES opportunities(id) ON DELETE CASCADE,
  criterion_code TEXT NOT NULL, operator TEXT, rule_value JSONB,
  is_mandatory BOOLEAN NOT NULL DEFAULT true, explanation TEXT,
  source_id UUID REFERENCES sources(id),
  effective_from DATE, effective_to DATE
);
CREATE TABLE opportunity_subjects (
  opportunity_id UUID NOT NULL REFERENCES opportunities(id) ON DELETE CASCADE,
  subject_id UUID NOT NULL REFERENCES subjects(id),
  PRIMARY KEY (opportunity_id, subject_id)
);
CREATE TABLE opportunity_study_levels (
  opportunity_id UUID NOT NULL REFERENCES opportunities(id) ON DELETE CASCADE,
  level_code TEXT NOT NULL,
  PRIMARY KEY (opportunity_id, level_code)
);
CREATE TABLE opportunity_nationalities (
  opportunity_id UUID NOT NULL REFERENCES opportunities(id) ON DELETE CASCADE,
  country_id UUID NOT NULL REFERENCES countries(id),
  eligibility_type TEXT NOT NULL DEFAULT 'eligible',
  PRIMARY KEY (opportunity_id, country_id)
);
CREATE TABLE opportunity_institutions (
  opportunity_id UUID NOT NULL REFERENCES opportunities(id) ON DELETE CASCADE,
  institution_id UUID NOT NULL REFERENCES institutions(id),
  relation_type TEXT NOT NULL DEFAULT 'participating',
  PRIMARY KEY (opportunity_id, institution_id, relation_type)
);
CREATE TABLE institution_scholarships (
  institution_id UUID NOT NULL REFERENCES institutions(id),
  scholarship_id UUID NOT NULL REFERENCES opportunities(id),
  relationship_type TEXT NOT NULL, source_id UUID REFERENCES sources(id),
  PRIMARY KEY (institution_id, scholarship_id, relationship_type)
);
CREATE TABLE programme_scholarships (
  programme_id UUID NOT NULL REFERENCES programmes(id),
  scholarship_id UUID NOT NULL REFERENCES opportunities(id),
  relationship_type TEXT NOT NULL, source_id UUID REFERENCES sources(id),
  PRIMARY KEY (programme_id, scholarship_id, relationship_type)
);
CREATE TABLE match_runs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  profile_version TEXT, ruleset_version TEXT NOT NULL,
  started_at TIMESTAMPTZ NOT NULL DEFAULT now(), completed_at TIMESTAMPTZ,
  status TEXT NOT NULL DEFAULT 'completed', filters JSONB
);
CREATE TABLE opportunity_matches (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  match_run_id UUID NOT NULL REFERENCES match_runs(id) ON DELETE CASCADE,
  opportunity_id UUID NOT NULL REFERENCES opportunities(id),
  eligibility_state TEXT NOT NULL,       -- eligible | disqualified | unknown
  relevance_score INT,                   -- NULL = insufficient data (withheld)
  score_version TEXT, reasons JSONB, missing_fields JSONB,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (match_run_id, opportunity_id)
);
CREATE TABLE eligibility_assessments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  opportunity_id UUID NOT NULL REFERENCES opportunities(id),
  opportunity_version TEXT, profile_version TEXT,
  overall_state TEXT NOT NULL, assessed_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE TABLE eligibility_assessment_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  assessment_id UUID NOT NULL REFERENCES eligibility_assessments(id) ON DELETE CASCADE,
  criterion_code TEXT NOT NULL, user_value JSONB, rule_value JSONB,
  result_state TEXT NOT NULL CHECK (result_state IN ('meets','fails','unknown')),
  explanation TEXT, source_id UUID REFERENCES sources(id)
);
CREATE TABLE user_match_feedback (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  opportunity_id UUID NOT NULL REFERENCES opportunities(id),
  feedback_type TEXT NOT NULL, reason_code TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE TABLE saved_opportunities (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  opportunity_id UUID NOT NULL REFERENCES opportunities(id),
  saved_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  personal_status TEXT NOT NULL DEFAULT 'interested',
  private_note TEXT, deadline_snapshot TIMESTAMPTZ,
  UNIQUE (user_id, opportunity_id)
);
CREATE TABLE collections (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  name TEXT NOT NULL, description TEXT,
  visibility TEXT NOT NULL DEFAULT 'private',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(), updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE TABLE collection_items (
  collection_id UUID NOT NULL REFERENCES collections(id) ON DELETE CASCADE,
  saved_opportunity_id UUID NOT NULL REFERENCES saved_opportunities(id) ON DELETE CASCADE,
  added_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (collection_id, saved_opportunity_id)
);
CREATE TABLE saved_searches (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  name TEXT NOT NULL, search_query JSONB NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(), updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE TABLE opportunity_alerts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  saved_search_id UUID REFERENCES saved_searches(id),
  opportunity_id UUID REFERENCES opportunities(id),
  alert_type TEXT, frequency TEXT NOT NULL DEFAULT 'weekly',
  channels JSONB DEFAULT '["in_app"]', is_active BOOLEAN NOT NULL DEFAULT true,
  last_sent_at TIMESTAMPTZ
);
CREATE TABLE user_notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  notification_type TEXT, title TEXT NOT NULL, body TEXT,
  related_type TEXT, related_id UUID,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(), read_at TIMESTAMPTZ
);
CREATE TABLE deadline_reminders (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  saved_opportunity_id UUID NOT NULL REFERENCES saved_opportunities(id) ON DELETE CASCADE,
  remind_at TIMESTAMPTZ NOT NULL, channel TEXT NOT NULL DEFAULT 'in_app',
  status TEXT NOT NULL DEFAULT 'scheduled', sent_at TIMESTAMPTZ
);

-- ============ Auto-Update Engine ============
CREATE TABLE source_checks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  source_id UUID REFERENCES sources(id),
  checked_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  http_status INT, final_url TEXT, page_title TEXT, content_hash TEXT,
  outcome TEXT NOT NULL CHECK (outcome IN
    ('ok','changed','broken','moved','blocked_by_robots','error')),
  detail TEXT
);
CREATE TABLE review_queue (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  item_type TEXT NOT NULL,               -- source_change | discovered | correction
  entity_type TEXT, entity_id UUID,
  payload JSONB NOT NULL,
  status TEXT NOT NULL DEFAULT 'awaiting_review'
    CHECK (status IN ('discovered','awaiting_review','approved','rejected')),
  detected_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  reviewed_by UUID REFERENCES users(id), reviewed_at TIMESTAMPTZ,
  review_notes TEXT
);
CREATE TABLE data_health (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  computed_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  total_sources INT, sources_ok INT, sources_changed INT,
  sources_broken INT, sources_moved INT, stale_records INT,
  expired_records INT, review_queue_items INT, summary JSONB
);
CREATE TABLE lifecycle_events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  entity_type TEXT NOT NULL, entity_id UUID NOT NULL,
  from_state TEXT, to_state TEXT NOT NULL,
  occurred_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  detected_by TEXT NOT NULL DEFAULT 'engine', notes TEXT
);

-- ============ Indexes ============
CREATE INDEX idx_institutions_country ON institutions(country_id, category_id, ownership_id, recognition_status);
CREATE INDEX idx_institutions_name ON institutions(normalized_name);
CREATE INDEX idx_campuses_institution ON campuses(institution_id, city_id);
CREATE INDEX idx_programmes_institution ON programmes(institution_id, award_level_id, primary_subject_id, lifecycle_status);
CREATE INDEX idx_offerings_deadline ON programme_offerings(application_deadline, status, start_date);
CREATE INDEX idx_offerings_opened ON programme_offerings(opened_at);
CREATE INDEX idx_fees_programme ON fee_schedules(programme_id, currency_code, applicant_category, valid_from);
CREATE INDEX idx_evidence_entity ON evidence(entity_type, entity_id, field_path);
CREATE INDEX idx_opportunities_type ON opportunities(type, status, verification_status, deadline_at);
CREATE INDEX idx_opportunities_opened ON opportunities(opened_at);
CREATE INDEX idx_matches_run ON opportunity_matches(match_run_id, relevance_score DESC);
CREATE INDEX idx_saved_user ON saved_opportunities(user_id, saved_at DESC);
CREATE INDEX idx_notifications_user ON user_notifications(user_id, read_at, created_at DESC);
CREATE INDEX idx_source_checks_source ON source_checks(source_id, checked_at DESC);
CREATE INDEX idx_review_queue_status ON review_queue(status, detected_at);

-- =====================================================================
-- Modules 05-20 (master specification). Shared rules: one canonical
-- identity (Module 02 users), shared reference entities, common
-- opportunity base (status/source/dates/verification), shared
-- source/evidence/review framework (Module 04), lifecycle +
-- newly-opened + auto-update engines reused per entity type.
-- Provenance on every published record: source, evidence, collected_at,
-- verified_at, verified_by, version, next_recheck_at.
-- =====================================================================

-- M5 Jobs & Careers
CREATE TABLE employers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  legal_name text NOT NULL, display_name text NOT NULL, industry text,
  website text, verified_domain text, country_id uuid REFERENCES countries(id),
  company_size_band text, verification_status text NOT NULL DEFAULT 'awaiting_review',
  source_id uuid, collected_at timestamptz, verified_at timestamptz,
  verified_by text, version int NOT NULL DEFAULT 1, next_recheck_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE employer_locations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  employer_id uuid NOT NULL REFERENCES employers(id), country_id uuid REFERENCES countries(id),
  city text, address text, office_type text
);
CREATE TABLE jobs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  employer_id uuid NOT NULL REFERENCES employers(id),
  title text NOT NULL, description text, role_category text, seniority text,
  employment_type text, work_mode text, location_id uuid REFERENCES employer_locations(id),
  status text NOT NULL DEFAULT 'draft', -- lifecycle: upcoming/open/closing_soon/urgent/closed/archived
  opening_date date, deadline date, opened_at timestamptz, previous_cycle_id uuid REFERENCES jobs(id),
  official_url text NOT NULL, source_id uuid, collected_at timestamptz,
  verified_at timestamptz, verified_by text, version int NOT NULL DEFAULT 1,
  next_recheck_at timestamptz, created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE job_requirements (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  job_id uuid NOT NULL REFERENCES jobs(id), requirement_type text NOT NULL,
  skill text, minimum_level text, mandatory boolean NOT NULL DEFAULT false, evidence_text text
);
CREATE TABLE job_compensation (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  job_id uuid NOT NULL REFERENCES jobs(id),
  min_amount numeric, max_amount numeric, currency char(3), pay_period text,
  gross_net text, benefits jsonb, disclosure_state text NOT NULL DEFAULT 'not_disclosed'
  -- missing salary is NULL, never zero
);
CREATE TABLE work_authorization (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  job_id uuid NOT NULL REFERENCES jobs(id), country_id uuid REFERENCES countries(id),
  sponsorship_state text NOT NULL DEFAULT 'not_stated', -- only when employer states it
  relocation_state text, eligible_conditions text, source_id uuid
);
CREATE TABLE job_applications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES users(id), job_id uuid REFERENCES jobs(id),
  status text NOT NULL, applied_at timestamptz, next_action_at timestamptz, notes text
);
CREATE TABLE job_alerts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES users(id), query jsonb NOT NULL,
  frequency text NOT NULL DEFAULT 'weekly', channels text[] NOT NULL DEFAULT '{in_app}',
  enabled boolean NOT NULL DEFAULT true
);

-- M6 Visa / Immigration / Relocation
CREATE TABLE visa_jurisdictions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  country_id uuid NOT NULL REFERENCES countries(id), authority_name text NOT NULL,
  official_url text NOT NULL, contact_details text, source_id uuid,
  verified_at timestamptz, next_recheck_at timestamptz
);
CREATE TABLE visa_categories (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  country_id uuid NOT NULL REFERENCES countries(id), category_code text NOT NULL,
  title text NOT NULL, purpose text NOT NULL, official_description text,
  status text NOT NULL DEFAULT 'active', UNIQUE (country_id, category_code)
);
CREATE TABLE visa_rules (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  category_id uuid NOT NULL REFERENCES visa_categories(id), rule_type text NOT NULL,
  rule_text text NOT NULL, structured_value jsonb, nationality_scope text,
  effective_from date, effective_to date, source_id uuid, verified_at timestamptz
);
CREATE TABLE visa_documents (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  category_id uuid NOT NULL REFERENCES visa_categories(id), document_type text NOT NULL,
  mandatory_state text NOT NULL DEFAULT 'required', applicant_scope text, notes text, source_id uuid
);
CREATE TABLE visa_fees (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  category_id uuid NOT NULL REFERENCES visa_categories(id),
  amount numeric, currency char(3), fee_type text, valid_from date, source_id uuid
  -- NULL amount = not published; never show stale fees as current
);
CREATE TABLE visa_process_steps (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  category_id uuid NOT NULL REFERENCES visa_categories(id), sequence int NOT NULL,
  title text NOT NULL, instructions text, official_url text
);
CREATE TABLE user_pathway_assessments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES users(id), category_id uuid REFERENCES visa_categories(id),
  answers jsonb NOT NULL, result jsonb, disclaimer_acknowledged boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE user_checklists (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES users(id), kind text NOT NULL,
  checklist jsonb NOT NULL, status text NOT NULL DEFAULT 'active', updated_at timestamptz NOT NULL DEFAULT now()
);

-- M7 Travel / Accommodation / Student Living
CREATE TABLE travel_destinations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  country_id uuid NOT NULL REFERENCES countries(id), city text,
  guide_content text, official_advisory_source_id uuid, verified_at timestamptz
);
CREATE TABLE travel_plans (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES users(id), origin text, destination text,
  start_date date, end_date date, traveller_count int, preferences jsonb
);
CREATE TABLE itinerary_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  travel_plan_id uuid NOT NULL REFERENCES travel_plans(id), sequence int NOT NULL,
  item_type text NOT NULL, start_at timestamptz, end_at timestamptz, location text,
  provider_url text, notes text
);
CREATE TABLE accommodation_providers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL, provider_type text, website text,
  verification_status text NOT NULL DEFAULT 'awaiting_review', contact text
);
CREATE TABLE accommodation_listings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  provider_id uuid NOT NULL REFERENCES accommodation_providers(id),
  country_id uuid REFERENCES countries(id), city text, address text, room_type text,
  price numeric, currency char(3), billing_period text, deposit numeric,
  availability_state text NOT NULL DEFAULT 'not_confirmed', availability_checked_at timestamptz,
  status text NOT NULL DEFAULT 'draft'
);

-- M8 Hajj & Umrah
CREATE TABLE pilgrimage_providers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  legal_name text NOT NULL, country_id uuid REFERENCES countries(id),
  registration_id text, website text, contact text,
  verification_state text NOT NULL DEFAULT 'awaiting_verification'
);
CREATE TABLE provider_authorizations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  provider_id uuid NOT NULL REFERENCES pilgrimage_providers(id), authority text NOT NULL,
  licence_number text, valid_from date, valid_to date, evidence_source_id uuid
);
CREATE TABLE pilgrimage_packages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  provider_id uuid NOT NULL REFERENCES pilgrimage_providers(id),
  pilgrimage_type text NOT NULL, departure_city text, dates text, duration_days int,
  price numeric, currency char(3), price_basis text, status text NOT NULL DEFAULT 'draft',
  opening_date date, deadline date, opened_at timestamptz
);
CREATE TABLE package_components (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  package_id uuid NOT NULL REFERENCES pilgrimage_packages(id), component_type text NOT NULL,
  included_state text NOT NULL DEFAULT 'not_confirmed', details text, hotel_distance text, source_id uuid
);
CREATE TABLE provider_complaints (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  provider_id uuid REFERENCES pilgrimage_providers(id), user_id uuid REFERENCES users(id),
  issue_type text NOT NULL, evidence_ref text, status text NOT NULL DEFAULT 'open', resolution text
);

-- M9 Business / Investment
CREATE TABLE business_guides (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  country_id uuid NOT NULL REFERENCES countries(id), topic text NOT NULL,
  content text, official_authority_url text, source_id uuid, verified_at timestamptz,
  next_recheck_at timestamptz
);
CREATE TABLE business_opportunities (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  country_id uuid REFERENCES countries(id), category text NOT NULL, title text NOT NULL,
  description text, official_url text NOT NULL, status text NOT NULL DEFAULT 'draft',
  opening_date date, deadline date, opened_at timestamptz, source_id uuid, verified_at timestamptz
);

-- M10 Volunteering / Fellowships / Exchange (common opportunity base)
CREATE TABLE programmes_opportunities (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text UNIQUE NOT NULL, name text NOT NULL, provider text NOT NULL,
  programme_type text NOT NULL, scope text, eligibility text, funding text,
  status text NOT NULL DEFAULT 'draft', opening_date date, deadline date, opened_at timestamptz,
  previous_cycle_id uuid REFERENCES programmes_opportunities(id),
  apply_url text NOT NULL, source_id uuid, collected_at timestamptz,
  verified_at timestamptz, verified_by text, version int NOT NULL DEFAULT 1, next_recheck_at timestamptz
);

-- M11 Document Vault (server phase: encrypted object storage, user-owned)
CREATE TABLE vault_documents (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES users(id), document_type text NOT NULL,
  file_name text NOT NULL, storage_key text NOT NULL, mime_type text, size_bytes bigint,
  expiry_date date, ocr_status text NOT NULL DEFAULT 'not_run',
  extracted_fields jsonb, fields_confirmed_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- M12 Application Workspace
CREATE TABLE applications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES users(id), opportunity_kind text, opportunity_id uuid,
  title text NOT NULL, organisation text, stage text NOT NULL DEFAULT 'Researching',
  deadline date, notes text, checklist jsonb NOT NULL DEFAULT '[]',
  created_at timestamptz NOT NULL DEFAULT now(), updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE application_documents (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  application_id uuid NOT NULL REFERENCES applications(id),
  vault_document_id uuid REFERENCES vault_documents(id), label text NOT NULL, done boolean NOT NULL DEFAULT false
);

-- M13 AI Assistant (grounded; citations mandatory)
CREATE TABLE assistant_conversations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES users(id), created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE assistant_messages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  conversation_id uuid NOT NULL REFERENCES assistant_conversations(id),
  role text NOT NULL, content text NOT NULL, citations jsonb NOT NULL DEFAULT '[]',
  created_at timestamptz NOT NULL DEFAULT now()
);

-- M14 Organization Portal
CREATE TABLE organizations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  legal_name text NOT NULL, org_type text NOT NULL, contact_email text NOT NULL,
  website text, verified_domain text, verification_status text NOT NULL DEFAULT 'awaiting_review',
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE organization_members (
  organization_id uuid NOT NULL REFERENCES organizations(id),
  user_id uuid NOT NULL REFERENCES users(id), role text NOT NULL DEFAULT 'editor',
  PRIMARY KEY (organization_id, user_id)
);
CREATE TABLE listing_submissions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id uuid REFERENCES organizations(id), listing_type text NOT NULL,
  title text NOT NULL, official_url text NOT NULL, details text,
  status text NOT NULL DEFAULT 'awaiting_review', reviewed_by text, reviewed_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- M15 Community / Mentorship
CREATE TABLE community_groups (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text UNIQUE NOT NULL, name text NOT NULL, entity_kind text, entity_id uuid
);
CREATE TABLE community_posts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  group_id uuid REFERENCES community_groups(id), user_id uuid REFERENCES users(id),
  title text NOT NULL, body text NOT NULL, status text NOT NULL DEFAULT 'visible',
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE community_answers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  post_id uuid NOT NULL REFERENCES community_posts(id), user_id uuid REFERENCES users(id),
  body text NOT NULL, created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE mentorship_requests (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES users(id), topic text NOT NULL, note text,
  status text NOT NULL DEFAULT 'interest_registered', created_at timestamptz NOT NULL DEFAULT now()
);

-- M16 Admin / Governance / Trust & Safety
CREATE TABLE admin_roles (code text PRIMARY KEY, name text NOT NULL, permissions jsonb NOT NULL);
CREATE TABLE user_admin_roles (
  user_id uuid NOT NULL REFERENCES users(id), role_code text NOT NULL REFERENCES admin_roles(code),
  PRIMARY KEY (user_id, role_code)
);
CREATE TABLE safety_reports (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  reporter_id uuid REFERENCES users(id), kind text NOT NULL, subject text NOT NULL,
  details text, evidence_url text, status text NOT NULL DEFAULT 'open',
  resolution text, created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE audit_log (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  actor_id uuid, actor_role text, action text NOT NULL, entity text, entity_id uuid,
  detail jsonb, created_at timestamptz NOT NULL DEFAULT now()
);

-- M17 Notifications
CREATE TABLE notification_preferences (
  user_id uuid NOT NULL REFERENCES users(id), event_type text NOT NULL,
  in_app boolean NOT NULL DEFAULT true, email boolean NOT NULL DEFAULT false,
  whatsapp boolean NOT NULL DEFAULT false, frequency text NOT NULL DEFAULT 'weekly',
  PRIMARY KEY (user_id, event_type)
);

-- M18 Analytics / SEO / Growth (privacy-first aggregates)
CREATE TABLE analytics_daily (
  day date NOT NULL, metric text NOT NULL, dimension text NOT NULL DEFAULT '',
  value bigint NOT NULL, PRIMARY KEY (day, metric, dimension)
);
CREATE TABLE sponsored_placements (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id uuid REFERENCES organizations(id), placement text NOT NULL,
  label text NOT NULL DEFAULT 'Sponsored', starts_at timestamptz, ends_at timestamptz
  -- sponsored never alters organic ranking or verification status
);

-- M19 Integrations / Platform
CREATE TABLE api_keys (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id uuid REFERENCES organizations(id), key_hash text NOT NULL,
  scopes text[] NOT NULL DEFAULT '{read}', created_at timestamptz NOT NULL DEFAULT now(),
  revoked_at timestamptz
);
CREATE TABLE webhook_subscriptions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id uuid REFERENCES organizations(id), url text NOT NULL,
  events text[] NOT NULL, secret_hash text NOT NULL, enabled boolean NOT NULL DEFAULT true
);

-- M20 QA / Launch / Governance + coverage system
CREATE TABLE coverage_snapshots (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  country_id uuid REFERENCES countries(id), sector text NOT NULL,
  verified_records int NOT NULL, phase_target int NOT NULL,
  completeness_pct numeric, captured_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE policy_versions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  policy text NOT NULL, version text NOT NULL, effective_from date NOT NULL,
  content_url text NOT NULL, UNIQUE (policy, version)
);

CREATE INDEX idx_jobs_status_deadline ON jobs(status, deadline);
CREATE INDEX idx_programmes_status_deadline ON programmes_opportunities(status, deadline);
CREATE INDEX idx_packages_status ON pilgrimage_packages(status);
CREATE INDEX idx_applications_user ON applications(user_id, deadline);
CREATE INDEX idx_vault_user_expiry ON vault_documents(user_id, expiry_date);
CREATE INDEX idx_safety_status ON safety_reports(status, created_at DESC);
CREATE INDEX idx_audit_created ON audit_log(created_at DESC);
CREATE INDEX idx_listing_submissions_status ON listing_submissions(status, created_at);
