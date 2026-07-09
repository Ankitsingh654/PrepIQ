package com.prepiq.service;

import jakarta.mail.internet.MimeMessage;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.stereotype.Service;

@Service
@Slf4j
public class EmailService {

    @Autowired(required = false)
    private JavaMailSender mailSender;

    @Value("${app.mail.from:noreply@prepiq.in}")
    private String fromAddress;

    @Value("${app.name:PrepIQ}")
    private String appName;

    // ─────────────────────────────────────────────────
    //  Plain-text email (backward compat — used by forgotPassword)
    // ─────────────────────────────────────────────────
    public void sendEmail(String to, String subject, String body) {
        if (mailSender == null) {
            logFallback(to, subject, body);
            return;
        }
        try {
            SimpleMailMessage message = new SimpleMailMessage();
            message.setTo(to);
            message.setSubject(subject);
            message.setText(body);
            message.setFrom(fromAddress);
            mailSender.send(message);
            log.info("Plain-text email dispatched to: {}", to);
        } catch (Exception e) {
            log.error("Failed to send email to {}: {}", to, e.getMessage());
            logFallback(to, subject, body);
        }
    }

    // ─────────────────────────────────────────────────
    //  HTML email (used by verification & welcome flows)
    // ─────────────────────────────────────────────────
    public void sendHtmlEmail(String to, String subject, String htmlBody) {
        if (mailSender == null) {
            logFallback(to, subject, htmlBody);
            return;
        }
        try {
            MimeMessage message = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");
            helper.setTo(to);
            helper.setSubject(subject);
            helper.setFrom(fromAddress);
            helper.setText(htmlBody, true);
            mailSender.send(message);
            log.info("HTML email dispatched to: {}", to);
        } catch (Exception e) {
            log.error("Failed to send HTML email to {}: {}", to, e.getMessage());
            logFallback(to, subject, htmlBody);
        }
    }

    // ─────────────────────────────────────────────────
    //  Email Verification Email
    // ─────────────────────────────────────────────────
    public void sendVerificationEmail(String to, String fullName, String verifyLink) {
        String subject = appName + " — Please Verify Your Email Address";
        String html = buildEmailTemplate(
            "Verify Your Email Address",
            "Hi " + escapeHtml(fullName) + ",",
            "Welcome to " + appName + "! To activate your account and start practising, please verify your email address by clicking the button below.",
            "Verify Email Address",
            verifyLink,
            "This link expires in <strong>24 hours</strong>. If you did not create an account, you can safely ignore this email.",
            "#4F46E5"
        );
        sendHtmlEmail(to, subject, html);
        log.info("Verification email sent to: {}", to);
    }

    // ─────────────────────────────────────────────────
    //  Welcome Email (sent immediately after registration)
    // ─────────────────────────────────────────────────
    public void sendWelcomeEmail(String to, String fullName, String dashboardLink) {
        String subject = "Welcome to " + appName + " 🎓 — Start Your Exam Prep Journey";
        String html = buildEmailTemplate(
            "Welcome to " + appName + "!",
            "Hi " + escapeHtml(fullName) + " 👋",
            "Your account has been created successfully. " + appName + " helps you prepare for government exams like SSC, Banking, UPSC, and Railway with AI-powered quizzes, personalised analytics, and competitive leaderboards.",
            "Go to Dashboard",
            dashboardLink,
            "Need help? Contact us at <a href=\"mailto:support@prepiq.in\" style=\"color:#4F46E5;\">support@prepiq.in</a> — we typically respond within 24 hours.",
            "#059669"
        );
        sendHtmlEmail(to, subject, html);
        log.info("Welcome email sent to: {}", to);
    }

    // ─────────────────────────────────────────────────
    //  Password Reset Email (HTML upgrade of existing plain-text)
    // ─────────────────────────────────────────────────
    public void sendPasswordResetEmail(String to, String fullName, String resetLink) {
        String subject = appName + " — Password Reset Request";
        String html = buildEmailTemplate(
            "Reset Your Password",
            "Hi " + escapeHtml(fullName) + ",",
            "We received a request to reset your " + appName + " account password. Click the button below to set a new password.",
            "Reset Password",
            resetLink,
            "This link expires in <strong>30 minutes</strong>. If you did not request a password reset, please ignore this email — your account remains secure.",
            "#DC2626"
        );
        sendHtmlEmail(to, subject, html);
        log.info("Password reset email sent to: {}", to);
    }

    // ─────────────────────────────────────────────────
    //  Shared HTML template builder
    // ─────────────────────────────────────────────────
    private String buildEmailTemplate(String heading, String greeting, String body,
                                       String btnLabel, String btnUrl,
                                       String footerNote, String accentColor) {
        return "<!DOCTYPE html>" +
            "<html lang=\"en\"><head><meta charset=\"UTF-8\"/>" +
            "<meta name=\"viewport\" content=\"width=device-width,initial-scale=1\"/>" +
            "<title>" + escapeHtml(heading) + "</title></head>" +
            "<body style=\"margin:0;padding:0;background:#F1F5F9;font-family:'Segoe UI',Arial,sans-serif;\">" +
            "<table width=\"100%\" cellpadding=\"0\" cellspacing=\"0\" style=\"background:#F1F5F9;padding:40px 0;\">" +
            "<tr><td align=\"center\">" +
            "<table width=\"600\" cellpadding=\"0\" cellspacing=\"0\" style=\"background:#ffffff;border-radius:12px;overflow:hidden;box-shadow:0 4px 24px rgba(0,0,0,0.08);\">" +
            // Header bar
            "<tr><td style=\"background:" + accentColor + ";padding:28px 40px;\">" +
            "<h1 style=\"margin:0;color:#ffffff;font-size:24px;font-weight:700;letter-spacing:-0.5px;\">" +
            "🎓 " + escapeHtml(appName) + "</h1>" +
            "</td></tr>" +
            // Body
            "<tr><td style=\"padding:40px;\">" +
            "<h2 style=\"margin:0 0 8px;color:#1E293B;font-size:22px;font-weight:700;\">" + escapeHtml(heading) + "</h2>" +
            "<p style=\"margin:0 0 20px;color:#475569;font-size:15px;\">" + escapeHtml(greeting) + "</p>" +
            "<p style=\"margin:0 0 32px;color:#334155;font-size:15px;line-height:1.7;\">" + body + "</p>" +
            "<a href=\"" + btnUrl + "\" " +
            "style=\"display:inline-block;background:" + accentColor + ";color:#ffffff;text-decoration:none;" +
            "padding:14px 32px;border-radius:8px;font-size:15px;font-weight:600;letter-spacing:0.3px;\">" +
            escapeHtml(btnLabel) + "</a>" +
            "<p style=\"margin:32px 0 0;color:#64748B;font-size:13px;\">" +
            "Or copy this link: <a href=\"" + btnUrl + "\" style=\"color:" + accentColor + ";word-break:break-all;\">" + btnUrl + "</a></p>" +
            "</td></tr>" +
            // Footer
            "<tr><td style=\"background:#F8FAFC;padding:24px 40px;border-top:1px solid #E2E8F0;\">" +
            "<p style=\"margin:0;color:#94A3B8;font-size:13px;line-height:1.6;\">" + footerNote + "</p>" +
            "<p style=\"margin:12px 0 0;color:#CBD5E1;font-size:12px;\">© 2025 " + escapeHtml(appName) +
            " · <a href=\"mailto:support@prepiq.in\" style=\"color:#94A3B8;\">support@prepiq.in</a></p>" +
            "</td></tr>" +
            "</table></td></tr></table></body></html>";
    }

    private String escapeHtml(String input) {
        if (input == null) return "";
        return input.replace("&", "&amp;")
                    .replace("<", "&lt;")
                    .replace(">", "&gt;")
                    .replace("\"", "&quot;");
    }

    private void logFallback(String to, String subject, String body) {
        log.warn("─────────────────────────────────────────────");
        log.warn("SMTP NOT CONFIGURED — Mock email logged only");
        log.warn("To      : {}", to);
        log.warn("Subject : {}", subject);
        log.warn("Body    : {}", body);
        log.warn("─────────────────────────────────────────────");
    }
}
