package com.prepiq.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AchievementDto {
    private String id;
    private String name;
    private String description;
    private String icon; // emoji or lucide key
    private boolean unlocked;
    private String unlockCriteria;
    private String progress; // e.g. "3/5 attempts"
}
