package com.prepiq.repository;

import com.prepiq.entity.Result;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface ResultRepository extends JpaRepository<Result, Long> {
    List<Result> findByUserIdOrderBySubmissionDateDesc(Long userId);
    List<Result> findByQuizId(Long quizId);
    List<Result> findByUserId(Long userId);
    long countByUserId(Long userId);
    void deleteByUserId(Long userId);

    /**
     * Loads a Result with its user and quiz associations in a single JOIN FETCH query.
     * Used by AiCoachService.generateFeedbackByResultId() to avoid LazyInitializationException
     * when accessing result.getUser() outside the original persistence context.
     */
    @Query("SELECT r FROM Result r JOIN FETCH r.user JOIN FETCH r.quiz WHERE r.id = :id")
    Optional<Result> findByIdWithUserAndQuiz(@Param("id") Long id);
}
