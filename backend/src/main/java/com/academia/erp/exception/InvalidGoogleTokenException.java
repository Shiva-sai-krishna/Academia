package com.academia.erp.exception;

public class InvalidGoogleTokenException extends RuntimeException {
    public InvalidGoogleTokenException() {
        super("The Google credential token is invalid or expired.");
    }
}
