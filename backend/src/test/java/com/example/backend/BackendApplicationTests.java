package com.example.backend;

import org.junit.jupiter.api.Test;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.TestPropertySource;

@SpringBootTest
@TestPropertySource(properties = {
        "jwt.secret=gridbase-test-jwt-secret-key-min-32-chars!!",
        "jwt.expiration-ms=86400000"
})
class BackendApplicationTests {

    @Test
    void contextLoads() {
    }
}
