package com.examdna.backend.controller;

import com.examdna.backend.model.*;
import com.examdna.backend.repository.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.*;
import java.util.ArrayList;
import java.util.Collections;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/quiz")
public class QuizController {

    @Autowired private QuestionRepository questionRepo;
    @Autowired private QuizAttemptRepository attemptRepo;
    @Autowired private UserRepository userRepo;
    @Autowired private StreakRepository streakRepo;
    @Autowired private ErrorFingerprintRepository fingerprintRepo;
    @Autowired private SpacedRepetitionRepository spacedRepo;

    @GetMapping("/diagnostic")
    public ResponseEntity<List<Question>> getDiagnosticTest() {
        List<Question> physics = questionRepo.findRandomBySubject("Physics", 10);
        List<Question> chemistry = questionRepo.findRandomBySubject("Chemistry", 10);
        List<Question> maths = questionRepo.findRandomBySubject("Maths", 10);

        List<Question> diagnostic = new ArrayList<>();
        diagnostic.addAll(physics);
        diagnostic.addAll(chemistry);
        diagnostic.addAll(maths);

        return ResponseEntity.ok(diagnostic);
    }

    @GetMapping("/questions")
    public ResponseEntity<List<Question>> getAllQuestions() {
        return ResponseEntity.ok(questionRepo.findAll());
    }

    @GetMapping("/questions/subject/{subject}")
    public ResponseEntity<List<Question>> getBySubject(@PathVariable String subject) {
        return ResponseEntity.ok(questionRepo.findBySubject(subject));
    }

    @GetMapping("/questions/random/{count}")
    public ResponseEntity<List<Question>> getRandom(@PathVariable int count) {
        return ResponseEntity.ok(questionRepo.findRandomQuestions(count));
    }

    @PostMapping("/submit")
    public ResponseEntity<Map<String, Object>> submitQuiz(
            @RequestBody List<Map<String, String>> answers,
            Authentication auth) {

        int correct = 0;
        int pCorrect = 0, cCorrect = 0, mCorrect = 0;
        int pTotal = 0, cTotal = 0, mTotal = 0;
        String detectedSubject = null;

        // Collect wrong answers for fingerprint update
        List<Question> wrongAnswers = new ArrayList<>();

        for (Map<String, String> answer : answers) {
            String qIdStr = answer.get("questionId");
            if (qIdStr == null || qIdStr.isEmpty()) continue;
            
            UUID questionId;
            try {
                questionId = UUID.fromString(qIdStr);
            } catch (IllegalArgumentException e) {
                continue;
            }
            
            String selected = answer.get("selectedAnswer");
            Question q = questionRepo.findById(questionId).orElse(null);

            if (q != null) {
                if (detectedSubject == null) detectedSubject = q.getSubject();
                else if (!detectedSubject.equals(q.getSubject())) detectedSubject = "Diagnostic";

                if (q.getSubject().equalsIgnoreCase("Physics")) pTotal++;
                else if (q.getSubject().equalsIgnoreCase("Chemistry")) cTotal++;
                else if (q.getSubject().equalsIgnoreCase("Maths")) mTotal++;

                if (q.getCorrectAnswer().equals(selected)) {
                    correct++;
                    if (q.getSubject().equalsIgnoreCase("Physics")) pCorrect++;
                    else if (q.getSubject().equalsIgnoreCase("Chemistry")) cCorrect++;
                    else if (q.getSubject().equalsIgnoreCase("Maths")) mCorrect++;
                    
                    // ── Update Spaced Repetition for CORRECT answer ──
                    if (auth != null) {
                        updateSrs(auth.getName(), q, true);
                    }
                } else {
                    // Track wrong answer
                    wrongAnswers.add(q);
                    
                    // ── Update Spaced Repetition for WRONG answer ──
                    if (auth != null) {
                        updateSrs(auth.getName(), q, false);
                    }
                }
            }
        }

        int total = answers.size();
        int score = total > 0 ? (correct * 100 / total) : 0;

        final int fpScore = pTotal > 0 ? (pCorrect * 100 / pTotal) : 0;
        final int fcScore = cTotal > 0 ? (cCorrect * 100 / cTotal) : 0;
        final int fmScore = mTotal > 0 ? (mCorrect * 100 / mTotal) : 0;
        final String finalSubject = detectedSubject;
        final List<Question> finalWrongAnswers = wrongAnswers;

        if (auth != null) {
            int finalCorrect = correct;
            userRepo.findByEmail(auth.getName()).ifPresent(user -> {
                // Save quiz attempt
                QuizAttempt attempt = new QuizAttempt();
                attempt.setUser(user);
                attempt.setTotalQuestions(total);
                attempt.setCorrectAnswers(finalCorrect);
                attempt.setScore(score);
                attempt.setSubject(finalSubject);

                if (finalSubject != null && finalSubject.equals("Diagnostic")) {
                    attempt.setPhysicsScore(fpScore);
                    attempt.setChemistryScore(fcScore);
                    attempt.setMathsScore(fmScore);
                } else if (finalSubject != null && finalSubject.equalsIgnoreCase("Physics")) {
                    attempt.setPhysicsScore(score);
                } else if (finalSubject != null && finalSubject.equalsIgnoreCase("Chemistry")) {
                    attempt.setChemistryScore(score);
                } else if (finalSubject != null && finalSubject.equalsIgnoreCase("Maths")) {
                    attempt.setMathsScore(score);
                }
                attemptRepo.save(attempt);

                // ── Update Error Fingerprint for each wrong answer ──
                for (Question q : finalWrongAnswers) {
                    String subject = q.getSubject() != null ? q.getSubject() : "Unknown";
                    String topic = q.getTopic() != null ? q.getTopic() : "General";
                    String subtopic = q.getSubtopic();

                    fingerprintRepo.findByUserAndSubjectAndTopic(user, subject, topic)
                        .ifPresentOrElse(fp -> {
                            fp.setWrongCount(fp.getWrongCount() + 1);
                            fp.setTotalAttempts(fp.getTotalAttempts() + 1);
                            fp.setLastSeenAt(LocalDateTime.now());
                            fingerprintRepo.save(fp);
                        }, () -> {
                            ErrorFingerprint fp = new ErrorFingerprint();
                            fp.setUser(user);
                            fp.setSubject(subject);
                            fp.setTopic(topic);
                            fp.setSubtopic(subtopic);
                            fp.setWrongCount(1);
                            fp.setTotalAttempts(1);
                            fp.setLastSeenAt(LocalDateTime.now());
                            fingerprintRepo.save(fp);
                        });
                }

                // ── Streak update ──
                streakRepo.findByUser(user).ifPresentOrElse(streak -> {
                    LocalDate today = LocalDate.now();
                    LocalDate last = streak.getLastActivityDate();
                    if (last == null || last.isBefore(today.minusDays(1))) {
                        streak.setCurrentStreak(1);
                    } else if (last.equals(today.minusDays(1))) {
                        streak.setCurrentStreak(streak.getCurrentStreak() + 1);
                    }
                    if (streak.getCurrentStreak() > streak.getLongestStreak()) {
                        streak.setLongestStreak(streak.getCurrentStreak());
                    }
                    streak.setLastActivityDate(today);
                    streakRepo.save(streak);
                }, () -> {
                    Streak newStreak = new Streak();
                    newStreak.setUser(user);
                    newStreak.setCurrentStreak(1);
                    newStreak.setLongestStreak(1);
                    newStreak.setLastActivityDate(LocalDate.now());
                    streakRepo.save(newStreak);
                });
            });
        }

        return ResponseEntity.ok(Map.of(
            "total", total,
            "correct", correct,
            "score", score,
            "subject", finalSubject != null ? finalSubject : "Unknown"
        ));
    }

    private void updateSrs(String email, Question q, boolean isCorrect) {
        userRepo.findByEmail(email).ifPresent(user -> {
            String subject = q.getSubject() != null ? q.getSubject() : "Unknown";
            String topic = q.getTopic() != null ? q.getTopic() : "General";

            spacedRepo.findByUserAndSubjectAndTopic(user, subject, topic)
                .ifPresentOrElse(sr -> {
                    int currentInterval = sr.getIntervalDays();
                    int newInterval;
                    if (isCorrect) {
                        // Correct: Increase interval (3 -> 7 -> 14 -> 30)
                        newInterval = currentInterval == 3 ? 7 :
                                      currentInterval == 7 ? 14 :
                                      currentInterval == 14 ? 30 : 30;
                    } else {
                        // Wrong: Reset interval to 3 days
                        newInterval = 3;
                    }
                    sr.setIntervalDays(newInterval);
                    sr.setNextReviewDate(LocalDate.now().plusDays(newInterval));
                    sr.setRepetitionCount(sr.getRepetitionCount() + 1);
                    spacedRepo.save(sr);
                }, () -> {
                    SpacedRepetition sr = new SpacedRepetition();
                    sr.setUser(user);
                    sr.setSubject(subject);
                    sr.setTopic(topic);
                    sr.setIntervalDays(isCorrect ? 7 : 3);
                    sr.setNextReviewDate(LocalDate.now().plusDays(isCorrect ? 7 : 3));
                    sr.setRepetitionCount(1);
                    spacedRepo.save(sr);
                });
        });
    }

    @GetMapping("/history")
    public ResponseEntity<?> getHistory(Authentication auth) {
        if (auth == null) return ResponseEntity.status(401).build();
        return userRepo.findByEmail(auth.getName())
            .map(user -> ResponseEntity.ok(
                attemptRepo.findByUserOrderByAttemptedAtDesc(user)))
            .orElse(ResponseEntity.notFound().build());
    }

    @GetMapping("/concept-test/{topic}")
    public ResponseEntity<?> getConceptTest(@PathVariable String topic) {
        List<Question> allQ = questionRepo.findByTopicContainingIgnoreCase(topic);
        
        if (allQ.isEmpty()) {
            return ResponseEntity.ok(Map.of("error", "No questions found for topic: " + topic));
        }
        
        Collections.shuffle(allQ);
        List<Question> selected = allQ.stream().limit(3).toList();
        
        // 3 alag formats mein convert karo
        List<Map<String, Object>> tests = new ArrayList<>();
        
        // Format 1: MCQ (normal)
        if (selected.size() > 0) {
            Question q = selected.get(0);
            Map<String, Object> mcq = new LinkedHashMap<>();
            mcq.put("type", "MCQ");
            mcq.put("format", "Multiple Choice");
            mcq.put("icon", "🔵");
            mcq.put("questionId", q.getId());
            mcq.put("questionText", q.getQuestionText());
            mcq.put("options", Map.of("A", q.getOptionA(), "B", q.getOptionB(), "C", q.getOptionC(), "D", q.getOptionD()));
            mcq.put("correctAnswer", q.getCorrectAnswer());
            mcq.put("explanation", q.getExplanation());
            mcq.put("topic", q.getTopic());
            mcq.put("subject", q.getSubject());
            tests.add(mcq);
        }
        
        // Format 2: True/False
        if (selected.size() > 1) {
            Question q = selected.get(1);
            boolean isTrue = Math.random() > 0.5;
            String statement = isTrue 
                ? "The correct answer to: '" + q.getQuestionText() + "' is option " + q.getCorrectAnswer()
                : "The correct answer to: '" + q.getQuestionText() + "' is option " + 
                  (q.getCorrectAnswer().equals("A") ? "B" : "A");
            
            Map<String, Object> tf = new LinkedHashMap<>();
            tf.put("type", "TRUE_FALSE");
            tf.put("format", "True / False");
            tf.put("icon", "✅");
            tf.put("questionId", q.getId());
            tf.put("statement", statement);
            tf.put("correctAnswer", isTrue ? "True" : "False");
            tf.put("explanation", q.getExplanation());
            tf.put("topic", q.getTopic());
            tf.put("subject", q.getSubject());
            tests.add(tf);
        }
        
        // Format 3: Fill in the blank
        if (selected.size() > 2) {
            Question q = selected.get(2);
            String correctOptionText = switch (q.getCorrectAnswer()) {
                case "A" -> q.getOptionA();
                case "B" -> q.getOptionB();
                case "C" -> q.getOptionC();
                case "D" -> q.getOptionD();
                default -> "";
            };
            
            // Blank banao question mein
            String blankedQ = q.getQuestionText() + " [Answer in one word/number]";
            
            Map<String, Object> fib = new LinkedHashMap<>();
            fib.put("type", "FILL_BLANK");
            fib.put("format", "Fill in the Blank");
            fib.put("icon", "✏️");
            fib.put("questionId", q.getId());
            fib.put("questionText", blankedQ);
            fib.put("correctAnswer", correctOptionText);
            fib.put("hint", "First letter: " + (correctOptionText != null && !correctOptionText.isEmpty() ? correctOptionText.charAt(0) : ""));
            fib.put("explanation", q.getExplanation());
            fib.put("topic", q.getTopic());
            fib.put("subject", q.getSubject());
            tests.add(fib);
        }
        
        return ResponseEntity.ok(Map.of(
            "topic", topic,
            "tests", tests,
            "totalFormats", tests.size()
        ));
    }
}