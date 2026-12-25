package com.ats.applicant_tracking_system.service;

import com.ats.applicant_tracking_system.dto.JobRequest;
import com.ats.applicant_tracking_system.entity.Job;
import com.ats.applicant_tracking_system.entity.Role;
import com.ats.applicant_tracking_system.entity.User;
import com.ats.applicant_tracking_system.repository.JobRepository;
import com.ats.applicant_tracking_system.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class JobService {

    private final JobRepository jobRepository;
    private final UserRepository userRepository;

    public Job createJob(JobRequest request) {
        User recruiter = userRepository.findById(request.getPostedById())
                .orElseThrow(() -> new RuntimeException("User not found with ID: " + request.getPostedById()));

        if (recruiter.getRole() != Role.RECRUITER) {
            throw new RuntimeException("Only RECRUITER accounts can post jobs!");
        }

        Job job = new Job();
        job.setTitle(request.getTitle());
        job.setDescription(request.getDescription());
        job.setCompany(request.getCompany());
        job.setLocation(request.getLocation());
        job.setRequiredSkills(request.getRequiredSkills());
        job.setPostedBy(recruiter);
        job.setOpen(true);

        return jobRepository.save(job);
    }

    public List<Job> getAllOpenJobs() {
        return jobRepository.findByIsOpenTrue();
    }

    public List<Job> getJobsByRecruiter(Long recruiterId) {
        return jobRepository.findByPostedById(recruiterId);
    }
}