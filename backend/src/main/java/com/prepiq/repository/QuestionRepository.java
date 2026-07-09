package com.prepiq.repository;

import com.prepiq.entity.Difficulty;
import com.prepiq.entity.Question;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

@Repository
public interface QuestionRepository extends JpaRepository<Question, Long> {
    List<Question> findByQuizId(Long quizId);
    List<Question> findByCategoryId(Long categoryId);
    List<Question> findByDifficulty(Difficulty difficulty);

    @Query(value = "SELECT * FROM questions q WHERE q.category_id = :categoryId AND q.difficulty = :difficulty ORDER BY RAND() LIMIT :limit", nativeQuery = true)
    List<Question> findRandomQuestions(@Param("categoryId") Long categoryId, @Param("difficulty") String difficulty, @Param("limit") int limit);

    @Query(value = "SELECT * FROM questions q WHERE q.category_id = :categoryId ORDER BY RAND() LIMIT :limit", nativeQuery = true)
    List<Question> findRandomQuestionsByCategory(@Param("categoryId") Long categoryId, @Param("limit") int limit);

    @Query("SELECT q FROM Question q WHERE " +
           "(:categoryId IS NULL OR q.category.id = :categoryId) AND " +
           "(:quizId IS NULL OR (q.quiz IS NOT NULL AND q.quiz.id = :quizId)) AND " +
           "(:difficulty IS NULL OR q.difficulty = :difficulty) AND " +
           "(:status IS NULL OR q.status = :status) AND " +
           "(:query IS NULL OR LOWER(q.questionText) LIKE LOWER(CONCAT('%', :query, '%')))")
    Page<Question> searchQuestions(
            @Param("categoryId") Long categoryId,
            @Param("quizId") Long quizId,
            @Param("difficulty") Difficulty difficulty,
            @Param("status") com.prepiq.entity.QuestionStatus status,
            @Param("query") String query,
            Pageable pageable
    );

    @Query("SELECT q FROM Question q WHERE LOWER(TRIM(q.questionText)) = LOWER(TRIM(:questionText))")
    List<Question> findDuplicates(@Param("questionText") String questionText);

    long countByStatus(com.prepiq.entity.QuestionStatus status);
}
