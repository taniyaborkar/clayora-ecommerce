package com.clayora.service;

import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.util.UUID;

@Service
@Slf4j
public class FileStorageService {

    private final Path uploadRoot;
    private final String publicUrl;

    public FileStorageService(
            @Value("${app.upload-dir}") String uploadDir,
            @Value("${app.public-url}") String publicUrl) throws IOException {
        this.publicUrl = publicUrl;
        this.uploadRoot = Paths.get(uploadDir).toAbsolutePath().normalize();
        Files.createDirectories(this.uploadRoot.resolve("images"));
        Files.createDirectories(this.uploadRoot.resolve("digital"));
    }

    // Store a product gallery/thumbnail image — publicly accessible
    public String storeImage(MultipartFile file) {
        return store(file, "images");
    }

    // Store a secure digital download file — NOT publicly accessible via URL
    public String storeDigitalFile(MultipartFile file) {
        return store(file, "digital");
    }

    private String store(MultipartFile file, String subDir) {
        if (file == null || file.isEmpty()) return null;

        String originalFilename = file.getOriginalFilename();
        String ext = "";
        if (originalFilename != null && originalFilename.contains(".")) {
            ext = originalFilename.substring(originalFilename.lastIndexOf('.'));
        }
        String storedFilename = UUID.randomUUID() + ext;

        try {
            Path target = uploadRoot.resolve(subDir).resolve(storedFilename);
            Files.copy(file.getInputStream(), target, StandardCopyOption.REPLACE_EXISTING);
        } catch (IOException e) {
            log.error("File storage failed: {}", e.getMessage());
            throw new RuntimeException("Could not store file. Please try again.");
        }

        if ("images".equals(subDir)) {
            return publicUrl + "/uploads/images/" + storedFilename;
        }
        // Digital files stored by path only — served via signed token
        return subDir + "/" + storedFilename;
    }

    public void delete(String filePath) {
        if (filePath == null) return;
        try {
            // Strip public URL prefix if present
            String relative = filePath.replace(publicUrl + "/uploads/", "");
            Path target = uploadRoot.resolve(relative).normalize();
            if (target.startsWith(uploadRoot)) {
                Files.deleteIfExists(target);
            }
        } catch (IOException e) {
            log.warn("Could not delete file {}: {}", filePath, e.getMessage());
        }
    }
}
