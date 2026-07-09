package com.prepiq.controller;

import com.prepiq.entity.CurrentAffairs;
import com.prepiq.entity.State;
import com.prepiq.exception.ResourceNotFoundException;
import com.prepiq.repository.CurrentAffairsRepository;
import com.prepiq.repository.StateRepository;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.Data;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/current-affairs")
@RequiredArgsConstructor
@Tag(name = "Current Affairs", description = "Endpoints for reading national and state-specific current affairs updates")
public class CurrentAffairsController {

    private final CurrentAffairsRepository currentAffairsRepository;
    private final StateRepository stateRepository;

    @GetMapping
    @Operation(summary = "Get list of current affairs updates")
    public ResponseEntity<List<CurrentAffairs>> getCurrentAffairs(
            @RequestParam(required = false) Long stateId,
            @RequestParam(defaultValue = "false") boolean all
    ) {
        if (all) {
            return ResponseEntity.ok(currentAffairsRepository.findAllByOrderByPublishedDateDesc());
        }
        if (stateId != null) {
            return ResponseEntity.ok(currentAffairsRepository.findByStateIdOrderByPublishedDateDesc(stateId));
        }
        return ResponseEntity.ok(currentAffairsRepository.findByIsStateSpecificFalseOrderByPublishedDateDesc());
    }

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Create a current affairs update (Admin only)")
    public ResponseEntity<CurrentAffairs> createCurrentAffairs(@Valid @RequestBody CurrentAffairsRequest request) {
        State state = null;
        if (request.isStateSpecific() && request.getStateId() != null) {
            state = stateRepository.findById(request.getStateId())
                    .orElseThrow(() -> new ResourceNotFoundException("State not found"));
        }
        CurrentAffairs ca = CurrentAffairs.builder()
                .title(request.getTitle())
                .content(request.getContent())
                .isStateSpecific(request.isStateSpecific())
                .state(state)
                .build();
        return ResponseEntity.ok(currentAffairsRepository.save(ca));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Update a current affairs update (Admin only)")
    public ResponseEntity<CurrentAffairs> updateCurrentAffairs(
            @PathVariable Long id,
            @Valid @RequestBody CurrentAffairsRequest request
    ) {
        CurrentAffairs ca = currentAffairsRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Current affairs update not found"));

        State state = null;
        if (request.isStateSpecific() && request.getStateId() != null) {
            state = stateRepository.findById(request.getStateId())
                    .orElseThrow(() -> new ResourceNotFoundException("State not found"));
        }

        ca.setTitle(request.getTitle());
        ca.setContent(request.getContent());
        ca.setStateSpecific(request.isStateSpecific());
        ca.setState(state);

        return ResponseEntity.ok(currentAffairsRepository.save(ca));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Delete a current affairs update (Admin only)")
    public ResponseEntity<Void> deleteCurrentAffairs(@PathVariable Long id) {
        if (!currentAffairsRepository.existsById(id)) {
            throw new ResourceNotFoundException("Current affairs update not found");
        }
        currentAffairsRepository.deleteById(id);
        return ResponseEntity.noContent().build();
    }

    @Data
    public static class CurrentAffairsRequest {
        private String title;
        private String content;
        private boolean isStateSpecific;
        private Long stateId;
    }
}
