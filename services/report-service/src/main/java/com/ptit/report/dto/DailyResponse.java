package com.ptit.report.dto;

import lombok.*;

import java.math.BigDecimal;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class DailyResponse {
    private String date;
    private BigDecimal income;
    private BigDecimal expense;
}
