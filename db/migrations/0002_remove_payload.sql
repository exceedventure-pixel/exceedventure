-- Removes what the old admin panel left behind. On a new database there is
-- nothing to remove and this does nothing.
DO $$
DECLARE
  item text;
  col text;
  found boolean;
BEGIN
  -- Could hold something the team typed in: removed only when empty.
  FOREACH item IN ARRAY ARRAY[
    'form_submissions_submission_data', 'form_submissions', 'tasks_links', 'tasks_subtasks',
    'projects_task_columns_options', 'projects_task_columns',
    'posts_populated_authors', 'posts_rels', 'posts'
  ] LOOP
    IF to_regclass('public.' || item) IS NOT NULL THEN
      EXECUTE format('SELECT EXISTS (SELECT 1 FROM public.%I)', item) INTO found;
      IF found THEN
        RAISE NOTICE 'Kept the old table "%" because it has records in it.', item;
      ELSE
        EXECUTE format('DROP TABLE public.%I CASCADE', item);
      END IF;
    END IF;
  END LOOP;

  -- The old panel's own logins, settings, drafts and indexes.
  FOREACH item IN ARRAY ARRAY[
    '_posts_v', '_posts_v_rels', '_posts_v_version_populated_authors',
    'categories', 'categories_breadcrumbs',
    'forms', 'forms_blocks_checkbox', 'forms_blocks_country', 'forms_blocks_email',
    'forms_blocks_message', 'forms_blocks_number', 'forms_blocks_select',
    'forms_blocks_select_options', 'forms_blocks_state', 'forms_blocks_text',
    'forms_blocks_textarea', 'forms_emails',
    'media', 'page_seo',
    'payload_jobs', 'payload_jobs_log', 'payload_kv', 'payload_locked_documents',
    'payload_locked_documents_rels', 'payload_migrations', 'payload_preferences',
    'payload_preferences_rels',
    'redirects', 'redirects_rels', 'search', 'search_categories', 'search_rels',
    'users', 'users_sessions'
  ] LOOP
    EXECUTE format('DROP TABLE IF EXISTS public.%I CASCADE', item);
  END LOOP;

  -- Columns nothing reads, by the same rule: only when empty.
  FOR item, col IN
    SELECT c.table_name, c.column_name FROM information_schema.columns c
    WHERE c.table_schema = 'public' AND (c.table_name, c.column_name) IN (
      ('testimonials', 'avatar_id'), ('projects_rels', 'media_id'), ('resources', 'file_id'),
      ('invoices', 'stripe_status'), ('invoices', 'stripe_invoice_id'),
      ('payments', 'stripe_payment_id')
    )
  LOOP
    EXECUTE format('SELECT EXISTS (SELECT 1 FROM public.%I WHERE %I IS NOT NULL)', item, col) INTO found;
    IF found THEN
      RAISE NOTICE 'Kept the old column "%.%" because it has values in it.', item, col;
    ELSE
      EXECUTE format('ALTER TABLE public.%I DROP COLUMN %I', item, col);
    END IF;
  END LOOP;

  -- Lists of choices only those tables used.
  FOREACH item IN ARRAY ARRAY[
    'enum__posts_v_version_status', 'enum_forms_confirmation_type', 'enum_payload_jobs_log_state',
    'enum_payload_jobs_log_task_slug', 'enum_payload_jobs_task_slug', 'enum_posts_status',
    'enum_projects_task_columns_options_tone', 'enum_projects_task_columns_type',
    'enum_redirects_to_type', 'enum_tasks_links_kind', 'enum_tasks_subtasks_priority',
    'enum_tasks_subtasks_status', 'enum_users_role'
  ] LOOP
    BEGIN
      EXECUTE format('DROP TYPE IF EXISTS public.%I', item);
    EXCEPTION WHEN dependent_objects_still_exist THEN
      NULL; -- belongs to a table kept above
    END;
  END LOOP;
END $$;
