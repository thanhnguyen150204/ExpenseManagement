package com.ptit.report.controller;

import com.ptit.report.dto.*;
import com.ptit.report.service.ReportService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/reports")
@RequiredArgsConstructor
public class ReportController {

    private final ReportService reportService;

    /**
     * GET /reports/summary?month=3&year=2026
     */
    @GetMapping("/summary")
    public ResponseEntity<SummaryResponse> getSummary(
            @RequestParam(value = "month", required = false) Integer month,
            @RequestParam(value = "year", required = false) Integer year) {
        return ResponseEntity.ok(reportService.getSummary(month, year));
    }

    /**
     * GET /reports/by-category?start_date=2026-03-01&end_date=2026-03-31
     */
    @GetMapping("/by-category")
    public ResponseEntity<List<CategoryBreakdownResponse>> getByCategory(
            @RequestParam(value = "start_date", required = false) String startDate,
            @RequestParam(value = "end_date", required = false) String endDate) {
        return ResponseEntity.ok(reportService.getByCategory(startDate, endDate));
    }

    /**
     * GET /reports/trends?months=6
     */
    @GetMapping("/trends")
    public ResponseEntity<List<TrendResponse>> getTrends(
            @RequestParam(value = "months", required = false) Integer months) {
        return ResponseEntity.ok(reportService.getTrends(months));
    }

    /**
     * GET /reports/daily?month=3&year=2026
     */
    @GetMapping("/daily")
    public ResponseEntity<List<DailyResponse>> getDaily(
            @RequestParam(value = "month", required = false) Integer month,
            @RequestParam(value = "year", required = false) Integer year) {
        return ResponseEntity.ok(reportService.getDaily(month, year));
    }
}
