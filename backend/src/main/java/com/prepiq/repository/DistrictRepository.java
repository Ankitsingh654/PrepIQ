package com.prepiq.repository;

import com.prepiq.entity.District;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface DistrictRepository extends JpaRepository<District, Long> {
    List<District> findByStateId(Long stateId);
    Optional<District> findByNameAndStateId(String name, Long stateId);
    boolean existsByNameAndStateId(String name, Long stateId);
}
