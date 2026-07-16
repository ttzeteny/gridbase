package com.example.backend.service;

import com.example.backend.dto.request.UserRegisterRequest;
import com.example.backend.exception.EmailAlreadyInUseException;
import com.example.backend.repository.UserRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class UserServiceTest {

    @Mock
    private UserRepository userRepository;

    @Mock
    private PasswordEncoder passwordEncoder;

    @InjectMocks
    private UserService userService;

    @Test
    void createUserThrowsWhenEmailExists() {
        UserRegisterRequest request = new UserRegisterRequest();
        request.setUsername("newuser");
        request.setEmail("existing@gridbase.com");
        request.setPassword("password123");

        when(userRepository.findByEmail("existing@gridbase.com")).thenReturn(Optional.of(new com.example.backend.model.User()));

        assertThrows(EmailAlreadyInUseException.class, () -> userService.createUser(request));
    }
}
