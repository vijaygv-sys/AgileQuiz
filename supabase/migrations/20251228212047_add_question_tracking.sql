/*
  # Add Question Tracking for Avoiding Repeats

  ## Overview
  This migration adds functionality to track which questions have been answered by users,
  ensuring that the same question doesn't get repeated in future quiz attempts at the same level.

  ## New Column
  - Add `answered_question_ids` (jsonb) to quiz_sessions table to store array of question IDs
    that have been asked in this session. This helps track which questions to avoid in future quizzes.

  ## Implementation Details
  - Stores array of question IDs user has answered at each level
  - Allows exclusion of these questions from future quiz attempts
  - Queries fetch questions not in user's previously answered list

  ## Important Notes
  1. When a user retakes a level, they get completely different questions
  2. System will show a message if all questions at a level have been answered
  3. No data loss - only adds new capability
*/

DO $$
BEGIN
  -- Add column if it doesn't exist
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'quiz_sessions' AND column_name = 'answered_question_ids'
  ) THEN
    ALTER TABLE quiz_sessions ADD COLUMN answered_question_ids uuid[] DEFAULT '{}';
  END IF;
END $$;

-- Create an index on user_id and level for efficient querying
CREATE INDEX IF NOT EXISTS idx_quiz_sessions_user_level ON quiz_sessions(user_id, level);
