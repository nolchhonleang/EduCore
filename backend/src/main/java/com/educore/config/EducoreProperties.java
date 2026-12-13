package com.educore.config;

import org.springframework.boot.context.properties.ConfigurationProperties;

import java.util.ArrayList;
import java.util.List;

@ConfigurationProperties(prefix = "educore")
public class EducoreProperties {

    private final Security security = new Security();
    private final Storage storage = new Storage();
    private final University university = new University();

    public Security getSecurity() {
        return security;
    }

    public Storage getStorage() {
        return storage;
    }

    public University getUniversity() {
        return university;
    }

    public static class Security {
        private final Jwt jwt = new Jwt();
        private final Password password = new Password();
        private final Cors cors = new Cors();

        public Jwt getJwt() {
            return jwt;
        }

        public Password getPassword() {
            return password;
        }

        public Cors getCors() {
            return cors;
        }
    }

    public static class Jwt {
        private String secret = "EduCoreDevSecretKeyMustBeAtLeast256BitsLongForHS256Algorithm!!";
        private long accessTokenMinutes = 15;
        private long refreshTokenDays = 7;

        public String getSecret() {
            return secret;
        }

        public void setSecret(String secret) {
            this.secret = secret;
        }

        public long getAccessTokenMinutes() {
            return accessTokenMinutes;
        }

        public void setAccessTokenMinutes(long accessTokenMinutes) {
            this.accessTokenMinutes = accessTokenMinutes;
        }

        public long getRefreshTokenDays() {
            return refreshTokenDays;
        }

        public void setRefreshTokenDays(long refreshTokenDays) {
            this.refreshTokenDays = refreshTokenDays;
        }
    }

    public static class Password {
        private int minLength = 10;
        private int maxFailedAttempts = 5;
        private int lockoutMinutes = 30;

        public int getMinLength() {
            return minLength;
        }

        public void setMinLength(int minLength) {
            this.minLength = minLength;
        }

        public int getMaxFailedAttempts() {
            return maxFailedAttempts;
        }

        public void setMaxFailedAttempts(int maxFailedAttempts) {
            this.maxFailedAttempts = maxFailedAttempts;
        }

        public int getLockoutMinutes() {
            return lockoutMinutes;
        }

        public void setLockoutMinutes(int lockoutMinutes) {
            this.lockoutMinutes = lockoutMinutes;
        }
    }

    public static class Cors {
        private List<String> allowedOrigins = new ArrayList<>(List.of(
                "http://localhost:5173",
                "http://127.0.0.1:5173",
                "http://localhost:3000",
                "http://127.0.0.1:3000"
        ));

        public List<String> getAllowedOrigins() {
            return allowedOrigins;
        }

        public void setAllowedOrigins(List<String> allowedOrigins) {
            if (allowedOrigins == null || allowedOrigins.isEmpty()) {
                return;
            }
            // Support comma-separated single entry from CORS_ORIGINS env (docker-compose).
            if (allowedOrigins.size() == 1 && allowedOrigins.getFirst().contains(",")) {
                this.allowedOrigins = new ArrayList<>();
                for (String part : allowedOrigins.getFirst().split(",")) {
                    String origin = part.trim();
                    if (!origin.isEmpty()) {
                        this.allowedOrigins.add(origin);
                    }
                }
                return;
            }
            this.allowedOrigins = new ArrayList<>(allowedOrigins);
        }
    }

    public static class Storage {
        private String provider = "local";
        private String localPath = "./data/documents";
        private long maxFileBytes = 25L * 1024 * 1024;
        private final Minio minio = new Minio();

        public String getProvider() {
            return provider;
        }

        public void setProvider(String provider) {
            this.provider = provider;
        }

        public String getLocalPath() {
            return localPath;
        }

        public void setLocalPath(String localPath) {
            this.localPath = localPath;
        }

        public long getMaxFileBytes() {
            return maxFileBytes;
        }

        public void setMaxFileBytes(long maxFileBytes) {
            this.maxFileBytes = maxFileBytes;
        }

        public Minio getMinio() {
            return minio;
        }
    }

    public static class Minio {
        private String endpoint = "http://localhost:9000";
        private String accessKey = "educore";
        private String secretKey = "educoresecret";
        private String bucket = "educore-documents";

        public String getEndpoint() {
            return endpoint;
        }

        public void setEndpoint(String endpoint) {
            this.endpoint = endpoint;
        }

        public String getAccessKey() {
            return accessKey;
        }

        public void setAccessKey(String accessKey) {
            this.accessKey = accessKey;
        }

        public String getSecretKey() {
            return secretKey;
        }

        public void setSecretKey(String secretKey) {
            this.secretKey = secretKey;
        }

        public String getBucket() {
            return bucket;
        }

        public void setBucket(String bucket) {
            this.bucket = bucket;
        }
    }

    public static class University {
        private String name = "EduCore University";
        private String code = "EDU";

        public String getName() {
            return name;
        }

        public void setName(String name) {
            this.name = name;
        }

        public String getCode() {
            return code;
        }

        public void setCode(String code) {
            this.code = code;
        }
    }
}
