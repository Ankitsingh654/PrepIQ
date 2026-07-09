package com.prepiq.repository;

import com.prepiq.entity.OtpVerification;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.Optional;

@Repository
public interface OtpVerificationRepository extends JpaRepository<OtpVerification, Long> {
    Optional<OtpVerification> findFirstByMobileOrderByExpiryTimeDesc(String mobile);
    void deleteByExpiryTimeBefore(LocalDateTime time);
    void deleteByMobile(String mobile);
}
