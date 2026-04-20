package com.ptit.budget.client;

import com.ptit.budget.dto.client.BalanceData;
import com.ptit.budget.dto.client.BaseResponse;
import com.ptit.budget.dto.client.CategoryData;
import com.ptit.budget.model.Budget;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.ParameterizedTypeReference;
import org.springframework.http.HttpMethod;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;
import org.springframework.web.util.UriComponentsBuilder;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.web.context.request.RequestContextHolder;
import org.springframework.web.context.request.ServletRequestAttributes;
import jakarta.servlet.http.HttpServletRequest;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.YearMonth;
import java.time.format.DateTimeFormatter;
import java.util.UUID;

@Service
@RequiredArgsConstructor
@Slf4j
public class RestTemplateTransactionClient implements TransactionClient {

    private final RestTemplate restTemplate;

    @Value("${app.transaction-service-url}")
    private String transactionServiceUrl;

    @Override
    public BigDecimal getTotalSpent(UUID userId, UUID categoryId, Budget.Period period) {
        LocalDate startDate = null;
        LocalDate endDate = null;
        LocalDate now = LocalDate.now();

        if (period != null) {
            switch (period) {
                case monthly:
                    YearMonth ym = YearMonth.from(now);
                    startDate = ym.atDay(1);
                    endDate = ym.atEndOfMonth();
                    break;
                case yearly:
                    startDate = now.withDayOfYear(1);
                    endDate = now.withDayOfYear(now.lengthOfYear());
                    break;
                case weekly:
                    int currentDayOfWeek = now.getDayOfWeek().getValue();
                    startDate = now.minusDays(currentDayOfWeek - 1);
                    endDate = startDate.plusDays(6);
                    break;
            }
        }

        UriComponentsBuilder builder = UriComponentsBuilder.fromHttpUrl(transactionServiceUrl + "/transactions/balance")
                .queryParam("user_id", userId.toString());

        if (categoryId != null) {
            builder.queryParam("category_id", categoryId.toString());
        }

        if (startDate != null && endDate != null) {
            DateTimeFormatter formatter = DateTimeFormatter.ofPattern("yyyy-MM-dd");
            builder.queryParam("start_date", startDate.format(formatter))
                   .queryParam("end_date", endDate.format(formatter));
        }

        String url = builder.toUriString();
        log.info("Calling Transaction Service: {}", url);

        try {
            HttpHeaders headers = new HttpHeaders();
            ServletRequestAttributes attributes = (ServletRequestAttributes) RequestContextHolder.getRequestAttributes();
            if (attributes != null) {
                HttpServletRequest request = attributes.getRequest();
                String authHeader = request.getHeader(HttpHeaders.AUTHORIZATION);
                if (authHeader != null) {
                    headers.set(HttpHeaders.AUTHORIZATION, authHeader);
                }
            }
            HttpEntity<?> entity = new HttpEntity<>(headers);

            ParameterizedTypeReference<BaseResponse<BalanceData>> responseType = new ParameterizedTypeReference<>() {};
            ResponseEntity<BaseResponse<BalanceData>> response = restTemplate.exchange(url, HttpMethod.GET, entity, responseType);

            if (response.getStatusCode().is2xxSuccessful() && response.getBody() != null && response.getBody().isSuccess()) {
                BalanceData data = response.getBody().getData();
                if (data != null && data.getExpense() != null) {
                    return data.getExpense();
                }
            }
        } catch (Exception e) {
            log.error("Error calling transaction-service to get balance for category {}", categoryId, e);
        }

        return BigDecimal.ZERO;
    }

    @Override
    public String getCategoryName(UUID categoryId) {
        if (categoryId == null) {
            return "Tổng Ngân Sách";
        }

        String url = transactionServiceUrl + "/categories/" + categoryId.toString();
        log.info("Calling Transaction Service to get category name: {}", url);

        try {
            HttpHeaders headers = new HttpHeaders();
            ServletRequestAttributes attributes = (ServletRequestAttributes) RequestContextHolder.getRequestAttributes();
            if (attributes != null) {
                HttpServletRequest request = attributes.getRequest();
                String authHeader = request.getHeader(HttpHeaders.AUTHORIZATION);
                if (authHeader != null) {
                    headers.set(HttpHeaders.AUTHORIZATION, authHeader);
                }
            }
            HttpEntity<?> entity = new HttpEntity<>(headers);

            ParameterizedTypeReference<BaseResponse<CategoryData>> responseType = new ParameterizedTypeReference<>() {};
            ResponseEntity<BaseResponse<CategoryData>> response = restTemplate.exchange(url, HttpMethod.GET, entity, responseType);

            if (response.getStatusCode().is2xxSuccessful() && response.getBody() != null && response.getBody().isSuccess()) {
                CategoryData data = response.getBody().getData();
                if (data != null && data.getName() != null) {
                    return data.getName();
                }
            }
        } catch (Exception e) {
            log.error("Error calling transaction-service to get name for category {}", categoryId, e);
        }

        return "Danh mục không xác định";
    }
}
