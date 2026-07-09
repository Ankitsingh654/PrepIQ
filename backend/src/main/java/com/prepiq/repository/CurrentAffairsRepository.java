package com.prepiq.repository;

import com.prepiq.entity.CurrentAffairs;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface CurrentAffairsRepository extends JpaRepository<CurrentAffairs, Long> {
    List<CurrentAffairs> findByIsStateSpecificFalseOrderByPublishedDateDesc();
    List<CurrentAffairs> findByStateIdOrderByPublishedDateDesc(Long stateId);
    List<CurrentAffairs> findAllByOrderByPublishedDateDesc();
}
