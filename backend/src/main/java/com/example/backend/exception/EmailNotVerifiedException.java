package com.example.backend.exception;

public class EmailNotVerifiedException extends RuntimeException {
    public EmailNotVerifiedException() {
        super("Please verify your email before logging in. Check your inbox for the link.");
    }
}
