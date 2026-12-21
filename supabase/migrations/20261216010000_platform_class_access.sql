-- Effective access is separate from roster membership, ownership and attribution.
create or replace function public.class_teaching_role(p_class_id uuid)
returns text language sql stable security definer set search_path = '' as $$
  select case
    when public.is_platform_super_admin() and c.status in ('active', 'archived') then 'super_admin'
    else ct.role::text
  end
  from public.classes c
  left join public.class_teachers ct on ct.class_id = c.id and ct.teacher_id = auth.uid()
  where c.id = p_class_id
$$;
revoke all on function public.class_teaching_role(uuid) from public, anon;
grant execute on function public.class_teaching_role(uuid) to authenticated, service_role;

create or replace function public.class_document_teacher(p_class_id uuid)
returns boolean language sql stable security definer set search_path = '' as $$
  select public.class_teaching_role(p_class_id) is not null
$$;

create or replace function public.quiz_image_teacher(p_class_id uuid)
returns boolean language sql stable security definer set search_path = '' as $$
  select public.class_teaching_role(p_class_id) is not null or exists (
    select 1 from public.classes where id = p_class_id and created_by = auth.uid()
  )
$$;

create or replace function public.is_submission_teacher(p_submission_id text)
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.submissions s
    join public.assignments a on a.assignment_id = s.assignment_id
    where s.submission_id = p_submission_id and public.class_teaching_role(a.class_id) is not null
  )
$$;

-- Match the existing teacher operations. Keep creator-only previews, standalone
-- activities and unrelated student data outside the platform grant.
-- Limit each grant to its teacher operations. PostgreSQL reuses USING for
-- WITH CHECK on ALL and UPDATE. Test the caller once before resolving rows.
do $$
declare
  target text;
  operations text[];
  operation text;
  scope_check text;
begin
  for target, operations in select * from (values
    ('assignments', array['all']),
    ('quizzes', array['all']),
    ('learning_contents', array['all']),
    ('surveys', array['all']),
    ('content_items', array['all']),
    ('content_item_overrides', array['all']),
    ('class_group_memberships', array['all']),
    ('class_mandatory_fields', array['all']),
    ('class_students', array['select','update']),
    ('class_student_invites', array['select','insert','update']),
    ('student_class_info', array['select']),
    ('teacher_content_unlocks', array['select','insert','delete']),
    ('student_content_completions', array['select','delete']),
    ('quiz_submissions', array['select','delete']),
    ('survey_responses', array['select','delete']),
    ('activity_events', array['select']),
    ('activity_logs', array['select']),
    ('submissions', array['select','update']),
    ('submission_files', array['select'])
  ) as grants(table_name, commands)
  loop
    scope_check := case
      when target in ('content_item_overrides','teacher_content_unlocks','student_content_completions') then
        format('exists (select 1 from public.content_items ci where ci.id = %I.content_item_id
                and public.class_teaching_role(ci.class_id) = ''super_admin'')', target)
      when target = 'survey_responses' then
        'exists (select 1 from public.surveys s where s.id = survey_responses.survey_id
                and public.class_teaching_role(s.class_id) = ''super_admin'')'
      when target in ('submissions','submission_files') then
        format('exists (select 1 from public.assignments a where a.assignment_id = %I.assignment_id
                and a.class_id is not null and public.class_teaching_role(a.class_id) = ''super_admin'')', target)
      else 'public.class_teaching_role(class_id) = ''super_admin'''
    end;
    foreach operation in array operations loop
      execute format('create policy %I on public.%I for %s to authenticated
                      %s ((select public.is_platform_super_admin()) and (%s))',
        'platform_teach_' || operation, target, operation,
        case when operation = 'insert' then 'with check' else 'using' end, scope_check);
    end loop;
  end loop;
end $$;

create or replace function public.get_class_student_progress_summary(p_class_id uuid)
returns table(student_id uuid, total bigint, completed bigint, last_completed_at timestamptz)
language sql stable security invoker set search_path = '' as $$
  select cs.student_id, count(ci.id), count(scc.completed_at), max(scc.completed_at)
  from public.class_students cs
  left join public.class_group_memberships gm
    on gm.class_id = cs.class_id and gm.student_id = cs.student_id
  left join public.content_items ci
    on ci.class_id = cs.class_id and ci.status in ('active', 'draft')
    and ci.class_group_id is not distinct from gm.group_id
  left join public.student_content_completions scc
    on scc.student_id = cs.student_id and scc.content_item_id = ci.id
  where cs.class_id = p_class_id and cs.status = 'active'
    and (public.class_teaching_role(p_class_id) is not null or exists (
      select 1 from public.classes c where c.id = p_class_id and c.created_by = auth.uid()
    ))
  group by cs.student_id
$$;
