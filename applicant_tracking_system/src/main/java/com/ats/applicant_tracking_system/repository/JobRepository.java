package com.ats.applicant_tracking_system.repository;

import com.ats.applicant_tracking_system.entity.Job;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface JobRepository extends JpaRepository<Job, Long> {
    List<Job> findByIsOpenTrue();
    List<Job> findByPostedById(Long recruiterId);
}