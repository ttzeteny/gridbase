package com.example.backend.dto.request;

import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.Data;

@Data
public class MemberDriverUpdateRequest {
    @JsonProperty("isDriver")
    private boolean isDriver;
}
