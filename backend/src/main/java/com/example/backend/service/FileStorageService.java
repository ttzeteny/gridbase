package com.example.backend.service;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.Set;
import java.util.UUID;

@Service
public class FileStorageService {

    private static final Set<String> ALLOWED_CONTENT_TYPES = Set.of(
            "image/jpeg", "image/png", "image/webp", "image/gif"
    );

    private final Path rootLocation;

    public FileStorageService(@Value("${app.upload-dir:uploads}") String uploadDir) {
        this.rootLocation = Paths.get(uploadDir).toAbsolutePath().normalize();
        try {
            Files.createDirectories(rootLocation.resolve("avatars"));
            Files.createDirectories(rootLocation.resolve("leagues"));
        } catch (IOException e) {
            throw new IllegalStateException("Could not create upload directories", e);
        }
    }

    public String storeAvatar(MultipartFile file) {
        return store(file, "avatars");
    }

    public String storeLeagueImage(MultipartFile file) {
        return store(file, "leagues");
    }

    private String store(MultipartFile file, String folder) {
        if (file == null || file.isEmpty()) {
            throw new IllegalArgumentException("File is required");
        }
        String contentType = file.getContentType();
        if (contentType == null || !ALLOWED_CONTENT_TYPES.contains(contentType)) {
            throw new IllegalArgumentException("Only JPEG, PNG, WEBP, or GIF images are allowed");
        }

        String extension = switch (contentType) {
            case "image/png" -> ".png";
            case "image/webp" -> ".webp";
            case "image/gif" -> ".gif";
            default -> ".jpg";
        };

        String filename = UUID.randomUUID() + extension;
        Path destination = rootLocation.resolve(folder).resolve(filename);

        try {
            Files.copy(file.getInputStream(), destination);
        } catch (IOException e) {
            throw new IllegalStateException("Failed to store file", e);
        }

        return "/uploads/" + folder + "/" + filename;
    }

    public void deleteIfExists(String url) {
        if (url == null || url.isBlank() || !url.startsWith("/uploads/")) {
            return;
        }
        Path file = rootLocation.resolve(url.substring("/uploads/".length())).normalize();
        if (!file.startsWith(rootLocation)) {
            return;
        }
        try {
            Files.deleteIfExists(file);
        } catch (IOException ignored) {
            // Best-effort cleanup; DB clear is the source of truth
        }
    }

    public Path getRootLocation() {
        return rootLocation;
    }
}
