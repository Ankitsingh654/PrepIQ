package com.prepiq.repository;

import com.prepiq.entity.Difficulty;
import com.prepiq.entity.Quiz;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface QuizRepository extends JpaRepository<Quiz, Long> {
    List<Quiz> findByCategoryId(Long categoryId);
    List<Quiz> findByCategorySlug(String categorySlug);
    List<Quiz> findByDifficulty(Difficulty difficulty);
    List<Quiz> findByCategoryIdAndDifficulty(Long categoryId, Difficulty difficulty);

    @Query("SELECT q FROM Quiz q WHERE (:stateId IS NULL AND q.isStateSpecific = false) OR (:stateId IS NOT NULL AND (q.isStateSpecific = false OR q.state.id = :stateId))")
    List<Quiz> findAllQuizzes(@Param("stateId") Long stateId);

    @Query("SELECT q FROM Quiz q WHERE q.category.id = :categoryId AND ((:stateId IS NULL AND q.isStateSpecific = false) OR (:stateId IS NOT NULL AND (q.isStateSpecific = false OR q.state.id = :stateId)))")
    List<Quiz> findByCategoryIdFiltered(@Param("categoryId") Long categoryId, @Param("stateId") Long stateId);
}

