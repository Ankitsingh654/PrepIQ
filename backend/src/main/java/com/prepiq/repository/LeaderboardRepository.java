package com.prepiq.repository;

import com.prepiq.entity.Leaderboard;
import com.prepiq.entity.RankingType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface LeaderboardRepository extends JpaRepository<Leaderboard, Long> {
    List<Leaderboard> findByRankingTypeOrderByScoreDesc(RankingType rankingType);
    Optional<Leaderboard> findByUserIdAndRankingType(Long userId, RankingType rankingType);
    void deleteByRankingType(RankingType rankingType);
    List<Leaderboard> findByRankingTypeAndUserStateIdOrderByScoreDesc(RankingType rankingType, Long stateId);
    List<Leaderboard> findByRankingTypeAndUserDistrictIdOrderByScoreDesc(RankingType rankingType, Long districtId);
}

