package com.prepiq.repository;

import com.prepiq.entity.AiCoachFeedback;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;
import java.util.List;

@Repository
public interface AiCoachFeedbackRepository extends JpaRepository<AiCoachFeedback, Long> {
    Optional<AiCoachFeedback> findByResultId(Long resultId);
    List<AiCoachFeedback> findByUserIdOrderByCreatedAtDesc(Long userId);
}
