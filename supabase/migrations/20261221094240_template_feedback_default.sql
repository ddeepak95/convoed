create or replace function public.start_template_student_preview(p_owner uuid,p_class uuid,p_source uuid,p_definition jsonb,
  p_example jsonb,p_question jsonb,p_kind text,p_documents uuid[]) returns public.assignments
language plpgsql set search_path='' as $$
declare
  preview_id text := 'tp-' || gen_random_uuid();
  mode text := coalesce(p_definition#>>'{defaults,interactionType}','voice');
  settings jsonb := assignment_template_internal.defaults(p_definition,mode);
  a public.assignments;
begin
  insert into public.assignments(assignment_id,class_id,created_by,status,preview_source_id,title,student_instructions,questions,
    total_points,preferred_language,activity_type,activity_definition_snapshot,assessment_mode,bot_prompt_config,
    evaluation_prompt,feedback_focus,conversation_feedback_enabled,use_star_display,file_submission_config)
  values(preview_id,p_class,p_owner,'template_preview',p_source,p_example->>'title',p_example->>'instructions',
    jsonb_build_array(p_question),(p_question->>'total_points')::integer,p_example->>'language',p_kind,p_definition,
    mode,settings->'bot_prompt_config',settings->>'evaluation_prompt',settings->'feedback_focus',
    mode <> 'multimodal' or (p_definition#>'{defaults,multimodal,feedbackEnabled}') is distinct from 'false'::jsonb,
    (settings->>'use_star_display')::boolean,case when settings#>>'{file_submission_config,required}'='true' then settings->'file_submission_config' end)
  returning * into a;
  insert into public.submissions(submission_id,assignment_id,student_id,is_preview,preferred_language,submission_mode,status)
    values(preview_id,preview_id,p_owner,true,a.preferred_language,mode,'in_progress');
  insert into public.assignment_documents(assignment_id,document_id,position)
    select a.id,id,pos-1 from unnest(p_documents) with ordinality d(id,pos);
  return a;
end $$;
