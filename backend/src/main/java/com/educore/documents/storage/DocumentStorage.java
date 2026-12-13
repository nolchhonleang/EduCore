package com.educore.documents.storage;

import java.io.InputStream;

public interface DocumentStorage {
    StoredObject store(String key, InputStream content, long size, String contentType);

    InputStream open(String key);

    void delete(String key);

    record StoredObject(String key, long size) {
    }
}
