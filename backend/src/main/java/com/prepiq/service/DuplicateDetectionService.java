package com.prepiq.service;

import org.springframework.stereotype.Service;

import java.util.HashSet;
import java.util.Set;

@Service
public class DuplicateDetectionService {

    public double calculateSimilarity(String s1, String s2) {
        if (s1 == null || s2 == null) return 0.0;

        // Normalize text
        String n1 = s1.toLowerCase().replaceAll("[^a-zA-Z0-9\\s]", "").trim();
        String n2 = s2.toLowerCase().replaceAll("[^a-zA-Z0-9\\s]", "").trim();

        if (n1.equals(n2)) return 1.0;

        String[] w1 = n1.split("\\s+");
        String[] w2 = n2.split("\\s+");

        Set<String> set1 = new HashSet<>();
        for (String w : w1) {
            if (!w.isBlank()) set1.add(w);
        }

        Set<String> set2 = new HashSet<>();
        for (String w : w2) {
            if (!w.isBlank()) set2.add(w);
        }

        if (set1.isEmpty() && set2.isEmpty()) return 1.0;
        if (set1.isEmpty() || set2.isEmpty()) return 0.0;

        Set<String> intersection = new HashSet<>(set1);
        intersection.retainAll(set2);

        Set<String> union = new HashSet<>(set1);
        union.addAll(set2);

        return (double) intersection.size() / union.size();
    }

    public boolean isDuplicate(String s1, String s2) {
        return calculateSimilarity(s1, s2) > 0.8;
    }
}
