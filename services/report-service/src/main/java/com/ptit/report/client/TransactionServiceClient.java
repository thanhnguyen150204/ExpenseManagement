package com.ptit.report.client;

import com.ptit.report.dto.TransactionDTO;

import java.time.LocalDate;
import java.util.List;

/**
 * Interface giao tiếp với Transaction Service.
 * Sau này sẽ thay bằng RestTemplate/WebClient gọi API thật.
 */
public interface TransactionServiceClient {

    /**
     * Lấy danh sách transactions theo user, khoảng thời gian
     */
    List<TransactionDTO> getTransactions(String userId, LocalDate startDate, LocalDate endDate);

    /**
     * Lấy tất cả transactions trong 1 khoảng thời gian (không phân biệt user)
     */
    List<TransactionDTO> getAllTransactions(LocalDate startDate, LocalDate endDate);
}
