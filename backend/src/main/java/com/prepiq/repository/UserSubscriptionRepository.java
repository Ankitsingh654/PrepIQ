package com.prepiq.repository;

import com.prepiq.entity.UserSubscription;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;

@Repository
public interface UserSubscriptionRepository extends JpaRepository<UserSubscription, Long> {
    List<UserSubscription> findByUserIdOrderByExpiryDateDesc(Long userId);
    
    @Query("SELECT us FROM UserSubscription us WHERE us.user.id = :userId AND us.status = 'ACTIVE' AND us.expiryDate > :now")
    List<UserSubscription> findActiveSubscriptions(@Param("userId") Long userId, @Param("now") LocalDateTime now);
}
