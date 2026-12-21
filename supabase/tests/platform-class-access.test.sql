begin;
create extension if not exists pgtap with schema extensions;
set local search_path = public, extensions;
select no_plan();

select set_config('test.' || actor, gen_random_uuid()::text, true)
from unnest(array['owner','admin','teacher','student','institution_admin','institution','class','other']) actor;
insert into auth.users(id) select current_setting('test.' || actor)::uuid
from unnest(array['owner','admin','teacher','student','institution_admin']) actor;
insert into public.platform_super_admins(user_id) values(current_setting('test.admin')::uuid);
insert into public.institutions(id,name) values(current_setting('test.institution')::uuid,'Access checks');
insert into public.institution_members(institution_id,user_id,role)
values(current_setting('test.institution')::uuid,current_setting('test.institution_admin')::uuid,'admin');
insert into public.classes(id, name, class_id, created_by, institution_id)
values(current_setting('test.class')::uuid,'Access checks',gen_random_uuid()::text,current_setting('test.owner')::uuid,current_setting('test.institution')::uuid);
insert into public.class_teachers(class_id,teacher_id,role)
values(current_setting('test.class')::uuid,current_setting('test.teacher')::uuid,'co-teacher');
insert into public.class_students(class_id,student_id)
values(current_setting('test.class')::uuid,current_setting('test.student')::uuid);
select set_config('test.group', (select id::text from public.class_groups where class_id=current_setting('test.class')::uuid limit 1),true);
select set_config('test.assignment', substr(gen_random_uuid()::text,1,8),true);
select set_config('test.submission', gen_random_uuid()::text,true);
select set_config('request.jwt.claim.sub',current_setting('test.admin'),true);
set local role authenticated;

select is(public.class_teaching_role(current_setting('test.class')::uuid),'super_admin','Admin has access without joining');
select is(public.class_teaching_role(current_setting('test.other')::uuid),null,'Unknown class grants nothing');
select ok(public.class_document_teacher(current_setting('test.class')::uuid),'Documents');
select ok(public.quiz_image_teacher(current_setting('test.class')::uuid),'Quiz media');
select ok(public.chatbot_teacher(current_setting('test.class')::uuid),'Chatbot management');
select ok(public.can_manage_class_roster(current_setting('test.class')::uuid),'Roster management');
select is((select count(*) from public.get_class_student_progress_summary(current_setting('test.class')::uuid)),1::bigint,'Student progress');

insert into public.assignments(assignment_id,class_id,class_group_id,created_by,title,total_points,status,is_public)
values(current_setting('test.assignment'),current_setting('test.class')::uuid,current_setting('test.group')::uuid,auth.uid(),'Draft',1,'draft',false);
with saved as (
  update public.assignments set title='Published',status='active' where assignment_id=current_setting('test.assignment') returning *
)
select is((select public.resolved_assignment(saved::public.assignments)->>'title' from saved),'Published','Admin can edit and publish a private assignment');
insert into public.content_items(content_item_id,class_id,class_group_id,type,ref_id,created_by)
select substr(gen_random_uuid()::text,1,8),class_id,class_group_id,'formative_assignment',id,auth.uid()
from public.assignments where assignment_id=current_setting('test.assignment');
select is((select count(*) from public.content_items where class_id=current_setting('test.class')::uuid),1::bigint,'Admin can place and view materials');

insert into public.quizzes(quiz_id,class_id,class_group_id,title,created_by)
values(substr(gen_random_uuid()::text,1,8),current_setting('test.class')::uuid,current_setting('test.group')::uuid,'Quiz',auth.uid());
insert into public.surveys(survey_id,class_id,class_group_id,title,created_by)
values(substr(gen_random_uuid()::text,1,8),current_setting('test.class')::uuid,current_setting('test.group')::uuid,'Survey',auth.uid());
insert into public.learning_contents(learning_content_id,class_id,class_group_id,title,content_type,created_by)
values(substr(gen_random_uuid()::text,1,8),current_setting('test.class')::uuid,current_setting('test.group')::uuid,'Lesson','text',auth.uid());
with removed as (delete from public.learning_contents where class_id=current_setting('test.class')::uuid returning id)
select is((select count(*) from removed),1::bigint,'Admin can delete materials');

reset role;
insert into public.submissions(submission_id,assignment_id,student_id)
values(current_setting('test.submission'),current_setting('test.assignment'),current_setting('test.student')::uuid);
set local role authenticated;
select ok(public.is_submission_teacher(current_setting('test.submission')),'Admin can review student work');
with graded as (
  update public.submissions set graded_score=1 where submission_id=current_setting('test.submission') returning graded_score
)
select is((select graded_score::int from graded),1,'Admin can grade');
select is((select count(*) from public.class_teachers where class_id=current_setting('test.class')::uuid and teacher_id=auth.uid()),0::bigint,'No automatic membership');
select is((select created_by from public.classes where id=current_setting('test.class')::uuid),current_setting('test.owner')::uuid,'Admin action preserves class ownership');
select is((select created_by from public.assignments where assignment_id=current_setting('test.assignment')),auth.uid(),'Creator is the acting admin');
with changed as (
  update public.class_teachers set role='admin'
  where class_id=current_setting('test.class')::uuid and teacher_id=current_setting('test.teacher')::uuid returning role
)
select is((select role::text from changed),'admin','Platform admin can manage teachers');
update public.class_teachers set role='co-teacher'
where class_id=current_setting('test.class')::uuid and teacher_id=current_setting('test.teacher')::uuid;

select set_config('request.jwt.claim.sub',current_setting('test.owner'),true);
select is(public.class_teaching_role(current_setting('test.class')::uuid),'owner','Owner unchanged');
select set_config('request.jwt.claim.sub',current_setting('test.teacher'),true);
select is(public.class_teaching_role(current_setting('test.class')::uuid),'co-teacher','Teacher role unchanged');
select ok(public.is_submission_teacher(current_setting('test.submission')),'Co-teacher retains grading');
select set_config('request.jwt.claim.sub',current_setting('test.institution_admin'),true);
select is(public.class_teaching_role(current_setting('test.class')::uuid),null,'Institution admin is not a platform teacher');
select ok(not public.is_submission_teacher(current_setting('test.submission')),'Institution admin cannot grade');
select set_config('request.jwt.claim.sub',current_setting('test.student'),true);
select is(public.class_teaching_role(current_setting('test.class')::uuid),null,'Student has no teacher role');
with changed as (update public.assignments set title='Forbidden' where assignment_id=current_setting('test.assignment') returning id)
select is((select count(*) from changed),0::bigint,'Student cannot edit assignments');

select set_config('request.jwt.claim.sub',current_setting('test.admin'),true);
update public.classes set status='archived' where id=current_setting('test.class')::uuid;
select is((select status from public.classes where id=current_setting('test.class')::uuid),'archived','Admin can archive');
select is(public.class_teaching_role(current_setting('test.class')::uuid),'super_admin','Archived class access');
select is((select count(*) from public.content_items where class_id=current_setting('test.class')::uuid),1::bigint,'Archived materials remain visible');
update public.classes set status='deleted' where id=current_setting('test.class')::uuid;
select is((select count(*) from public.content_items where class_id=current_setting('test.class')::uuid),0::bigint,'Deleted class grants no platform content access');
update public.classes set status='active' where id=current_setting('test.class')::uuid;
reset role;
insert into public.class_teachers(class_id,teacher_id,role)
values(current_setting('test.class')::uuid,current_setting('test.admin')::uuid,'co-teacher');
set local role authenticated;
select is(public.class_teaching_role(current_setting('test.class')::uuid),'super_admin','Platform access takes precedence');
reset role;
delete from public.platform_super_admins where user_id=current_setting('test.admin')::uuid;
set local role authenticated;
select is(public.class_teaching_role(current_setting('test.class')::uuid),'co-teacher','Revocation restores limited role');
select ok(not public.can_manage_class_roster(current_setting('test.class')::uuid),'Revoked admin loses management');
reset role;
delete from public.class_teachers where class_id=current_setting('test.class')::uuid and teacher_id=current_setting('test.admin')::uuid;
set local role authenticated;
select is(public.class_teaching_role(current_setting('test.class')::uuid),null,'No access after both roles are removed');
with changed as (update public.assignments set title='Forbidden' where assignment_id=current_setting('test.assignment') returning id)
select is((select count(*) from changed),0::bigint,'Former admin cannot edit even their own class material');
select * from finish();
rollback;
