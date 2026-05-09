package com.examdna.backend.controller;

import com.examdna.backend.model.QuizAttempt;
import com.examdna.backend.repository.QuizAttemptRepository;
import com.examdna.backend.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/stats")
public class StatsController {

    @Autowired private QuizAttemptRepository attemptRepo;
    @Autowired private UserRepository userRepo;

    @GetMapping("/summary")
    public ResponseEntity<?> getSummary(Authentication auth) {
        if (auth == null) return ResponseEntity.status(401).build();

        return userRepo.findByEmail(auth.getName()).map(user -> {
            List<QuizAttempt> attempts =
                attemptRepo.findByUserOrderByAttemptedAtDesc(user);

            long totalAttempts = attempts.size();
            double avgScore = attempts.stream()
                .mapToInt(QuizAttempt::getScore)
                .average().orElse(0);
            int bestScore = attempts.stream()
                .mapToInt(QuizAttempt::getScore)
                .max().orElse(0);
            int totalSolved = attempts.stream()
                .mapToInt(QuizAttempt::getTotalQuestions)
                .sum();

            double physicsAvg = attempts.stream()
                .filter(a -> a.getPhysicsScore() != null)
                .mapToInt(QuizAttempt::getPhysicsScore)
                .average().orElse(0);
            double chemistryAvg = attempts.stream()
                .filter(a -> a.getChemistryScore() != null)
                .mapToInt(QuizAttempt::getChemistryScore)
                .average().orElse(0);
            double mathsAvg = attempts.stream()
                .filter(a -> a.getMathsScore() != null)
                .mapToInt(QuizAttempt::getMathsScore)
                .average().orElse(0);

            return ResponseEntity.ok(Map.of(
                "totalAttempts", totalAttempts,
                "avgScore", Math.round(avgScore),
                "bestScore", bestScore,
                "totalSolved", totalSolved,
                "physicsScore", Math.round(physicsAvg),
                "chemistryScore", Math.round(chemistryAvg),
                "mathsScore", Math.round(mathsAvg),
                "recentAttempts", attempts.stream().limit(5).toList()
            ));
        }).orElse(ResponseEntity.notFound().build());
    }
}