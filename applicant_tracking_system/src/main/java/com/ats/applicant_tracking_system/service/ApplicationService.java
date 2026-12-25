package com.ats.applicant_tracking_system.service;

import com.ats.applicant_tracking_system.dto.ApplicationRequest;
import com.ats.applicant_tracking_system.entity.Application;
import com.ats.applicant_tracking_system.entity.ApplicationStatus;
import com.ats.applicant_tracking_system.entity.Job;
import com.ats.applicant_tracking_system.entity.Role;
import com.ats.applicant_tracking_system.entity.User;
import com.ats.applicant_tracking_system.repository.ApplicationRepository;
import com.ats.applicant_tracking_system.repository.JobRepository;
import com.ats.applicant_tracking_system.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;

import java.util.Arrays;
import java.util.List;
import java.util.Set;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class ApplicationService {

    private final ApplicationRepository applicationRepository;
    private final JobRepository jobRepository;
    private final UserRepository userRepository;
    private final JavaMailSender mailSender;

    public Application applyForJob(ApplicationRequest request) {
        Job job = jobRepository.findById(request.getJobId())
                .orElseThrow(() -> new RuntimeException("Job not found with ID: " + request.getJobId()));

        if (!job.isOpen()) {
            throw new RuntimeException("This job is no longer accepting applications.");
        }

        User candidate = userRepository.findById(request.getCandidateId())
                .orElseThrow(() -> new RuntimeException("User not found with ID: " + request.getCandidateId()));

        if (candidate.getRole() != Role.CANDIDATE) {
            throw new RuntimeException("Only CANDIDATE accounts can apply for jobs!");
        }

        if (applicationRepository.existsByJobIdAndCandidateId(job.getId(), candidate.getId())) {
            throw new RuntimeException("You have already applied for this job.");
        }

        double score = calculateMatchScore(job.getRequiredSkills(), request.getCandidateSkills());

        Application application = new Application();
        application.setJob(job);
        application.setCandidate(candidate);
        application.setCandidateSkills(request.getCandidateSkills());
        application.setMatchScore(score);
        application.setStatus(ApplicationStatus.APPLIED);

        return applicationRepository.save(application);
    }

    public List<Application> getApplicationsByJob(Long jobId) {
        return applicationRepository.findByJobId(jobId);
    }

    public List<Application> getApplicationsByCandidate(Long candidateId) {
        return applicationRepository.findByCandidateId(candidateId);
    }

    public Application updateApplicationStatus(Long applicationId, ApplicationStatus newStatus) {
        Application application = applicationRepository.findById(applicationId)
                .orElseThrow(() -> new RuntimeException("Application not found with ID: " + applicationId));

        application.setStatus(newStatus);
        Application updatedApplication = applicationRepository.save(application);

        sendStatusUpdateEmail(updatedApplication);

        return updatedApplication;
    }

    private void sendStatusUpdateEmail(Application application) {
        SimpleMailMessage message = new SimpleMailMessage();
        message.setTo(application.getCandidate().getEmail());
        message.setSubject("Application Update: " + application.getJob().getTitle() + " at " + application.getJob().getCompany());
        message.setText("Hi " + application.getCandidate().getFullName() + ",\n\n"
                + "Your application status for the role of " + application.getJob().getTitle()
                + " at " + application.getJob().getCompany() + " has been updated to: "
                + application.getStatus() + ".\n\n"
                + "Skill Match Score: " + application.getMatchScore() + "%\n\n"
                + "Best regards,\n"
                + "ATS Recruitment Team");

        mailSender.send(message);
    }

    private double calculateMatchScore(String requiredSkills, String candidateSkills) {
        Set<String> requiredSet = Arrays.stream(requiredSkills.split(","))
                .map(s -> s.trim().toLowerCase())
                .filter(s -> !s.isEmpty())
                .collect(Collectors.toSet());

        Set<String> candidateSet = Arrays.stream(candidateSkills.split(","))
                .map(s -> s.trim().toLowerCase())
                .filter(s -> !s.isEmpty())
                .collect(Collectors.toSet());

        if (requiredSet.isEmpty()) {
            return 0.0;
        }

        long matchedCount = requiredSet.stream()
                .filter(candidateSet::contains)
                .count();

        double percentage = (matchedCount * 100.0) / requiredSet.size();
        return Math.round(percentage * 100.0) / 100.0;
    }
}