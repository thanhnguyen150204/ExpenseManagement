package com.ptit.report.dto;

import lombok.*;

import java.math.BigDecimal;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class TrendResponse {
    private String month;
    private BigDecimal income;
    private BigDecimal expense;
}
