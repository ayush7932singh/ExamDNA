package com.examdna.backend.controller;

import com.examdna.backend.model.Misconception;
import com.examdna.backend.model.Question;
import com.examdna.backend.repository.MisconceptionRepository;
import com.examdna.backend.repository.QuestionRepository;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/why")
@CrossOrigin(origins = "http://localhost:5173")
public class WhyController {

    private final MisconceptionRepository misconceptionRepo;
    private final QuestionRepository questionRepo;

    public WhyController(MisconceptionRepository misconceptionRepo,
                         QuestionRepository questionRepo) {
        this.misconceptionRepo = misconceptionRepo;
        this.questionRepo = questionRepo;
    }

    @GetMapping("/{questionId}/{wrongOption}")
    public ResponseEntity<Map<String, Object>> getWhy(
            @PathVariable String questionId,
            @PathVariable String wrongOption) {

        UUID qId;
        try {
            qId = UUID.fromString(questionId);
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().build();
        }

        Question question = questionRepo.findById(qId).orElse(null);
        if (question == null) {
            return ResponseEntity.notFound().build();
        }

        // Misconception dhundho
        var misconception = misconceptionRepo
            .findByQuestionIdAndWrongOption(qId, wrongOption);

        // Correct answer ka text nikalo
        String correctText = switch (question.getCorrectAnswer()) {
        case "A" -> question.getOptionA();
        case "B" -> question.getOptionB();
        case "C" -> question.getOptionC();
        case "D" -> question.getOptionD();
        default -> "Unknown";
        };

        if (misconception.isPresent()) {
            Misconception m = misconception.get();
            return ResponseEntity.ok(Map.of(
                "found", true,
                "misconceptionText", m.getMisconceptionText(),
                "explanation", m.getExplanation(),
                "correctAnswer", question.getCorrectAnswer(),
                "correctText", correctText,
                "questionText", question.getQuestionText()
            ));
        }

        // Generic response agar specific misconception nahi mili
        return ResponseEntity.ok(Map.of(
            "found", false,
            "misconceptionText", "Yeh concept thoda tricky hai!",
            "explanation", question.getExplanation(),
            "correctAnswer", question.getCorrectAnswer(),
            "correctText", correctText,
            "questionText", question.getQuestionText()
        ));
    }
}