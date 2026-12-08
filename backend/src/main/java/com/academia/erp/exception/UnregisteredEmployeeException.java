package com.academia.erp.exception;

public class UnregisteredEmployeeException extends RuntimeException {
    public UnregisteredEmployeeException() {
        super("Access denied: Google account is not registered as an ERP Employee.");
    }
}
