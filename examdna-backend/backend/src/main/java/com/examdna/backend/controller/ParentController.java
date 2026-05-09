package com.examdna.backend.controller;

import com.examdna.backend.model.Parent;
import com.examdna.backend.model.QuizAttempt;
import com.examdna.backend.model.Streak;
import com.examdna.backend.repository.ParentRepository;
import com.examdna.backend.repository.QuizAttemptRepository;
import com.examdna.backend.repository.StreakRepository;
import com.examdna.backend.repository.UserRepository;
import com.examdna.backend.security.JwtUtil;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/parent")
public class ParentController {

    @Autowired private ParentRepository parentRepo;
    @Autowired private UserRepository userRepo;
    @Autowired private QuizAttemptRepository attemptRepo;
    @Autowired private StreakRepository streakRepo;
    @Autowired private PasswordEncoder passwordEncoder;
    @Autowired private JwtUtil jwtUtil;

    // Parent register + link to student
    @PostMapping("/register")
    public ResponseEntity<?> register(@RequestBody Map<String, String> body) {
        String email = body.get("email");
        String password = body.get("password");
        String name = body.get("name");
        String phone = body.get("phone");
        String studentEmail = body.get("studentEmail");

        if (parentRepo.findByEmail(email).isPresent()) {
            return ResponseEntity.badRequest().body(Map.of("error", "Email already exists!"));
        }

        var student = userRepo.findByEmail(studentEmail).orElse(null);
        if (student == null) {
            return ResponseEntity.badRequest().body(Map.of("error", "Student not found!"));
        }

        Parent parent = new Parent();
        parent.setName(name);
        parent.setEmail(email);
        parent.setPassword(passwordEncoder.encode(password));
        parent.setPhone(phone);
        parent.setStudent(student);
        parentRepo.save(parent);

        String token = jwtUtil.generateToken(email);
        return ResponseEntity.ok(Map.of(
            "token", token,
            "name", name,
            "email", email,
            "studentName", student.getName(),
            "role", "PARENT"
        ));
    }

    // Parent login
    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody Map<String, String> body) {
        String email = body.get("email");
        String password = body.get("password");

        Parent parent = parentRepo.findByEmail(email).orElse(null);
        if (parent == null || !passwordEncoder.matches(password, parent.getPassword())) {
            return ResponseEntity.badRequest().body(Map.of("error", "Invalid credentials!"));
        }

        String token = jwtUtil.generateToken(email);
        return ResponseEntity.ok(Map.of(
            "token", token,
            "name", parent.getName(),
            "email", email,
            "studentName", parent.getStudent().getName(),
            "studentEmail", parent.getStudent().getEmail(),
            "role", "PARENT"
        ));
    }

    // Get student report for parent
    @GetMapping("/student-report")
    public ResponseEntity<?> getStudentReport(Authentication auth) {
        if (auth == null) return ResponseEntity.status(401).build();

        Parent parent = parentRepo.findByEmail(auth.getName()).orElse(null);
        if (parent == null) return ResponseEntity.status(403).body(Map.of("error", "Not a parent account!"));

        var student = parent.getStudent();
        List<QuizAttempt> attempts = attemptRepo.findByUserOrderByAttemptedAtDesc(student);

        long totalAttempts = attempts.size();
        double avgScore = attempts.stream().mapToInt(QuizAttempt::getScore).average().orElse(0);
        int bestScore = attempts.stream().mapToInt(QuizAttempt::getScore).max().orElse(0);
        int totalSolved = attempts.stream().mapToInt(QuizAttempt::getTotalQuestions).sum();

        Streak streak = streakRepo.findByUser(student).orElse(new Streak());

        return ResponseEntity.ok(Map.of(
            "studentName", student.getName(),
            "studentEmail", student.getEmail(),
            "targetExam", student.getRole() != null ? student.getRole() : "JEE",
            "totalAttempts", totalAttempts,
            "avgScore", Math.round(avgScore),
            "bestScore", bestScore,
            "totalSolved", totalSolved,
            "currentStreak", streak.getCurrentStreak() != null ? streak.getCurrentStreak() : 0,
            "longestStreak", streak.getLongestStreak() != null ? streak.getLongestStreak() : 0,
            "recentAttempts", attempts.stream().limit(10).toList()
        ));
    }
}