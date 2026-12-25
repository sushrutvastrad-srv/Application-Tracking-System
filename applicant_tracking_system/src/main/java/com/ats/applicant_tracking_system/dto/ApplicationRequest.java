package com.ats.applicant_tracking_system.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class ApplicationRequest {

    @NotNull(message = "Job ID is required")
    private Long jobId;

    @NotNull(message = "Candidate user ID is required")
    private Long candidateId;

    @NotBlank(message = "Candidate skills are required (comma-separated)")
    private String candidateSkills;
}