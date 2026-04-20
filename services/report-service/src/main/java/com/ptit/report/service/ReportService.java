package com.ptit.report.service;

import com.ptit.report.dto.*;

import java.util.List;

public interface ReportService {
    SummaryResponse getSummary(Integer month, Integer year);
    List<CategoryBreakdownResponse> getByCategory(String startDate, String endDate);
    List<TrendResponse> getTrends(Integer months);
    List<DailyResponse> getDaily(Integer month, Integer year);
}
