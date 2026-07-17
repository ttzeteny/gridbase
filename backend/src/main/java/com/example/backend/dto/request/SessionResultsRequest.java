package com.example.backend.dto.request;

import jakarta.validation.Valid;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

import java.util.List;

@Data
public class SessionResultsRequest {

    @NotEmpty(message = "At least one result entry is required")
    @Valid
    private List<ResultEntryItem> entries;

    @Data
    public static class ResultEntryItem {
        @NotNull
        private Long leagueMemberId;

        @NotNull
        @Min(1)
        private Integer position;

        private String fastestLap;

        private String interval;
    }
}
