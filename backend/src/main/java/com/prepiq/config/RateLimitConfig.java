package com.prepiq.config;

import io.github.bucket4j.Bandwidth;
import io.github.bucket4j.Bucket;
import io.github.bucket4j.Refill;
import org.springframework.stereotype.Component;

import java.time.Duration;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

/**
 * In-memory rate limiter using Bucket4j.
 * Each unique IP gets its own bucket per endpoint category.
 * Buckets are created on first request and held in-memory.
 *
 * Limits:
 *  - Login: 10 attempts per 5 minutes per IP
 *  - OTP Send: 3 requests per 10 minutes per IP
 *  - Forgot Password: 3 requests per 10 minutes per IP
 */
@Component
public class RateLimitConfig {

    private final Map<String, Bucket> loginBuckets = new ConcurrentHashMap<>();
    private final Map<String, Bucket> otpBuckets = new ConcurrentHashMap<>();
    private final Map<String, Bucket> forgotPasswordBuckets = new ConcurrentHashMap<>();

    public Bucket resolveLoginBucket(String ip) {
        return loginBuckets.computeIfAbsent(ip, k -> newLoginBucket());
    }

    public Bucket resolveOtpBucket(String ip) {
        return otpBuckets.computeIfAbsent(ip, k -> newOtpBucket());
    }

    public Bucket resolveForgotPasswordBucket(String ip) {
        return forgotPasswordBuckets.computeIfAbsent(ip, k -> newForgotPasswordBucket());
    }

    /** 10 login attempts per 5-minute window per IP */
    private Bucket newLoginBucket() {
        Bandwidth limit = Bandwidth.classic(10, Refill.intervally(10, Duration.ofMinutes(5)));
        return Bucket.builder().addLimit(limit).build();
    }

    /** 3 OTP sends per 10-minute window per IP */
    private Bucket newOtpBucket() {
        Bandwidth limit = Bandwidth.classic(3, Refill.intervally(3, Duration.ofMinutes(10)));
        return Bucket.builder().addLimit(limit).build();
    }

    /** 3 forgot-password requests per 10-minute window per IP */
    private Bucket newForgotPasswordBucket() {
        Bandwidth limit = Bandwidth.classic(3, Refill.intervally(3, Duration.ofMinutes(10)));
        return Bucket.builder().addLimit(limit).build();
    }
}
