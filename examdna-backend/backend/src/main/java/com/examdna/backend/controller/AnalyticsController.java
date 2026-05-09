package com.examdna.backend.controller;

import com.examdna.backend.model.*;
import com.examdna.backend.repository.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.*;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/analytics")
public class AnalyticsController {

    @Autowired private UserRepository userRepo;
    @Autowired private ErrorFingerprintRepository fingerprintRepo;
    @Autowired private SpacedRepetitionRepository spacedRepo;
    @Autowired private QuizAttemptRepository attemptRepo;
    @Autowired private TopicDependencyRepository dependencyRepo;

    // ─── Error Fingerprint ─────────────────────────────────
    @GetMapping("/error-fingerprint")
    public ResponseEntity<?> getErrorFingerprint(Authentication auth) {
        if (auth == null) return ResponseEntity.status(401).build();
        return userRepo.findByEmail(auth.getName()).map(user -> {
            List<ErrorFingerprint> fingerprints = fingerprintRepo
                .findByUserOrderByWrongCountDesc(user);

            List<Map<String, Object>> result = fingerprints.stream()
                .limit(10)
                .map(f -> {
                    Map<String, Object> map = new LinkedHashMap<>();
                    map.put("subject", f.getSubject());
                    map.put("topic", f.getTopic());
                    map.put("wrongCount", f.getWrongCount());
                    map.put("totalAttempts", f.getTotalAttempts());
                    double errorRate = f.getTotalAttempts() > 0
                        ? (f.getWrongCount() * 100.0 / f.getTotalAttempts()) : 0;
                    map.put("errorRate", Math.round(errorRate));
                    map.put("lastSeen", f.getLastSeenAt());
                    return map;
                })
                .collect(Collectors.toList());

            return ResponseEntity.ok(result);
        }).orElse(ResponseEntity.notFound().build());
    }

    // ─── Spaced Repetition — Due Today ─────────────────────
    @GetMapping("/spaced-review")
    public ResponseEntity<?> getSpacedReview(Authentication auth) {
        if (auth == null) return ResponseEntity.status(401).build();
        return userRepo.findByEmail(auth.getName()).map(user -> {
            List<SpacedRepetition> due = spacedRepo
                .findByUserAndNextReviewDateLessThanEqual(user, LocalDate.now());

            List<Map<String, Object>> result = due.stream()
                .map(s -> {
                    Map<String, Object> map = new LinkedHashMap<>();
                    map.put("subject", s.getSubject());
                    map.put("topic", s.getTopic());
                    map.put("intervalDays", s.getIntervalDays());
                    map.put("nextReviewDate", s.getNextReviewDate());
                    map.put("repetitionCount", s.getRepetitionCount());
                    return map;
                })
                .collect(Collectors.toList());

            return ResponseEntity.ok(Map.of(
                "dueCount", result.size(),
                "topics", result
            ));
        }).orElse(ResponseEntity.notFound().build());
    }

    // ─── Post-Exam Deep Analysis ────────────────────────────
    @GetMapping("/post-exam/latest")
    public ResponseEntity<?> getLatestExamAnalysis(Authentication auth) {
        if (auth == null) return ResponseEntity.status(401).build();
        return userRepo.findByEmail(auth.getName()).map(user -> {
            List<QuizAttempt> attempts = attemptRepo.findByUserOrderByAttemptedAtDesc(user);
            if (attempts.isEmpty()) return ResponseEntity.ok(Map.of("message", "No attempts yet"));

            QuizAttempt latest = attempts.get(0);

            // Subject breakdown
            Map<String, Object> subjectBreakdown = new LinkedHashMap<>();
            if (latest.getPhysicsScore() != null)
                subjectBreakdown.put("Physics", latest.getPhysicsScore());
            if (latest.getChemistryScore() != null)
                subjectBreakdown.put("Chemistry", latest.getChemistryScore());
            if (latest.getMathsScore() != null)
                subjectBreakdown.put("Maths", latest.getMathsScore());

            // Identify weakest subject
            String weakestSubject = subjectBreakdown.entrySet().stream()
                .min(Comparator.comparingInt(e -> (Integer) e.getValue()))
                .map(Map.Entry::getKey).orElse("N/A");

            // Performance level
            String level = latest.getScore() >= 80 ? "Excellent" :
                           latest.getScore() >= 60 ? "Good" :
                           latest.getScore() >= 40 ? "Average" : "Needs Improvement";

            Map<String, Object> analysis = new LinkedHashMap<>();
            analysis.put("score", latest.getScore());
            analysis.put("correctAnswers", latest.getCorrectAnswers());
            analysis.put("totalQuestions", latest.getTotalQuestions());
            analysis.put("subject", latest.getSubject());
            analysis.put("attemptedAt", latest.getAttemptedAt());
            analysis.put("subjectBreakdown", subjectBreakdown);
            analysis.put("weakestSubject", weakestSubject);
            analysis.put("performanceLevel", level);
            analysis.put("accuracy", latest.getTotalQuestions() > 0
                ? Math.round(latest.getCorrectAnswers() * 100.0 / latest.getTotalQuestions()) : 0);

            // Trend — compare with last 3 attempts
            List<Integer> recentScores = attempts.stream()
                .limit(5).map(QuizAttempt::getScore).collect(Collectors.toList());
            analysis.put("recentScores", recentScores);

            double trend = 0;
            if (recentScores.size() >= 2) {
                trend = recentScores.get(0) - recentScores.get(1);
            }
            analysis.put("trend", trend > 0 ? "improving" : trend < 0 ? "declining" : "stable");
            analysis.put("trendValue", Math.abs(trend));

            return ResponseEntity.ok(analysis);
        }).orElse(ResponseEntity.notFound().build());
    }

    // ─── Teacher Dashboard — Class-Wide Analytics ──────────
    @GetMapping("/teacher")
    public ResponseEntity<?> getTeacherAnalytics(Authentication auth) {
        if (auth == null) return ResponseEntity.status(401).build();

        List<ErrorFingerprint> allFingerprints = fingerprintRepo.findAll();

        // Aggregate by topic across all students
        Map<String, Map<String, Object>> topicStats = new LinkedHashMap<>();
        for (ErrorFingerprint fp : allFingerprints) {
            String key = fp.getSubject() + " — " + fp.getTopic();
            topicStats.computeIfAbsent(key, k -> {
                Map<String, Object> m = new LinkedHashMap<>();
                m.put("subject", fp.getSubject());
                m.put("topic", fp.getTopic());
                m.put("totalErrors", 0);
                m.put("totalAttempts", 0);
                m.put("studentsAffected", 0);
                return m;
            });
            Map<String, Object> stat = topicStats.get(key);
            stat.put("totalErrors", (int) stat.get("totalErrors") + fp.getWrongCount());
            stat.put("totalAttempts", (int) stat.get("totalAttempts") + fp.getTotalAttempts());
            stat.put("studentsAffected", (int) stat.get("studentsAffected") + 1);
        }

        // Add error rate and sort by worst
        List<Map<String, Object>> sorted = topicStats.values().stream()
            .map(s -> {
                int totalErr = (int) s.get("totalErrors");
                int totalAtt = (int) s.get("totalAttempts");
                s.put("classErrorRate", totalAtt > 0 ? Math.round(totalErr * 100.0 / totalAtt) : 0);
                return s;
            })
            .sorted((a, b) -> ((Number) b.get("classErrorRate")).intValue() - ((Number) a.get("classErrorRate")).intValue())
            .limit(15)
            .collect(Collectors.toList());

        long totalStudents = userRepo.count();
        long activeStudents = attemptRepo.count() > 0 ? totalStudents : 0;

        return ResponseEntity.ok(Map.of(
            "totalStudents", totalStudents,
            "hardestTopics", sorted
        ));
    }

    // ─── Concept Web & Bottleneck Detector ────────────────
    @GetMapping("/concept-web")
    public ResponseEntity<?> getConceptWeb(Authentication auth, @RequestParam(defaultValue = "Physics") String subject) {
        if (auth == null) return ResponseEntity.status(401).build();
        return userRepo.findByEmail(auth.getName()).map(user -> {
            List<TopicDependency> dependencies = dependencyRepo.findBySubject(subject);
            
            // Seed sample data for demo if empty
            if (dependencies.isEmpty() && subject.equalsIgnoreCase("Physics")) {
                String[][] samples = {
                    {"Motion in 1D", "Basic Math"},
                    {"Motion in 2D", "Motion in 1D"},
                    {"Laws of Motion", "Motion in 2D"},
                    {"Work & Energy", "Laws of Motion"},
                    {"Rotational Motion", "Laws of Motion"},
                    {"Gravitation", "Laws of Motion"}
                };
                for (String[] s : samples) {
                    TopicDependency td = new TopicDependency();
                    td.setSubject("Physics");
                    td.setDependsOn(s[1]);
                    td.setTopic(s[0]);
                    dependencyRepo.save(td);
                }
                dependencies = dependencyRepo.findBySubject("Physics");
            }

            List<QuizAttempt> attempts = attemptRepo.findByUserOrderByAttemptedAtDesc(user);

            // Calculate mastery per topic (simplified: last attempt score or avg)
            Map<String, Integer> topicMastery = new HashMap<>();
            // In a real app, we'd have a TopicMastery model or more complex logic
            // For now, let's derive it from the user's ErrorFingerprint (inverted)
            List<ErrorFingerprint> fingerprints = fingerprintRepo.findByUserOrderByWrongCountDesc(user);
            for (ErrorFingerprint fp : fingerprints) {
                if (fp.getSubject().equalsIgnoreCase(subject)) {
                    int errorRate = fp.getTotalAttempts() > 0 ? (fp.getWrongCount() * 100 / fp.getTotalAttempts()) : 0;
                    topicMastery.put(fp.getTopic(), 100 - errorRate);
                }
            }

            // Build nodes and links for D3
            Set<String> allTopics = new HashSet<>();
            dependencies.forEach(d -> {
                allTopics.add(d.getTopic());
                allTopics.add(d.getDependsOn());
            });

            List<Map<String, Object>> nodes = allTopics.stream().map(t -> {
                Map<String, Object> node = new HashMap<>();
                node.put("id", t);
                node.put("mastery", topicMastery.getOrDefault(t, 50)); // Default 50% if unknown
                return node;
            }).collect(Collectors.toList());

            List<Map<String, String>> links = dependencies.stream().map(d -> {
                Map<String, String> link = new HashMap<>();
                link.put("source", d.getDependsOn());
                link.put("target", d.getTopic());
                return link;
            }).collect(Collectors.toList());

            // ── Bottleneck Detection ──
            // Topic that is a source for most links but has low mastery
            Map<String, Integer> dependencyCount = new HashMap<>();
            for (TopicDependency d : dependencies) {
                dependencyCount.put(d.getDependsOn(), dependencyCount.getOrDefault(d.getDependsOn(), 0) + 1);
            }

            String bottleneck = dependencyCount.entrySet().stream()
                .filter(e -> topicMastery.getOrDefault(e.getKey(), 100) < 60) // Only consider weak topics
                .max(Comparator.comparingInt(Map.Entry::getValue))
                .map(Map.Entry::getKey).orElse(null);

            return ResponseEntity.ok(Map.of(
                "nodes", nodes,
                "links", links,
                "bottleneck", bottleneck
            ));
        }).orElse(ResponseEntity.notFound().build());
    }
}
