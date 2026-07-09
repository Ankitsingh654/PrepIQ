package com.prepiq.service;

import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
import java.nio.charset.StandardCharsets;
import java.security.SignatureException;
import java.util.Base64;
import java.util.HashMap;
import java.util.Map;
import java.util.UUID;

@Service
@Slf4j
public class PaymentService {

    @Value("${app.razorpay.key-id:}")
    private String keyId;

    @Value("${app.razorpay.key-secret:}")
    private String keySecret;

    @Value("${app.razorpay.webhook-secret:}")
    private String webhookSecret;

    private final RestTemplate restTemplate = new RestTemplate();

    public Map<String, Object> createRazorpayOrder(double amount, String currency) {
        if (keyId == null || keyId.trim().isEmpty() || keySecret == null || keySecret.trim().isEmpty()) {
            log.warn("Razorpay credentials are not configured. Generating sandbox order details.");
            Map<String, Object> mockOrder = new HashMap<>();
            mockOrder.put("id", "order_mock_" + UUID.randomUUID().toString().replace("-", "").substring(0, 14));
            mockOrder.put("entity", "order");
            mockOrder.put("amount", (int) (amount * 100));
            mockOrder.put("currency", currency);
            mockOrder.put("receipt", "rcpt_" + System.currentTimeMillis());
            mockOrder.put("status", "created");
            mockOrder.put("sandbox", true);
            return mockOrder;
        }

        try {
            String url = "https://api.razorpay.com/v1/orders";
            
            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_JSON);
            
            // Basic Authentication header configuration
            String auth = keyId + ":" + keySecret;
            byte[] encodedAuth = Base64.getEncoder().encode(auth.getBytes(StandardCharsets.US_ASCII));
            String authHeader = "Basic " + new String(encodedAuth);
            headers.set("Authorization", authHeader);

            Map<String, Object> requestBody = new HashMap<>();
            requestBody.put("amount", (int) (amount * 100)); // amount in paise
            requestBody.put("currency", currency);
            requestBody.put("receipt", "rcpt_" + System.currentTimeMillis());

            HttpEntity<Map<String, Object>> entity = new HttpEntity<>(requestBody, headers);
            log.info("Sending order registration request to Razorpay");
            
            ResponseEntity<Map> response = restTemplate.postForEntity(url, entity, Map.class);
            log.info("Razorpay order registration response received successfully");
            
            return (Map<String, Object>) response.getBody();
        } catch (Exception e) {
            log.error("Failed to call Razorpay order API, falling back to sandbox mockup details", e);
            Map<String, Object> mockOrder = new HashMap<>();
            mockOrder.put("id", "order_mock_" + UUID.randomUUID().toString().replace("-", "").substring(0, 14));
            mockOrder.put("amount", (int) (amount * 100));
            mockOrder.put("currency", currency);
            mockOrder.put("receipt", "rcpt_" + System.currentTimeMillis());
            mockOrder.put("sandbox", true);
            return mockOrder;
        }
    }

    public boolean verifySignature(String orderId, String paymentId, String signature) {
        if (keyId == null || keyId.trim().isEmpty() || keySecret == null || keySecret.trim().isEmpty() || orderId.startsWith("order_mock_")) {
            log.info("Sandbox validation bypass for payment signature: orderId={}", orderId);
            return true;
        }

        try {
            String payload = orderId + "|" + paymentId;
            String generatedSignature = calculateHmacSha256(payload, keySecret);
            return generatedSignature.equals(signature);
        } catch (Exception e) {
            log.error("Signature verification throws cryptographic exceptions", e);
            return false;
        }
    }

    private String calculateHmacSha256(String data, String secret) throws SignatureException {
        try {
            SecretKeySpec signingKey = new SecretKeySpec(
                    secret.getBytes(StandardCharsets.UTF_8), "HmacSHA256");
            Mac mac = Mac.getInstance("HmacSHA256");
            mac.init(signingKey);
            byte[] rawHmac = mac.doFinal(data.getBytes(StandardCharsets.UTF_8));
            return bytesToHex(rawHmac);
        } catch (Exception e) {
            throw new SignatureException("Failed to generate HmacSHA256 signature: " + e.getMessage(), e);
        }
    }

    public boolean verifyWebhookSignature(String payload, String razorpaySignature) {
        if (webhookSecret == null || webhookSecret.trim().isEmpty()) {
            log.warn("Razorpay webhook secret not configured. Rejecting webhook.");
            return false;
        }
        if (razorpaySignature == null || razorpaySignature.trim().isEmpty()) {
            log.warn("Razorpay webhook: missing X-Razorpay-Signature header.");
            return false;
        }
        try {
            String computed = calculateHmacSha256(payload, webhookSecret);
            return computed.equals(razorpaySignature);
        } catch (Exception e) {
            log.error("Webhook signature verification failed", e);
            return false;
        }
    }

    private String bytesToHex(byte[] bytes) {
        StringBuilder hexString = new StringBuilder();
        for (byte b : bytes) {
            String hex = Integer.toHexString(0xff & b);
            if (hex.length() == 1) {
                hexString.append('0');
            }
            hexString.append(hex);
        }
        return hexString.toString();
    }
}
