package com.sharehope.dashboard;

import com.sharehope.donation.repository.DonationRepository;
import com.sharehope.event.model.EventRegistration;
import com.sharehope.event.repository.EventRegistrationRepository;
import com.sharehope.newsletter.repository.NewsletterSubscriberRepository;
import com.sharehope.submission.repository.PublicSubmissionRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;
import org.springframework.transaction.annotation.Transactional;
import java.time.OffsetDateTime;
import java.util.*;

@RestController
@RequestMapping("/api/admin/dashboard")
@RequiredArgsConstructor
public class AdminDashboardController {
    private final DonationRepository donations;
    private final PublicSubmissionRepository submissions;
    private final NewsletterSubscriberRepository subscribers;
    private final EventRegistrationRepository registrations;

    @GetMapping
    @Transactional(readOnly = true)
    public DashboardResponse dashboard(@RequestParam(defaultValue = "en") String locale) {
        String safeLocale = "fr".equalsIgnoreCase(locale) ? "fr" : "en";
        long donationTotalCents = donations.sumLiveSuccessfulAmountCents();
        long successfulDonations = donations.countByLiveModeTrueAndStatusIgnoreCase("Succeeded");
        long activeMonthlyDonors = donations.countActiveLiveMonthlySubscriptions();
        long newApplications = submissions.countByStatusIgnoreCase("NEW");
        var recent = registrations.findTop6ByEvent_StatusAndEvent_StartAtGreaterThanEqualOrderByCreatedAtDesc(
                        "PUBLISHED", OffsetDateTime.now()).stream()
                .map(registration -> RecentRegistration.from(registration, safeLocale)).toList();
        return new DashboardResponse(donationTotalCents, successfulDonations, activeMonthlyDonors,
                newApplications, subscribers.count(), registrations.countUpcomingVolunteers(OffsetDateTime.now()), recent,
                OffsetDateTime.now());
    }

    public record DashboardResponse(long donationTotalCents, long successfulDonations, long activeMonthlyDonors,
                                    long newApplications, long newsletterSubscribers, long upcomingVolunteers,
                                    List<RecentRegistration> recentRegistrations, OffsetDateTime generatedAt) {}
    public record RecentRegistration(UUID id, String fullName, String registrationType, String status,
                                     String eventTitle, OffsetDateTime createdAt) {
        @SuppressWarnings("unchecked")
        static RecentRegistration from(EventRegistration registration, String locale) {
            Object value = registration.getEvent().getTranslations().get(locale);
            if (!(value instanceof Map<?, ?>)) value = registration.getEvent().getTranslations().get("en");
            Map<String, Object> translation = value instanceof Map<?, ?> map ? (Map<String, Object>) map : Map.of();
            return new RecentRegistration(registration.getId(), registration.getFullName(), registration.getRegistrationType(),
                    registration.getStatus(), String.valueOf(translation.getOrDefault("title", registration.getEvent().getSlug())),
                    registration.getCreatedAt());
        }
    }
}
