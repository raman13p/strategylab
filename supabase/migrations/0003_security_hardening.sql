-- StrategyLab — Security hardening for Supabase linter warnings
--
-- Fixes:
--   function_search_path_mutable      — all 4 helper functions
--   anon_security_definer_function_executable — 3 SECURITY DEFINER functions
--
-- Not applicable:
--   auth_leaked_password_protection   — magic-link auth only, no passwords
--
-- Note on authenticated_security_definer_function_executable:
--   These functions are intentionally callable by authenticated users because
--   they are used in RLS policies (is_instructor_of, is_enrolled_in,
--   current_user_role). Revoking from authenticated would break RLS evaluation.

-- =============================================================================
-- set_updated_at — trigger function, fix search_path only (not SECURITY DEFINER)
-- =============================================================================

CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = ''
AS $$
BEGIN
  new.updated_at = CURRENT_TIMESTAMP;
  RETURN new;
END;
$$;

-- =============================================================================
-- current_user_role — SECURITY DEFINER, used in RLS policies
-- =============================================================================

CREATE OR REPLACE FUNCTION public.current_user_role()
RETURNS public.user_role
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
  SELECT role FROM public.profiles WHERE id = auth.uid();
$$;

REVOKE EXECUTE ON FUNCTION public.current_user_role() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.current_user_role() TO authenticated;

-- =============================================================================
-- is_instructor_of — SECURITY DEFINER, used in RLS policies
-- =============================================================================

CREATE OR REPLACE FUNCTION public.is_instructor_of(target_class_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.classes
    WHERE id = target_class_id
      AND instructor_id = auth.uid()
  );
$$;

REVOKE EXECUTE ON FUNCTION public.is_instructor_of(uuid) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.is_instructor_of(uuid) TO authenticated;

-- =============================================================================
-- is_enrolled_in — SECURITY DEFINER, used in RLS policies
-- =============================================================================

CREATE OR REPLACE FUNCTION public.is_enrolled_in(target_class_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.enrollments
    WHERE class_id = target_class_id
      AND user_id = auth.uid()
  );
$$;

REVOKE EXECUTE ON FUNCTION public.is_enrolled_in(uuid) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.is_enrolled_in(uuid) TO authenticated;
