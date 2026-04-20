package com.ptit.report.dto;

import lombok.*;

import java.math.BigDecimal;
import java.time.LocalDate;

/**
 * DTO đại diện cho 1 transaction nhận từ Transaction Service.
 * Khớp với format response của transaction-service.
 */
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class TransactionDTO {
    private String id;
    private String userId;
    private BigDecimal amount;
    private String type; // "income" or "expense"
    private String categoryId;
    private String categoryName;
    private LocalDate transactionDate;
    private String note;
}
