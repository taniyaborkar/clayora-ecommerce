package com.clayora.service;

import com.clayora.dto.response.OrderItemResponse;
import com.clayora.dto.response.OrderResponse;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;

import jakarta.mail.MessagingException;
import jakarta.mail.internet.MimeMessage;
import java.math.BigDecimal;
import java.time.format.DateTimeFormatter;

@Service
@RequiredArgsConstructor
@Slf4j
public class EmailService {

    private final JavaMailSender mailSender;

    @Value("${app.from-email}")
    private String fromEmail;

    @Value("${app.from-name}")
    private String fromName;

    @Value("${app.public-url}")
    private String publicUrl;

    @Async
    public void sendOrderConfirmationEmail(OrderResponse order) {
        String subject = "Your Clayora Order – " + order.getOrderNumber();
        String body = buildOrderConfirmationHtml(order);
        sendHtmlEmail(order.getCustomerEmail(), subject, body);
    }

    @Async
    public void sendPasswordResetEmail(String toEmail, String fullName, String resetLink) {
        String subject = "Reset your Clayora password";
        String body = buildPasswordResetHtml(fullName, resetLink);
        sendHtmlEmail(toEmail, subject, body);
    }

    private void sendHtmlEmail(String to, String subject, String htmlBody) {
        try {
            MimeMessage message = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");
            helper.setFrom(fromEmail, fromName);
            helper.setTo(to);
            helper.setSubject(subject);
            helper.setText(htmlBody, true);
            mailSender.send(message);
            log.debug("Email sent to: {}", to);
        } catch (MessagingException | java.io.UnsupportedEncodingException e) {
            log.error("Failed to send email to {}: {}", to, e.getMessage());
        }
    }

    private String buildOrderConfirmationHtml(OrderResponse order) {
        DateTimeFormatter fmt = DateTimeFormatter.ofPattern("MMMM d, yyyy");
        String orderDate = order.getCreatedAt() != null
                ? order.getCreatedAt().format(fmt) : "—";

        // Build items rows
        StringBuilder itemsHtml = new StringBuilder();
        boolean hasDownloads = false;
        for (OrderItemResponse item : order.getItems()) {
            String lineTotal = "$" + item.getLineTotal().setScale(2, java.math.RoundingMode.HALF_UP);
            String unitPrice = "$" + item.getUnitPrice().setScale(2, java.math.RoundingMode.HALF_UP);
            itemsHtml.append("""
                <tr>
                  <td style="padding:12px 0;border-bottom:1px solid #EDE9E4;color:#2E2E2E;font-size:14px;">
                    %s
                  </td>
                  <td style="padding:12px 8px;border-bottom:1px solid #EDE9E4;color:#5F5A55;font-size:14px;text-align:center;">
                    %d × %s
                  </td>
                  <td style="padding:12px 0;border-bottom:1px solid #EDE9E4;color:#2E2E2E;font-size:14px;text-align:right;font-weight:500;">
                    %s
                  </td>
                </tr>
                """.formatted(
                    escapeHtml(item.getProductName()),
                    item.getQuantity(),
                    unitPrice,
                    lineTotal));

            if (item.getDownloadToken() != null && !item.getDownloadToken().isExpired()) {
                hasDownloads = true;
                String downloadUrl = publicUrl + "/api/downloads/" + item.getDownloadToken().getToken();
                itemsHtml.append("""
                    <tr>
                      <td colspan="3" style="padding:4px 0 16px;">
                        <a href="%s"
                           style="display:inline-block;background:#C08A6A;color:#FAF8F5;text-decoration:none;
                                  font-size:13px;font-weight:500;padding:9px 24px;border-radius:999px;
                                  letter-spacing:0.4px;">
                          ⬇ Download %s
                        </a>
                      </td>
                    </tr>
                    """.formatted(downloadUrl, escapeHtml(item.getProductName())));
            }
        }

        // Totals rows
        String subtotalStr = "$" + order.getSubtotal().setScale(2, java.math.RoundingMode.HALF_UP);
        String totalStr    = "$" + order.getTotalAmount().setScale(2, java.math.RoundingMode.HALF_UP);

        String discountRow = "";
        if (order.getDiscountAmount() != null
                && order.getDiscountAmount().compareTo(BigDecimal.ZERO) > 0) {
            String discountStr = "-$" + order.getDiscountAmount().setScale(2, java.math.RoundingMode.HALF_UP);
            String couponLabel = order.getCouponCode() != null
                    ? "Discount (" + escapeHtml(order.getCouponCode()) + ")" : "Discount";
            discountRow = """
                <tr>
                  <td colspan="2" style="padding:6px 0;color:#5F5A55;font-size:14px;">%s</td>
                  <td style="padding:6px 0;color:#C08A6A;font-size:14px;text-align:right;">%s</td>
                </tr>
                """.formatted(couponLabel, discountStr);
        }

        String downloadNote = hasDownloads ? """
            <p style="color:#5F5A55;font-size:14px;line-height:1.7;margin:0 0 8px;">
              Your download links are included above next to each item.
              Links expire in <strong>7 days</strong> — save your files promptly.
            </p>
            """ : "";

        return """
            <!DOCTYPE html>
            <html lang="en">
            <head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1.0"></head>
            <body style="margin:0;padding:0;background:#FAF8F5;font-family:'Poppins',Arial,sans-serif;">
              <table width="100%%" cellpadding="0" cellspacing="0" style="background:#FAF8F5;padding:40px 0;">
                <tr>
                  <td align="center">
                    <table width="560" cellpadding="0" cellspacing="0"
                           style="background:#ffffff;border-radius:12px;overflow:hidden;
                                  box-shadow:0 2px 16px rgba(46,46,46,0.07);">
                      <!-- Header -->
                      <tr>
                        <td style="background:#C08A6A;padding:32px 40px;text-align:center;">
                          <h1 style="margin:0;font-size:28px;color:#FAF8F5;font-family:Georgia,serif;
                                     letter-spacing:2px;font-weight:400;">CLAYORA</h1>
                        </td>
                      </tr>
                      <!-- Body -->
                      <tr>
                        <td style="padding:40px;">
                          <h2 style="color:#2E2E2E;font-size:22px;margin:0 0 8px;font-family:Georgia,serif;">
                            Order Confirmed ✓
                          </h2>
                          <p style="color:#5F5A55;font-size:15px;line-height:1.7;margin:0 0 6px;">
                            Hi %s, thank you for your purchase!
                          </p>
                          <p style="color:#B8AFA3;font-size:13px;margin:0 0 32px;">
                            Order <strong style="color:#2E2E2E;">%s</strong> &nbsp;·&nbsp; %s
                          </p>

                          <!-- Items table -->
                          <table width="100%%" cellpadding="0" cellspacing="0"
                                 style="border-collapse:collapse;margin-bottom:24px;">
                            <thead>
                              <tr style="border-bottom:2px solid #C08A6A;">
                                <th style="padding:0 0 10px;text-align:left;color:#B8AFA3;font-size:12px;
                                           font-weight:500;letter-spacing:0.8px;text-transform:uppercase;">
                                  Product
                                </th>
                                <th style="padding:0 8px 10px;text-align:center;color:#B8AFA3;font-size:12px;
                                           font-weight:500;letter-spacing:0.8px;text-transform:uppercase;">
                                  Qty · Price
                                </th>
                                <th style="padding:0 0 10px;text-align:right;color:#B8AFA3;font-size:12px;
                                           font-weight:500;letter-spacing:0.8px;text-transform:uppercase;">
                                  Total
                                </th>
                              </tr>
                            </thead>
                            <tbody>
                              %s
                            </tbody>
                          </table>

                          <!-- Totals -->
                          <table width="100%%" cellpadding="0" cellspacing="0"
                                 style="border-collapse:collapse;margin-bottom:32px;">
                            <tr>
                              <td colspan="2" style="padding:6px 0;color:#5F5A55;font-size:14px;">Subtotal</td>
                              <td style="padding:6px 0;color:#2E2E2E;font-size:14px;text-align:right;">%s</td>
                            </tr>
                            %s
                            <tr style="border-top:2px solid #EDE9E4;">
                              <td colspan="2" style="padding:10px 0 0;color:#2E2E2E;font-size:16px;
                                                     font-weight:600;font-family:Georgia,serif;">
                                Total Paid
                              </td>
                              <td style="padding:10px 0 0;color:#C08A6A;font-size:16px;font-weight:600;
                                         text-align:right;font-family:Georgia,serif;">
                                %s
                              </td>
                            </tr>
                          </table>

                          %s

                          <p style="color:#B8AFA3;font-size:13px;line-height:1.6;margin:24px 0 0;text-align:center;">
                            Questions? Reply to this email or visit our support centre.
                          </p>
                        </td>
                      </tr>
                      <!-- Footer -->
                      <tr>
                        <td style="background:#F4F1EC;padding:20px 40px;text-align:center;">
                          <p style="color:#B8AFA3;font-size:12px;margin:0;">
                            &copy; 2026 Clayora. All rights reserved.
                          </p>
                        </td>
                      </tr>
                    </table>
                  </td>
                </tr>
              </table>
            </body>
            </html>
            """.formatted(
                escapeHtml(order.getCustomerName()),
                escapeHtml(order.getOrderNumber()),
                orderDate,
                itemsHtml,
                subtotalStr,
                discountRow,
                totalStr,
                downloadNote);
    }

    private static String escapeHtml(String s) {
        if (s == null) return "";
        return s.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;")
                .replace("\"", "&quot;").replace("'", "&#39;");
    }

    private String buildPasswordResetHtml(String fullName, String resetLink) {
        return """
            <!DOCTYPE html>
            <html lang="en">
            <head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1.0"></head>
            <body style="margin:0;padding:0;background:#FAF8F5;font-family:'Poppins',Arial,sans-serif;">
              <table width="100%%" cellpadding="0" cellspacing="0" style="background:#FAF8F5;padding:40px 0;">
                <tr>
                  <td align="center">
                    <table width="560" cellpadding="0" cellspacing="0"
                           style="background:#ffffff;border-radius:12px;overflow:hidden;box-shadow:0 2px 16px rgba(46,46,46,0.07);">
                      <tr>
                        <td style="background:#C08A6A;padding:32px 40px;text-align:center;">
                          <h1 style="margin:0;font-size:28px;color:#FAF8F5;font-family:Georgia,serif;
                                     letter-spacing:2px;font-weight:400;">CLAYORA</h1>
                        </td>
                      </tr>
                      <tr>
                        <td style="padding:40px;">
                          <h2 style="color:#2E2E2E;font-size:22px;margin:0 0 16px;font-family:Georgia,serif;">
                            Password Reset Request
                          </h2>
                          <p style="color:#5F5A55;font-size:15px;line-height:1.7;margin:0 0 24px;">
                            Hello %s,
                          </p>
                          <p style="color:#5F5A55;font-size:15px;line-height:1.7;margin:0 0 32px;">
                            We received a request to reset your Clayora account password.
                            Click the button below to set a new password. This link expires in 30 minutes.
                          </p>
                          <table cellpadding="0" cellspacing="0" width="100%%">
                            <tr>
                              <td align="center">
                                <a href="%s"
                                   style="display:inline-block;background:#C08A6A;color:#FAF8F5;
                                          text-decoration:none;font-size:15px;font-weight:500;
                                          padding:14px 36px;border-radius:999px;letter-spacing:0.5px;">
                                  Reset Password
                                </a>
                              </td>
                            </tr>
                          </table>
                          <p style="color:#B8AFA3;font-size:13px;line-height:1.6;margin:32px 0 0;text-align:center;">
                            If you didn't request this, you can safely ignore this email.
                            <br>Your password will remain unchanged.
                          </p>
                        </td>
                      </tr>
                      <tr>
                        <td style="background:#F4F1EC;padding:20px 40px;text-align:center;">
                          <p style="color:#B8AFA3;font-size:12px;margin:0;">
                            &copy; 2026 Clayora. All rights reserved.
                          </p>
                        </td>
                      </tr>
                    </table>
                  </td>
                </tr>
              </table>
            </body>
            </html>
            """.formatted(fullName, resetLink);
    }
}
