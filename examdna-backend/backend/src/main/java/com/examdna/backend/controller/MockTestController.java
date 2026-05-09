package com.examdna.backend.controller;

import com.examdna.backend.model.MockTest;
import com.examdna.backend.model.Question;
import com.examdna.backend.repository.MockTestRepository;
import com.examdna.backend.repository.QuestionRepository;
import com.examdna.backend.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.*;

@RestController
@RequestMapping("/api/mocktest")
public class MockTestController {

    @Autowired private QuestionRepository questionRepo;
    @Autowired private MockTestRepository mockTestRepo;
    @Autowired private UserRepository userRepo;

    // JEE Mock Test — 90 questions (Physics 30, Chemistry 30, Maths 30)
    @GetMapping("/jee")
    public ResponseEntity<?> getJEETest() {
        List<Question> physics = questionRepo.findBySubject("Physics");
        List<Question> chemistry = questionRepo.findBySubject("Chemistry");
        List<Question> maths = questionRepo.findBySubject("Maths");

        Collections.shuffle(physics);
        Collections.shuffle(chemistry);
        Collections.shuffle(maths);

        List<Question> test = new ArrayList<>();
        test.addAll(physics.stream().limit(30).toList());
        test.addAll(chemistry.stream().limit(30).toList());
        test.addAll(maths.stream().limit(30).toList());

        return ResponseEntity.ok(Map.of(
            "questions", test,
            "totalQuestions", test.size(),
            "durationMinutes", 180,
            "sections", List.of(
                Map.of("name", "Physics", "from", 0, "to", 29, "color", "#06b6d4"),
                Map.of("name", "Chemistry", "from", 30, "to", 59, "color", "#8b5cf6"),
                Map.of("name", "Maths", "from", 60, "to", 89, "color", "#f59e0b")
            )
        ));
    }

    // NEET Mock Test — 180 questions (Physics 45, Chemistry 45, Biology 90)
    @GetMapping("/neet")
    public ResponseEntity<?> getNEETTest() {
        List<Question> physics = questionRepo.findBySubject("Physics");
        List<Question> chemistry = questionRepo.findBySubject("Chemistry");

        Collections.shuffle(physics);
        Collections.shuffle(chemistry);

        List<Question> test = new ArrayList<>();
        test.addAll(physics.stream().limit(45).toList());
        test.addAll(chemistry.stream().limit(45).toList());

        return ResponseEntity.ok(Map.of(
            "questions", test,
            "totalQuestions", test.size(),
            "durationMinutes", 200,
            "sections", List.of(
                Map.of("name", "Physics", "from", 0, "to", 44, "color", "#06b6d4"),
                Map.of("name", "Chemistry", "from", 45, "to", 89, "color", "#8b5cf6")
            )
        ));
    }

    // Submit mock test
    @PostMapping("/submit")
    public ResponseEntity<?> submitMockTest(
            @RequestBody Map<String, Object> body,
            Authentication auth) {

        String examType = (String) body.get("examType");
        int timeTaken = (int) body.get("timeTakenSeconds");

        @SuppressWarnings("unchecked")
        List<Map<String, String>> answers = (List<Map<String, String>>) body.get("answers");

        int correct = 0;
        int attempted = 0;

        for (Map<String, String> answer : answers) {
            String selected = answer.get("selectedAnswer");
            if (selected == null || selected.isEmpty()) continue;
            attempted++;

            UUID qId = UUID.fromString(answer.get("questionId"));
            Question q = questionRepo.findById(qId).orElse(null);
            if (q != null && q.getCorrectAnswer().equals(selected)) correct++;
        }

        int total = answers.size();
        // JEE marking: +4 correct, -1 wrong
        int jeeScore = (correct * 4) - ((attempted - correct) * 1);
        int percentScore = total > 0 ? (correct * 100 / total) : 0;

        if (auth != null) {
            int finalCorrect = correct;
            int finalAttempted = attempted;
            userRepo.findByEmail(auth.getName()).ifPresent(user -> {
                MockTest mt = new MockTest();
                mt.setUser(user);
                mt.setExamType(examType);
                mt.setTotalQuestions(total);
                mt.setAttempted(finalAttempted);
                mt.setCorrect(finalCorrect);
                mt.setScore(examType.equals("JEE") ? Math.max(0, jeeScore) : percentScore);
                mt.setTimeTakenSeconds(timeTaken);
                mockTestRepo.save(mt);
            });
        }

        return ResponseEntity.ok(Map.of(
            "total", total,
            "attempted", attempted,
            "correct", correct,
            "wrong", attempted - correct,
            "unattempted", total - attempted,
            "score", examType.equals("JEE") ? Math.max(0, jeeScore) : percentScore,
            "maxScore", examType.equals("JEE") ? total * 4 : 100,
            "examType", examType,
            "timeTaken", timeTaken
        ));
    }

    // Mock test history
    @GetMapping("/history")
    public ResponseEntity<?> getHistory(Authentication auth) {
        if (auth == null) return ResponseEntity.status(401).build();
        return userRepo.findByEmail(auth.getName())
            .map(user -> ResponseEntity.ok(mockTestRepo.findByUserOrderByCompletedAtDesc(user)))
            .orElse(ResponseEntity.notFound().build());
    }
}