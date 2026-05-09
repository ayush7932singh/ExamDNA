package com.examdna.backend.controller;

import com.examdna.backend.model.Streak;
import com.examdna.backend.model.User;
import com.examdna.backend.repository.QuizAttemptRepository;
import com.examdna.backend.repository.StreakRepository;
import com.examdna.backend.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.*;

@RestController
@RequestMapping("/api/leaderboard")
public class LeaderboardController {

    @Autowired private UserRepository userRepo;
    @Autowired private QuizAttemptRepository attemptRepo;
    @Autowired private StreakRepository streakRepo;

    // Leaderboard — top users by avg score
    @GetMapping("/top")
    public ResponseEntity<?> getLeaderboard() {
        List<User> users = userRepo.findAll();
        List<Map<String, Object>> board = new ArrayList<>();

        for (User user : users) {
            var attempts = attemptRepo.findByUserOrderByAttemptedAtDesc(user);
            if (attempts.isEmpty()) continue;

            long total = attempts.size();
            double avgScore = attempts.stream()
                .mapToInt(a -> a.getScore() != null ? a.getScore() : 0)
                .average().orElse(0);

            Streak streak = streakRepo.findByUser(user).orElse(new Streak());
            int currentStreak = streak.getCurrentStreak() != null ? streak.getCurrentStreak() : 0;

            Map<String, Object> entry = new LinkedHashMap<>();
            entry.put("name", user.getName());
            entry.put("avgScore", Math.round(avgScore));
            entry.put("totalAttempts", total);
           entry.put("currentStreak", currentStreak);
            board.add(entry);
        }

        board.sort((a, b) -> (int)((long)b.get("avgScore") - (long)a.get("avgScore")));
        return ResponseEntity.ok(board);
    }

    // Update streak after quiz
    @PostMapping("/streak/update")
    public ResponseEntity<?> updateStreak(Authentication auth) {
        if (auth == null) return ResponseEntity.status(401).build();

        return userRepo.findByEmail(auth.getName()).map(user -> {
            Streak streak = streakRepo.findByUser(user).orElse(new Streak());
            streak.setUser(user);

            LocalDate today = LocalDate.now();
            LocalDate last = streak.getLastActivityDate();

            if (last == null) {
                streak.setCurrentStreak(1);
            } else if (last.equals(today)) {
                // Already updated today
            } else if (last.equals(today.minusDays(1))) {
                streak.setCurrentStreak(streak.getCurrentStreak() + 1);
            } else {
                streak.setCurrentStreak(1);
            }

            if (streak.getCurrentStreak() > streak.getLongestStreak()) {
                streak.setLongestStreak(streak.getCurrentStreak());
            }

            streak.setLastActivityDate(today);
            streakRepo.save(streak);

            return ResponseEntity.ok(Map.of(
                "currentStreak", streak.getCurrentStreak(),
                "longestStreak", streak.getLongestStreak(),
                "message", streak.getCurrentStreak() + " day streak! 🔥"
            ));
        }).orElse(ResponseEntity.notFound().build());
    }

    // Get my streak
    @GetMapping("/streak/me")
    public ResponseEntity<?> getMyStreak(Authentication auth) {
        if (auth == null) return ResponseEntity.status(401).build();

        return userRepo.findByEmail(auth.getName()).map(user -> {
            Streak streak = streakRepo.findByUser(user).orElse(new Streak());
            return ResponseEntity.ok(Map.of(
                "currentStreak", streak.getCurrentStreak() != null ? streak.getCurrentStreak() : 0,
                "longestStreak", streak.getLongestStreak() != null ? streak.getLongestStreak() : 0
            ));
        }).orElse(ResponseEntity.notFound().build());
    }
}