-- Reversible Rollback Script for 20261208002000_add_examination_phase1
-- Safely drops only Phase 1 Examination tables & enums in reverse dependency order.

DROP TABLE IF EXISTS "student_exams" CASCADE;
DROP TABLE IF EXISTS "answer_key_entries" CASCADE;
DROP TABLE IF EXISTS "answer_keys" CASCADE;
DROP TABLE IF EXISTS "paper_sets" CASCADE;
DROP TABLE IF EXISTS "exam_questions" CASCADE;
DROP TABLE IF EXISTS "question_options" CASCADE;
DROP TABLE IF EXISTS "questions" CASCADE;
DROP TABLE IF EXISTS "exam_sections" CASCADE;
DROP TABLE IF EXISTS "exams" CASCADE;
DROP TABLE IF EXISTS "subjects" CASCADE;

DROP TYPE IF EXISTS "StudentExamStatus";
DROP TYPE IF EXISTS "QuestionDifficulty";
DROP TYPE IF EXISTS "QuestionType";
DROP TYPE IF EXISTS "ExamStatus";
DROP TYPE IF EXISTS "ExamType";

