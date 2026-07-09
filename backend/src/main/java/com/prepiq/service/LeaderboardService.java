package com.prepiq.service;

import com.prepiq.dto.LeaderboardDto;
import com.prepiq.dto.CompetitionDto;
import com.prepiq.entity.Leaderboard;
import com.prepiq.entity.RankingType;
import com.prepiq.entity.User;
import com.prepiq.repository.LeaderboardRepository;
import com.prepiq.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class LeaderboardService {

    private final LeaderboardRepository leaderboardRepository;
    private final com.prepiq.repository.ResultRepository resultRepository;
    private final UserRepository userRepository;

    @Transactional(readOnly = true)
    public CompetitionDto getCompetitionStats(String username) {
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new com.prepiq.exception.ResourceNotFoundException("User not found"));
                
        Long stateId = user.getState() != null ? user.getState().getId() : null;
        Long districtId = user.getDistrict() != null ? user.getDistrict().getId() : null;
        
        int stateRank = getUserStateRank(user.getId(), stateId, RankingType.ALL_TIME);
        int districtRank = getUserDistrictRank(user.getId(), districtId, RankingType.ALL_TIME);
        
        double userScore = leaderboardRepository.findByUserIdAndRankingType(user.getId(), RankingType.ALL_TIME)
                .map(Leaderboard::getScore)
                .orElse(0.0);
                
        double statePointsToNext = 0.0;
        if (stateId != null && stateRank > 1) {
            List<Leaderboard> entries = leaderboardRepository.findByRankingTypeAndUserStateIdOrderByScoreDesc(RankingType.ALL_TIME, stateId);
            if (stateRank - 2 < entries.size()) {
                statePointsToNext = Math.max(0.0, entries.get(stateRank - 2).getScore() - userScore + 1.0);
            }
        }
        
        double districtPointsToNext = 0.0;
        if (districtId != null && districtRank > 1) {
            List<Leaderboard> entries = leaderboardRepository.findByRankingTypeAndUserDistrictIdOrderByScoreDesc(RankingType.ALL_TIME, districtId);
            if (districtRank - 2 < entries.size()) {
                districtPointsToNext = Math.max(0.0, entries.get(districtRank - 2).getScore() - userScore + 1.0);
            }
        }
        
        List<Leaderboard> allEntries = leaderboardRepository.findByRankingTypeOrderByScoreDesc(RankingType.ALL_TIME);
        int userIndex = -1;
        for (int i = 0; i < allEntries.size(); i++) {
            if (allEntries.get(i).getUser().getId().equals(user.getId())) {
                userIndex = i;
                break;
            }
        }
        
        List<LeaderboardDto> nearby = new java.util.ArrayList<>();
        if (userIndex != -1) {
            int start = Math.max(0, userIndex - 2);
            int end = Math.min(allEntries.size() - 1, userIndex + 2);
            for (int i = start; i <= end; i++) {
                Leaderboard entry = allEntries.get(i);
                LeaderboardDto dto = mapToDto(entry);
                dto.setRankPosition(i + 1);
                nearby.add(dto);
            }
        }
        
        return CompetitionDto.builder()
                .stateRank(stateRank)
                .districtRank(districtRank)
                .statePointsToNext(Math.round(statePointsToNext * 10.0) / 10.0)
                .districtPointsToNext(Math.round(districtPointsToNext * 10.0) / 10.0)
                .nearbyCompetitors(nearby)
                .build();
    }

    @Transactional
    public void updateUserLeaderboard(User user, double quizScore) {
        for (RankingType type : RankingType.values()) {
            Leaderboard entry = leaderboardRepository.findByUserIdAndRankingType(user.getId(), type)
                    .orElse(Leaderboard.builder()
                            .user(user)
                            .rankingType(type)
                            .score(0.0)
                            .rankPosition(0)
                            .build());

            entry.setScore(entry.getScore() + quizScore);
            leaderboardRepository.save(entry);
            
            // Recalculate ranks for this type
            recalculateRanks(type);
        }
    }

    @Transactional
    public void recalculateRanks(RankingType type) {
        List<Leaderboard> entries = leaderboardRepository.findByRankingTypeOrderByScoreDesc(type);
        int rank = 1;
        for (Leaderboard entry : entries) {
            entry.setRankPosition(rank++);
            leaderboardRepository.save(entry);
        }
    }

    @Transactional(readOnly = true)
    public List<LeaderboardDto> getLeaderboard(String rankingType, Long stateId, Long districtId) {
        RankingType type = RankingType.valueOf(rankingType.toUpperCase());
        
        List<Leaderboard> entries;
        if (districtId != null) {
            entries = leaderboardRepository.findByRankingTypeAndUserDistrictIdOrderByScoreDesc(type, districtId);
        } else if (stateId != null) {
            entries = leaderboardRepository.findByRankingTypeAndUserStateIdOrderByScoreDesc(type, stateId);
        } else {
            entries = leaderboardRepository.findByRankingTypeOrderByScoreDesc(type);
        }

        List<LeaderboardDto> dtos = new java.util.ArrayList<>();
        for (int i = 0; i < entries.size(); i++) {
            Leaderboard entry = entries.get(i);
            LeaderboardDto dto = mapToDto(entry);
            dto.setRankPosition(i + 1); // Relative rank position in the filtered view
            dtos.add(dto);
        }
        return dtos;
    }

    @Transactional(readOnly = true)
    public int getUserNationalRank(Long userId, RankingType type) {
        Optional<Leaderboard> entry = leaderboardRepository.findByUserIdAndRankingType(userId, type);
        return entry.map(Leaderboard::getRankPosition).orElse(0);
    }

    @Transactional(readOnly = true)
    public int getUserStateRank(Long userId, Long stateId, RankingType type) {
        if (stateId == null) return 0;
        List<Leaderboard> entries = leaderboardRepository.findByRankingTypeAndUserStateIdOrderByScoreDesc(type, stateId);
        for (int i = 0; i < entries.size(); i++) {
            if (entries.get(i).getUser().getId().equals(userId)) {
                return i + 1;
            }
        }
        return 0;
    }

    @Transactional(readOnly = true)
    public int getUserDistrictRank(Long userId, Long districtId, RankingType type) {
        if (districtId == null) return 0;
        List<Leaderboard> entries = leaderboardRepository.findByRankingTypeAndUserDistrictIdOrderByScoreDesc(type, districtId);
        for (int i = 0; i < entries.size(); i++) {
            if (entries.get(i).getUser().getId().equals(userId)) {
                return i + 1;
            }
        }
        return 0;
    }

    private LeaderboardDto mapToDto(Leaderboard entry) {
        List<com.prepiq.entity.Result> userResults = resultRepository.findByUserId(entry.getUser().getId());
        double avgAccuracy = userResults.stream()
                .mapToDouble(com.prepiq.entity.Result::getAccuracy)
                .average()
                .orElse(0.0);

        return LeaderboardDto.builder()
                .rankPosition(entry.getRankPosition())
                .username(entry.getUser().getUsername())
                .fullName(entry.getUser().getFullName())
                .score(entry.getScore())
                .accuracy(avgAccuracy)
                .rankingType(entry.getRankingType().name())
                .mockTestsCount((long) userResults.size())
                .targetExam(entry.getUser().getTargetExam())
                .build();
    }
}
