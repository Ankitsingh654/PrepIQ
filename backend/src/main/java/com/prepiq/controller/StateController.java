package com.prepiq.controller;

import com.prepiq.entity.District;
import com.prepiq.entity.State;
import com.prepiq.repository.DistrictRepository;
import com.prepiq.repository.StateRepository;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/states")
@RequiredArgsConstructor
@Tag(name = "State & District Master Data", description = "Endpoints for retrieving Indian states and districts")
public class StateController {

    private final StateRepository stateRepository;
    private final DistrictRepository districtRepository;

    @GetMapping
    @Operation(summary = "Get list of all Indian states supported")
    public ResponseEntity<List<State>> getAllStates() {
        return ResponseEntity.ok(stateRepository.findAll());
    }

    @GetMapping("/{stateId}/districts")
    @Operation(summary = "Get list of districts for a specific state")
    public ResponseEntity<List<District>> getDistrictsByState(@PathVariable Long stateId) {
        return ResponseEntity.ok(districtRepository.findByStateId(stateId));
    }
}
