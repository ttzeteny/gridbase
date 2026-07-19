package com.example.backend.dto.request;

import jakarta.validation.Valid;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

import java.util.ArrayList;
import java.util.List;

@Data
public class LeagueScoringRequest {

    @Min(0)
    private Integer fastestLapBonus;

    @NotNull
    @Valid
    private List<AllocationItem> allocations = new ArrayList<>();

    @Data
    public static class AllocationItem {
        @NotNull
        @Min(1)
        private Integer position;

        @NotNull
        @Min(0)
        private Integer points;
    }
}
