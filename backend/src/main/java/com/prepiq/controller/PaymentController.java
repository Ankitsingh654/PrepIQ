package com.prepiq.controller;

import com.prepiq.entity.SubscriptionPlan;
import com.prepiq.entity.User;
import com.prepiq.entity.UserSubscription;
import com.prepiq.exception.BadRequestException;
import com.prepiq.exception.ResourceNotFoundException;
import com.prepiq.repository.SubscriptionPlanRepository;
import com.prepiq.repository.UserRepository;
import com.prepiq.repository.UserSubscriptionRepository;
import com.prepiq.service.EmailService;
import com.prepiq.service.PaymentService;
import com.fasterxml.jackson.databind.ObjectMapper;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.Data;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/payments")
@RequiredArgsConstructor
@Slf4j
@Tag(name = "Monetization & Subscriptions", description = "Endpoints for buying plans, pricing registries, and verifying payments")
public class PaymentController {

    private final SubscriptionPlanRepository planRepository;
    private final UserSubscriptionRepository userSubscriptionRepository;
    private final UserRepository userRepository;
    private final PaymentService paymentService;
    private final EmailService emailService;

    @GetMapping("/plans")
    @Operation(summary = "Get list of available subscription plans")
    public ResponseEntity<List<SubscriptionPlan>> getPlans() {
        return ResponseEntity.ok(planRepository.findAll());
    }

    @GetMapping("/status")
    @Operation(summary = "Check user active subscription state")
    public ResponseEntity<Map<String, Object>> getSubscriptionStatus() {
        String username = SecurityContextHolder.getContext().getAuthentication().getName();
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        List<UserSubscription> active = userSubscriptionRepository.findActiveSubscriptions(user.getId(), LocalDateTime.now());
        
        Map<String, Object> result = new HashMap<>();
        result.put("isPremium", !active.isEmpty());
        if (!active.isEmpty()) {
            UserSubscription current = active.get(0);
            result.put("planName", current.getPlan().getName());
            result.put("expiryDate", current.getExpiryDate().toString());
        } else {
            result.put("planName", "Free Plan");
            result.put("expiryDate", null);
        }
        return ResponseEntity.ok(result);
    }

    @PostMapping("/create-order")
    @Operation(summary = "Register payment order with Razorpay")
    public ResponseEntity<Map<String, Object>> createOrder(@RequestBody OrderRequest request) {
        SubscriptionPlan plan = planRepository.findById(request.getPlanId())
                .orElseThrow(() -> new ResourceNotFoundException("Plan option not found"));

        Map<String, Object> orderDetails = paymentService.createRazorpayOrder(plan.getPrice(), "INR");
        return ResponseEntity.ok(orderDetails);
    }

    @PostMapping("/verify-payment")
    @Operation(summary = "Verify signature and unlock premium access permissions")
    public ResponseEntity<Map<String, Object>> verifyPayment(@RequestBody PaymentVerificationRequest request) {
        boolean valid = paymentService.verifySignature(
                request.getOrderId(),
                request.getPaymentId(),
                request.getSignature()
        );

        if (!valid) {
            throw new BadRequestException("Invalid payment signature verification failed");
        }

        String username = SecurityContextHolder.getContext().getAuthentication().getName();
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        SubscriptionPlan plan = planRepository.findById(request.getPlanId())
                .orElseThrow(() -> new ResourceNotFoundException("Subscription plan not found"));

        // Save active subscription details to database
        LocalDateTime now = LocalDateTime.now();
        UserSubscription subscription = UserSubscription.builder()
                .user(user)
                .plan(plan)
                .startDate(now)
                .expiryDate(now.plusDays(plan.getDurationDays()))
                .status("ACTIVE")
                .razorpayOrderId(request.getOrderId())
                .razorpayPaymentId(request.getPaymentId())
                .build();

        userSubscriptionRepository.save(subscription);

        // Dispatch confirmation email receipt
        String mailBody = String.format(
                "Dear %s,\n\nThank you for purchasing the %s plan. Your payment (ID: %s) has been successfully verified.\n\n" +
                "Your subscription is active from %s to %s.\n\nYou have now unlocked unlimited mock tests, premium diagnostics, and full AI Coach analysis!\n\n" +
                "Best regards,\nTeam PrepIQ",
                user.getFullName(), plan.getName(), request.getPaymentId(),
                subscription.getStartDate().toLocalDate(), subscription.getExpiryDate().toLocalDate()
        );
        emailService.sendEmail(user.getEmail(), "Subscription Activated: " + plan.getName(), mailBody);

        Map<String, Object> response = new HashMap<>();
        response.put("success", true);
        response.put("planName", plan.getName());
        response.put("expiryDate", subscription.getExpiryDate().toString());
        return ResponseEntity.ok(response);
    }

    @PostMapping("/webhook")
    @Operation(summary = "Razorpay async payment event webhook — must be registered in Razorpay Dashboard")
    public ResponseEntity<String> handleWebhook(
            @RequestBody String payload,
            @RequestHeader(value = "X-Razorpay-Signature", required = false) String signature
    ) {
        if (!paymentService.verifyWebhookSignature(payload, signature)) {
            log.warn("Razorpay webhook rejected: invalid or missing signature");
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body("Invalid signature");
        }

        try {
            ObjectMapper mapper = new ObjectMapper();
            @SuppressWarnings("unchecked")
            Map<String, Object> event = mapper.readValue(payload, Map.class);
            String eventType = (String) event.get("event");
            log.info("Razorpay webhook event received: {}", eventType);

            if ("payment.captured".equals(eventType)) {
                @SuppressWarnings("unchecked")
                Map<String, Object> paymentPayload = (Map<String, Object>)
                        ((Map<String, Object>) event.get("payload")).get("payment");
                @SuppressWarnings("unchecked")
                Map<String, Object> paymentEntity = (Map<String, Object>) paymentPayload.get("entity");

                String orderId = (String) paymentEntity.get("order_id");
                String paymentId = (String) paymentEntity.get("id");
                log.info("Webhook payment.captured: orderId={}, paymentId={}", orderId, paymentId);

                // Activate subscription if still PENDING (handles browser-close edge case)
                userSubscriptionRepository.findAll().stream()
                        .filter(s -> orderId.equals(s.getRazorpayOrderId()) && "PENDING".equals(s.getStatus()))
                        .findFirst()
                        .ifPresent(s -> {
                            s.setStatus("ACTIVE");
                            s.setRazorpayPaymentId(paymentId);
                            userSubscriptionRepository.save(s);
                            log.info("Webhook: activated subscription id={} for orderId={}", s.getId(), orderId);
                        });
            }

            return ResponseEntity.ok("Webhook processed");
        } catch (Exception e) {
            log.error("Failed to process Razorpay webhook payload", e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body("Processing error");
        }
    }

    @Data
    public static class OrderRequest {
        private Long planId;
    }

    @Data
    public static class PaymentVerificationRequest {
        private Long planId;
        private String orderId;
        private String paymentId;
        private String signature;
    }
}
