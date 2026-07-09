package com.prepiq.service;

import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

@Service
@Slf4j
public class SmsService {

    @Value("${app.msg91.authkey:}")
    private String authKey;

    @Value("${app.msg91.template-id:}")
    private String templateId;

    private final RestTemplate restTemplate = new RestTemplate();

    public boolean sendOtp(String mobile, String otp) {
        if (authKey == null || authKey.trim().isEmpty()) {
            log.info("---------------------------------------------------------");
            log.info("MSG91 NOT CONFIGURED: OTP for mobile [{}] is [{}]", mobile, otp);
            log.info("---------------------------------------------------------");
            return true;
        }

        try {
            // MSG91 OTP API URL structure
            // GET https://control.msg91.com/api/v5/otp?template_id=TEMPLATE_ID&mobile=MOBILE&authkey=AUTHKEY&otp=OTP
            String url = String.format(
                    "https://control.msg91.com/api/v5/otp?template_id=%s&mobile=%s&authkey=%s&otp=%s",
                    templateId, mobile, authKey, otp
            );

            log.info("Dispatching OTP request to MSG91 for mobile: {}", mobile);
            ResponseEntity<String> response = restTemplate.getForEntity(url, String.class);
            log.info("MSG91 service response: {}", response.getBody());
            
            return response.getStatusCode().is2xxSuccessful();
        } catch (Exception e) {
            log.error("Failed to send OTP via MSG91 for mobile " + mobile + ", using logs fallback", e);
            log.info("FALLBACK OTP LOG: Mobile [{}] -> OTP [{}]", mobile, otp);
            return false;
        }
    }
}
